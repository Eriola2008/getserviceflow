<?php

use App\Enums\OrganizationRole;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Payment;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForInvoices(Organization $organization, OrganizationRole $role): User
{
    $user = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
        'role' => $role,
    ]);

    return $user;
}

beforeEach(function () {
    $this->organization = Organization::factory()->create();
    $this->owner = makeMemberWithRoleForInvoices($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForInvoices($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForInvoices($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->draftInvoice = Invoice::factory()->create(['organization_id' => $this->organization->id]);
    $this->issuedInvoice = Invoice::factory()->issued()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner and manager full access, bounding update/delete to draft only', function () {
    foreach ([$this->owner, $this->manager] as $user) {
        expect($user->can('viewAny', Invoice::class))->toBeTrue()
            ->and($user->can('view', $this->draftInvoice))->toBeTrue()
            ->and($user->can('create', Invoice::class))->toBeTrue()
            ->and($user->can('update', $this->draftInvoice))->toBeTrue()
            ->and($user->can('delete', $this->draftInvoice))->toBeTrue()
            ->and($user->can('update', $this->issuedInvoice))->toBeFalse()
            ->and($user->can('delete', $this->issuedInvoice))->toBeFalse()
            ->and($user->can('updateStatus', $this->draftInvoice))->toBeTrue()
            ->and($user->can('recordPayment', $this->issuedInvoice))->toBeTrue()
            ->and($user->can('recordPayment', $this->draftInvoice))->toBeFalse();
    }
});

it('denies employee any access to the invoices module', function () {
    expect($this->employee->can('viewAny', Invoice::class))->toBeFalse()
        ->and($this->employee->can('view', $this->draftInvoice))->toBeFalse()
        ->and($this->employee->can('create', Invoice::class))->toBeFalse()
        ->and($this->employee->can('update', $this->draftInvoice))->toBeFalse()
        ->and($this->employee->can('updateStatus', $this->draftInvoice))->toBeFalse()
        ->and($this->employee->can('recordPayment', $this->issuedInvoice))->toBeFalse();
});

it('denies recordPayment once the invoice is already paid or cancelled', function () {
    $paid = Invoice::factory()->paid()->create(['organization_id' => $this->organization->id]);
    $cancelled = Invoice::factory()->cancelled()->create(['organization_id' => $this->organization->id]);

    expect($this->owner->can('recordPayment', $paid))->toBeFalse()
        ->and($this->owner->can('recordPayment', $cancelled))->toBeFalse();
});

it('denies access to an invoice belonging to another organization even for an owner', function () {
    $otherOrganization = Organization::factory()->create();
    $otherInvoice = Invoice::factory()->create(['organization_id' => $otherOrganization->id]);

    expect($this->owner->can('view', $otherInvoice))->toBeFalse()
        ->and($this->owner->can('update', $otherInvoice))->toBeFalse();
});

it('denies employee any access to payments, FULL for owner/manager', function () {
    $payment = Payment::factory()->create([
        'organization_id' => $this->organization->id,
        'invoice_id' => $this->issuedInvoice->id,
        'customer_id' => $this->issuedInvoice->customer_id,
    ]);

    expect($this->owner->can('viewAny', Payment::class))->toBeTrue()
        ->and($this->owner->can('view', $payment))->toBeTrue()
        ->and($this->manager->can('viewAny', Payment::class))->toBeTrue()
        ->and($this->employee->can('viewAny', Payment::class))->toBeFalse()
        ->and($this->employee->can('view', $payment))->toBeFalse();
});
