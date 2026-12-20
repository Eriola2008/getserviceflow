<?php

use App\Enums\OrganizationRole;
use App\Models\ActivityLog;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;

/**
 * Retour terrain d'Abiola : « aucune information financière ne doit être visible dans l'espace
 * employé », y compris dans des composants partagés comme le fil « Activité récente » du tableau
 * de bord. `RecordPayment`/`IssueInvoice` journalisent le montant/numéro de facture en clair dans
 * `activity_logs.description` — un employé qui n'a jamais accès au module Factures ne doit jamais
 * voir ces entrées, pas seulement les stats dédiées (déjà correctement masquées auparavant).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('never exposes invoice/payment activity log entries to an employee on the dashboard', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $invoice = Invoice::factory()->create(['organization_id' => $organization->id, 'customer_id' => $customer->id]);

    ActivityLog::create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'action' => 'payment.recorded',
        'subject_type' => Payment::class,
        'subject_id' => 1,
        'description' => 'Paiement de 350.00 EUR enregistré sur la facture FACT-2026-0001 par '.$owner->name,
    ]);
    ActivityLog::create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'action' => 'invoice.issued',
        'subject_type' => Invoice::class,
        'subject_id' => $invoice->id,
        'description' => 'Facture FACT-2026-0001 émise par '.$owner->name,
    ]);
    ActivityLog::create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'action' => 'service.created',
        'subject_type' => Service::class,
        'subject_id' => 1,
        'description' => 'Service créé par '.$owner->name,
    ]);
    app(TenantContext::class)->markUnresolved();

    $employeeResponse = $this->actingAs($employeeUser)->get(route('dashboard'));

    $employeeResponse->assertInertia(fn ($page) => $page
        ->missing('stats.unpaid_invoices_count')
        ->missing('stats.revenue_collected_this_month')
        ->missing('stats.currency')
    );
    $employeeResponse->assertDontSee('Paiement de 350.00 EUR', false);
    $employeeResponse->assertDontSee('FACT-2026-0001', false);

    $ownerResponse = $this->actingAs($owner)->get(route('dashboard'));

    $ownerResponse->assertSee('FACT-2026-0001', false);
    $ownerResponse->assertInertia(fn ($page) => $page->has('stats.unpaid_invoices_count'));
});
