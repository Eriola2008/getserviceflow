<?php

namespace App\Console\Commands;

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Console\Command;

/**
 * Commande ponctuelle (demande du porteur du projet, 2026-12-26) : crée un trio de comptes de
 * démonstration isolés (owner/employé/client, dans leur propre organisation dédiée, jamais
 * mêlés à une organisation réelle) pour tester la messagerie directe en conditions réelles sur
 * mobile, sans toucher aux données d'aucune autre organisation. Idempotente : relançable sans
 * dupliquer quoi que ce soit — réinitialise simplement les mots de passe et réaffiche les
 * identifiants. `--cleanup` supprime entièrement cette organisation de démonstration.
 */
class SeedChatDemoAccounts extends Command
{
    protected $signature = 'demo:chat-accounts {--cleanup : Remove the demo organization and accounts instead of creating them}';

    protected $description = 'Create (or remove) an isolated demo organization with owner/employee/customer accounts for testing the chat feature.';

    private const ORG_NAME = 'ServiceFlow Demo (Chat QA)';

    private const OWNER_EMAIL = 'demo-owner@getserviceflow.shop';

    private const EMPLOYEE_EMAIL = 'demo-employee@getserviceflow.shop';

    private const CUSTOMER_EMAIL = 'demo-customer@getserviceflow.shop';

    public function handle(TenantContext $tenantContext): int
    {
        if ($this->option('cleanup')) {
            return $this->cleanup($tenantContext);
        }

        // Retour terrain (audit pré-lancement, 2026-12-26) : un mot de passe aléatoire de 16
        // caractères (symboles compris) est pénible à retaper à la main sur mobile pour tester —
        // ces comptes ne passent jamais par un validateur de mot de passe (affectation directe,
        // jamais `Password::defaults()`), donc rien n'impose une politique de complexité ici.
        // Simple et mémorisable prime, cette organisation de démo restant de toute façon isolée
        // et sans aucune donnée réelle.
        $password = 'ServiceFlow2026!';

        $organization = Organization::firstOrCreate(
            ['email' => 'demo@getserviceflow.shop'],
            [
                'name' => self::ORG_NAME,
                'slug' => 'serviceflow-demo-chat-qa',
                'legal_name' => self::ORG_NAME,
                'phone' => '+10000000000',
                'address' => '1 Demo Street',
                'city' => 'Demo City',
                'postal_code' => '00000',
                'country_code' => 'US',
                'currency' => 'USD',
                'timezone' => 'UTC',
                'status' => 'active',
            ],
        );

        $tenantContext->forOrganization($organization->id, function () use ($organization, $password) {
            $owner = User::updateOrCreate(
                ['email' => self::OWNER_EMAIL],
                ['name' => 'Demo Owner', 'password' => $password, 'email_verified_at' => now()],
            );
            OrganizationMember::firstOrCreate(
                ['organization_id' => $organization->id, 'user_id' => $owner->id],
                ['role' => OrganizationRole::Owner, 'status' => 'active', 'joined_at' => now()],
            );

            $employee = User::updateOrCreate(
                ['email' => self::EMPLOYEE_EMAIL],
                ['name' => 'Demo Employee', 'password' => $password, 'email_verified_at' => now()],
            );
            $employeeMember = OrganizationMember::firstOrCreate(
                ['organization_id' => $organization->id, 'user_id' => $employee->id],
                ['role' => OrganizationRole::Employee, 'status' => 'active', 'joined_at' => now()],
            );

            // Bug réel trouvé et corrigé (retour terrain, 2026-12-26) : `password` est
            // délibérément absent de `Customer::$fillable` (voir le modèle) — `updateOrCreate()`
            // l'ignorait donc silencieusement, laissant ce compte de démo sans accès portail
            // possible. `forceFill()` explicite ensuite, même mécanisme que
            // `ActivateCustomerPortalAccess` (le vrai chemin de production).
            $customer = Customer::updateOrCreate(
                ['organization_id' => $organization->id, 'email' => self::CUSTOMER_EMAIL],
                [
                    'customer_number' => 'DEMO-0001',
                    'name' => 'Demo Customer',
                    'phone' => '+10000000001',
                    'address' => '2 Demo Avenue',
                    'status' => 'active',
                ],
            );
            $customer->forceFill(['password' => $password])->save();

            $service = Service::firstOrCreate(
                ['organization_id' => $organization->id, 'name' => 'House cleaning'],
                ['icon' => 'house', 'currency' => 'USD', 'estimated_duration_minutes' => 120, 'is_active' => true, 'visibility' => 'all'],
            );

            // Mission partagée : condition requise pour que le client voie l'employé dans sa
            // liste de contacts de chat (voir `ConversationPolicy::createFor()`), jamais
            // seulement pour l'owner/manager qui, eux, voient tout client sans condition.
            $appointment = Appointment::firstOrCreate(
                ['organization_id' => $organization->id, 'customer_id' => $customer->id, 'title' => 'Demo job for chat testing'],
                [
                    'service_id' => $service->id,
                    'unit_price' => 0,
                    'tax_rate' => 0,
                    'currency' => 'USD',
                    'scheduled_start_at' => now()->addDay(),
                    'scheduled_end_at' => now()->addDay()->addHours(2),
                    'status' => AppointmentStatus::Confirmed,
                ],
            );

            AppointmentAssignment::firstOrCreate([
                'organization_id' => $organization->id,
                'appointment_id' => $appointment->id,
                'organization_member_id' => $employeeMember->id,
            ], ['assigned_at' => now()]);
        });

        $this->info('Demo chat accounts ready (isolated in their own organization):');
        $this->line('');
        $this->line('  Owner:    '.self::OWNER_EMAIL);
        $this->line('  Employee: '.self::EMPLOYEE_EMAIL);
        $this->line('  Customer: '.self::CUSTOMER_EMAIL);
        $this->line("  Password (same for all 3): {$password}");
        $this->line('');
        $this->line('All 3 sign in at the same /login — the app detects the right account type automatically.');
        $this->line('Run `php artisan demo:chat-accounts --cleanup` to remove all of this afterward.');

        return self::SUCCESS;
    }

    private function cleanup(TenantContext $tenantContext): int
    {
        $organization = Organization::withTrashed()->where('email', 'demo@getserviceflow.shop')->first();

        if ($organization === null) {
            $this->info('No demo organization found — nothing to clean up.');

            return self::SUCCESS;
        }

        $tenantContext->runAsSystem(function () use ($organization) {
            Appointment::withoutGlobalScopes()->where('organization_id', $organization->id)->get()
                ->each(function (Appointment $appointment) {
                    AppointmentAssignment::withoutGlobalScopes()->where('appointment_id', $appointment->id)->forceDelete();
                    $appointment->forceDelete();
                });
            Service::withoutGlobalScopes()->where('organization_id', $organization->id)->forceDelete();
            Customer::withoutGlobalScopes()->where('organization_id', $organization->id)->forceDelete();
            OrganizationMember::where('organization_id', $organization->id)->forceDelete();
        });

        User::whereIn('email', [self::OWNER_EMAIL, self::EMPLOYEE_EMAIL])->forceDelete();
        $organization->forceDelete();

        $this->info('Demo organization and accounts removed.');

        return self::SUCCESS;
    }
}
