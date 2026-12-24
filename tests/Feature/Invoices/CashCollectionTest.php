<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\PaymentProof;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * Correctif de précision (2026-12-25) : "Payments" de l'espace employé — montants en espèces à
 * encaisser sur SES propres missions uniquement (`payment_collection_method = cash_to_employee`),
 * jamais les finances de l'organisation. Règle de preuve selon le moyen de paiement : espèces
 * remises en main propre -> photo FACULTATIVE (`SubmitCashReceivedDeclaration`) ; paiement à
 * distance (MoMo/virement, voir `PaymentProofTest.php`) -> photo OBLIGATOIRE
 * (`SubmitPaymentProof`, inchangé). Jamais payée automatiquement dans les deux cas.
 *
 * @return array{0: Organization, 1: User, 2: User, 3: Invoice}
 */
function makeAssignedEmployeeWithCashInvoice(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'payment_collection_method' => 'cash_to_employee',
    ]);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);

    $invoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
        'total_amount' => 100,
    ]);

    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $employeeUser, $invoice];
}

it('lets the assigned employee declare cash received without a photo, which never pays the invoice automatically', function () {
    [, $owner, $employeeUser, $invoice] = makeAssignedEmployeeWithCashInvoice();

    $this->actingAs($employeeUser)
        ->get(route('collections.index'))
        ->assertInertia(fn ($page) => $page
            ->component('collections/index')
            ->has('invoices', 1)
            ->where('invoices.0.id', $invoice->id));

    $this->actingAs($employeeUser)->post(route('collections.declare', $invoice), [
        'amount' => 100,
    ])->assertRedirect();

    $invoice->refresh();
    expect($invoice->status->value)->toBe('payment_pending_verification');

    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();
    expect($proof->hasPhoto())->toBeFalse()
        ->and($proof->submitted_by_member_id)->not->toBeNull();

    // Toujours "à vérifier", jamais payée tant qu'owner/manager n'a pas validé explicitement.
    $this->actingAs($owner)->post(route('payment-proofs.validate', $proof))->assertRedirect();
    expect($invoice->refresh()->status->value)->toBe('paid');
});

it('lets the assigned employee optionally attach a photo to a cash-received declaration', function () {
    Storage::fake('local');
    [, , $employeeUser, $invoice] = makeAssignedEmployeeWithCashInvoice();

    $this->actingAs($employeeUser)->post(route('collections.declare', $invoice), [
        'amount' => 100,
        'photo' => UploadedFile::fake()->image('cash.jpg'),
    ])->assertRedirect();

    $proof = PaymentProof::where('invoice_id', $invoice->id)->sole();
    expect($proof->hasPhoto())->toBeTrue();
});

it('never lets an employee declare cash received, or even see, an invoice for a job they are not assigned to', function () {
    [$organization, , , $invoice] = makeAssignedEmployeeWithCashInvoice();

    $otherEmployee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $otherEmployee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($otherEmployee)
        ->get(route('collections.index'))
        ->assertInertia(fn ($page) => $page->component('collections/index')->has('invoices', 0));

    $this->actingAs($otherEmployee)->post(route('collections.declare', $invoice), [
        'amount' => 100,
    ])->assertNotFound();
});

it('never lets cash collection expose an invoice meant to be paid directly by the customer', function () {
    [$organization, , $employeeUser, $cashInvoice] = makeAssignedEmployeeWithCashInvoice();

    app(TenantContext::class)->setOrganization($organization->id);
    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'payment_collection_method' => 'pay_directly',
    ]);
    $directInvoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)
        ->get(route('collections.index'))
        ->assertInertia(fn ($page) => $page
            ->component('collections/index')
            ->has('invoices', 1)
            ->where('invoices.0.id', $cashInvoice->id));

    $this->actingAs($employeeUser)->post(route('collections.declare', $directInvoice), [
        'amount' => 100,
    ])->assertNotFound();
});
