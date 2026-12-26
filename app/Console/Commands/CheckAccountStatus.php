<?php

namespace App\Console\Commands;

use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Console\Command;

/**
 * Diagnostic lecture seule (retour terrain, 2026-12-26) : répond directement aux questions 1 et 2
 * du rapport de bug ("ce compte client existe-t-il avec le bon rôle ? y a-t-il une boucle ?")
 * sans jamais modifier quoi que ce soit — sûr à lancer en production. `runAsSystem()` nécessaire
 * ici : `Customer` et `OrganizationMember`/`User` ne sont normalement visibles qu'à travers le
 * TenantContext d'une organisation déjà résolue (voir `BelongsToOrganization`), qui n'existe pas
 * dans un contexte de commande console.
 */
class CheckAccountStatus extends Command
{
    protected $signature = 'account:check {email : The email address to look up across every organization}';

    protected $description = 'Read-only lookup of every User/Customer row matching an email, across all organizations, to diagnose login issues.';

    public function handle(TenantContext $tenantContext): int
    {
        $email = $this->argument('email');

        $tenantContext->runAsSystem(function () use ($email) {
            $this->reportUsers($email);
            $this->reportCustomers($email);
        });

        return self::SUCCESS;
    }

    private function reportUsers(string $email): void
    {
        $users = User::withoutGlobalScopes()->where('email', $email)->get();

        $this->info("User rows (guard `web`, owner/manager/employee) matching {$email}: {$users->count()}");

        foreach ($users as $user) {
            $memberships = OrganizationMember::where('user_id', $user->id)->get();

            $this->line("  - User #{$user->id}: created_at={$user->created_at}, two_factor_enabled=".($user->two_factor_secret !== null ? 'yes' : 'no'));

            foreach ($memberships as $membership) {
                $organization = Organization::withoutGlobalScopes()->find($membership->organization_id);
                $this->line("      org #{$membership->organization_id} ({$organization?->name}) — role={$membership->role->value}, status={$membership->status}");
            }

            if ($memberships->isEmpty()) {
                $this->warn('      No organization membership found for this user at all.');
            }
        }
    }

    private function reportCustomers(string $email): void
    {
        $customers = Customer::withoutGlobalScopes()->where('email', $email)->get();

        $this->info("Customer rows (guard `customer`, client portal) matching {$email}: {$customers->count()}");

        if ($customers->count() > 1) {
            $this->warn('  More than one Customer row shares this email across different organizations — login always resolves to whichever one the database returns first, which may not be the one the client expects.');
        }

        foreach ($customers as $customer) {
            $organization = Organization::withoutGlobalScopes()->find($customer->organization_id);

            $this->line("  - Customer #{$customer->id} in org #{$customer->organization_id} ({$organization?->name}):");
            $this->line('      status='.$customer->status->value);
            $this->line('      portal access (password set) = '.($customer->hasPortalAccess() ? 'YES' : 'NO'));
            $this->line('      portal status = '.$customer->portalStatus()->value);
            $this->line("      invitation_sent_at={$customer->invitation_sent_at}, invitation_expires_at={$customer->invitation_expires_at}");
        }
    }
}
