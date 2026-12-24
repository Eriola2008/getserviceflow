<?php

namespace App\Actions\Customers;

use App\Enums\CustomerStatus;
use App\Exceptions\Customers\CustomerEmailAlreadyActiveException;
use App\Exceptions\Customers\DuplicateCustomerDetectedException;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\User;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Symfony\Component\Mailer\Exception\TransportExceptionInterface;

/**
 * Décision Phase 4 point 2 : numérotation séquentielle par organisation (CL-0001, CL-0002, ...).
 *
 * Stratégie de verrouillage identique à UpdateOrganizationMemberRole (voir ce fichier pour
 * l'explication complète) : verrouiller la ligne `organizations` concernée en premier — PAS un
 * agrégat (`COUNT(*) ... FOR UPDATE` est rejeté par PostgreSQL, toléré silencieusement par
 * SQLite). Ce verrou sur une ligne unique sérialise toute création concurrente de client pour
 * cette organisation ; le comptage qui suit, sans lockForUpdate(), est alors sûr car aucune
 * écriture concurrente ne peut plus s'intercaler.
 *
 * Décision Phase 4 point 6 : détection de doublon (e-mail/téléphone) non bloquante — signalée via
 * DuplicateCustomerDetectedException, jamais de fusion automatique. L'appelant (contrôleur)
 * décide de re-tenter avec $confirmDuplicate = true après confirmation explicite de l'utilisateur.
 */
class CreateCustomer
{
    public function __construct(private readonly SendCustomerInvitation $invitations) {}

    /**
     * @param  array{name: string, email?: string|null, phone?: string|null, address?: string|null, notes?: string|null}  $attributes
     */
    public function handle(User $user, array $attributes, bool $confirmDuplicate = false): Customer
    {
        $organization = $user->activeOrganization();

        abort_if($organization === null, 403);

        $customer = DB::transaction(function () use ($organization, $user, $attributes, $confirmDuplicate) {
            // Verrou unique sur la ligne organisation : sérialise à la fois la détection de
            // doublon et le calcul du prochain numéro pour cette organisation précise.
            Organization::query()->whereKey($organization->id)->lockForUpdate()->firstOrFail();

            if (! $confirmDuplicate) {
                $matches = $this->findPotentialDuplicates($organization->id, $attributes['email'] ?? null, $attributes['phone'] ?? null);

                if ($matches->isNotEmpty()) {
                    throw new DuplicateCustomerDetectedException($matches);
                }
            }

            $nextNumber = Customer::query()->withTrashed()->count() + 1;

            $customer = Customer::create([
                ...$attributes,
                'customer_number' => sprintf('CL-%04d', $nextNumber),
                'status' => CustomerStatus::Active,
                'created_by' => $user->id,
            ]);

            ActivityLog::create([
                'organization_id' => $organization->id,
                'user_id' => $user->id,
                'action' => 'customer.created',
                'subject_type' => Customer::class,
                'subject_id' => $customer->id,
                'description' => "Client \"{$customer->name}\" ({$customer->customer_number}) created by {$user->name}",
            ]);

            return $customer;
        });

        // Hors transaction, après le commit (même principe que `SendInvoice`/`ConfirmAppointment`) :
        // un échec d'envoi ne doit JAMAIS annuler ni faire échouer la création du client, déjà
        // actée en base à ce stade.
        //   - E-mail déjà utilisé par un autre compte actif de l'organisation : non bloquant, la
        //     fiche reste "Pas invité(e)", le propriétaire peut résoudre le conflit puis cliquer
        //     sur "Renvoyer l'invitation" (qui, lui, signale l'échec).
        //   - Panne d'infrastructure mail (`TransportExceptionInterface`, ex. incident Railway du
        //     2026-12-24) : sans ce `catch` ici, le gestionnaire GLOBAL de `bootstrap/app.php`
        //     intercepterait l'exception et renverrait `back()` vers le FORMULAIRE DE CRÉATION —
        //     alors que le client existe déjà en base, un renvoi du même formulaire créerait un
        //     doublon. Journalisée ici pour diagnostic, jamais remontée à l'utilisateur.
        try {
            $this->invitations->handle($customer);
        } catch (CustomerEmailAlreadyActiveException) {
        } catch (TransportExceptionInterface $exception) {
            Log::error('Customer invitation email transport failure', [
                'exception' => $exception,
                'customer_id' => $customer->id,
            ]);
        }

        return $customer;
    }

    /**
     * @return Collection<int, Customer>
     */
    private function findPotentialDuplicates(int $organizationId, ?string $email, ?string $phone): Collection
    {
        if (! $email && ! $phone) {
            return collect();
        }

        return Customer::query()
            ->where(function ($query) use ($email, $phone) {
                if ($email) {
                    $query->orWhere('email', $email);
                }

                if ($phone) {
                    $query->orWhere('phone', $phone);
                }
            })
            ->get();
    }
}
