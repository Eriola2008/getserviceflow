<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\JobMessageReceivedNotification;
use App\Notifications\NewJobRequestNotification;
use App\Notifications\PaymentProofSubmittedNotification;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;

/**
 * Lot 6 (2026-12-25) : bug réel trouvé et corrigé — les notifications opérationnelles (nouvelle
 * demande, message client, preuve de paiement...) passaient toutes par
 * `Organization::notifyOwners()`, qui ne cible QUE le rôle `owner`, jamais `manager` — alors que
 * le manager a un accès FULL identique à owner sur ces modules
 * (`04_SECURITY_AND_PERMISSIONS.md` §3.1). Une organisation gérée au quotidien par un manager sans
 * owner actif aux aguets ratait silencieusement tout. Corrigé via
 * `Organization::notifyOwnersAndManagers()`, volontairement distincte de `notifyOwners()` qui
 * reste réservée aux notifications d'abonnement ServiceFlow (owner uniquement, jamais manager).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function makeOwnerManagerEmployeeOrg(): array
{
    $organization = Organization::factory()->create();

    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);

    $manager = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $manager->id,
        'role' => OrganizationRole::Manager,
    ]);

    $employee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    return [$organization, $owner, $manager, $employee, $customer];
}

it('notifies both the owner and the manager of a new client job request, never the employee', function () {
    Notification::fake();
    [, $owner, $manager, $employee, $customer] = makeOwnerManagerEmployeeOrg();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Fix a leaking kitchen faucet', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_collection_method' => 'pay_directly',
        'payment_timing' => 'after_validation',
    ])->assertRedirect();

    Notification::assertSentTo($owner, NewJobRequestNotification::class);
    Notification::assertSentTo($manager, NewJobRequestNotification::class);
    Notification::assertNotSentTo($employee, NewJobRequestNotification::class);
});

it('notifies both the owner and the manager when a customer sends a message on a job', function () {
    Notification::fake();
    [$organization, $owner, $manager, $employee, $customer] = makeOwnerManagerEmployeeOrg();

    app(TenantContext::class)->setOrganization($organization->id);
    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')->post(route('client.appointments.messages.store', $appointment), [
        'body' => 'Can we move this to the afternoon?',
    ])->assertRedirect();

    Notification::assertSentTo($owner, JobMessageReceivedNotification::class);
    Notification::assertSentTo($manager, JobMessageReceivedNotification::class);
    Notification::assertNotSentTo($employee, JobMessageReceivedNotification::class);
});

it('notifies both the owner and the manager when a customer submits a payment proof', function () {
    Notification::fake();
    Storage::fake('local');
    [$organization, $owner, $manager, $employee, $customer] = makeOwnerManagerEmployeeOrg();

    app(TenantContext::class)->setOrganization($organization->id);
    $invoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($customer, 'customer')->post(route('client.invoices.payment-proofs.store', $invoice), [
        'amount' => $invoice->total_amount,
        'paid_at' => now()->toDateString(),
        'payment_method' => 'mobile_money',
        'photo' => UploadedFile::fake()->image('proof.jpg'),
    ])->assertRedirect();

    Notification::assertSentTo($owner, PaymentProofSubmittedNotification::class);
    Notification::assertSentTo($manager, PaymentProofSubmittedNotification::class);
    Notification::assertNotSentTo($employee, PaymentProofSubmittedNotification::class);
});
