<?php

use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

function makeMemberWithRoleForAppointments(Organization $organization, OrganizationRole $role): User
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
    $this->owner = makeMemberWithRoleForAppointments($this->organization, OrganizationRole::Owner);
    $this->manager = makeMemberWithRoleForAppointments($this->organization, OrganizationRole::Manager);
    $this->employee = makeMemberWithRoleForAppointments($this->organization, OrganizationRole::Employee);

    app(TenantContext::class)->setOrganization($this->organization->id);

    $this->appointment = Appointment::factory()->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('allows owner full access including status transitions and assignment', function () {
    expect($this->owner->can('viewAny', Appointment::class))->toBeTrue()
        ->and($this->owner->can('view', $this->appointment))->toBeTrue()
        ->and($this->owner->can('create', Appointment::class))->toBeTrue()
        ->and($this->owner->can('update', $this->appointment))->toBeTrue()
        ->and($this->owner->can('cancel', $this->appointment))->toBeTrue()
        ->and($this->owner->can('reschedule', $this->appointment))->toBeTrue()
        ->and($this->owner->can('assign', $this->appointment))->toBeTrue()
        ->and($this->owner->can('updateStatus', [$this->appointment, AppointmentStatus::Confirmed]))->toBeTrue()
        ->and($this->owner->can('updateStatus', [$this->appointment, AppointmentStatus::Cancelled]))->toBeTrue();
});

it('allows manager full access including status transitions and assignment', function () {
    expect($this->manager->can('viewAny', Appointment::class))->toBeTrue()
        ->and($this->manager->can('view', $this->appointment))->toBeTrue()
        ->and($this->manager->can('create', Appointment::class))->toBeTrue()
        ->and($this->manager->can('update', $this->appointment))->toBeTrue()
        ->and($this->manager->can('cancel', $this->appointment))->toBeTrue()
        ->and($this->manager->can('reschedule', $this->appointment))->toBeTrue()
        ->and($this->manager->can('assign', $this->appointment))->toBeTrue();
});

it('denies employee creation, update, cancellation, rescheduling and assignment rights', function () {
    expect($this->employee->can('create', Appointment::class))->toBeFalse()
        ->and($this->employee->can('update', $this->appointment))->toBeFalse()
        ->and($this->employee->can('cancel', $this->appointment))->toBeFalse()
        ->and($this->employee->can('reschedule', $this->appointment))->toBeFalse()
        ->and($this->employee->can('assign', $this->appointment))->toBeFalse();
});

it('allows employee to view and browse (scoped elsewhere in the controller)', function () {
    expect($this->employee->can('viewAny', Appointment::class))->toBeTrue();
});

it('denies employee from viewing an appointment they are not assigned to', function () {
    expect($this->employee->can('view', $this->appointment))->toBeFalse();
});

it('allows employee to view an appointment they are assigned to', function () {
    $member = OrganizationMember::where('organization_id', $this->organization->id)
        ->where('user_id', $this->employee->id)
        ->first();

    $this->appointment->assignments()->create([
        'organization_id' => $this->organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);

    expect($this->employee->can('view', $this->appointment))->toBeTrue();
});

it('denies employee any status transition on an appointment they are not assigned to', function () {
    expect($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::InProgress]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Completed]))->toBeFalse();
});

it('allows an assigned employee to transition only to in_progress and awaiting_validation, never confirmed/cancelled/no_show/completed', function () {
    $member = OrganizationMember::where('organization_id', $this->organization->id)
        ->where('user_id', $this->employee->id)
        ->first();

    $this->appointment->assignments()->create([
        'organization_id' => $this->organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);

    // Depuis `scheduled` (fixture par défaut) : seul in_progress est réellement atteignable
    // d'après la machine à états (`AppointmentStatus::allowedTransitions()`) — jamais confirmed/
    // cancelled/no_show pour un employé, et jamais completed (Lot 1 : réservé à
    // `validateCompletion()`, owner/manager seulement).
    expect($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::InProgress]))->toBeTrue()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Completed]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Confirmed]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Cancelled]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::NoShow]))->toBeFalse();

    // Une fois réellement en cours, awaiting_validation devient atteignable (jamais completed
    // directement) — toujours jamais les autres.
    $this->appointment->update(['status' => AppointmentStatus::InProgress, 'started_at' => now()]);

    expect($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::AwaitingValidation]))->toBeTrue()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Completed]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Confirmed]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::Cancelled]))->toBeFalse()
        ->and($this->employee->can('updateStatus', [$this->appointment, AppointmentStatus::NoShow]))->toBeFalse();

    // Même une fois `awaiting_validation`, l'employé ne peut ni valider ni renvoyer en
    // correction — réservé aux named abilities `validateCompletion`/`requestCorrection`.
    $this->appointment->update(['status' => AppointmentStatus::AwaitingValidation]);

    expect($this->employee->can('validateCompletion', $this->appointment))->toBeFalse()
        ->and($this->employee->can('requestCorrection', $this->appointment))->toBeFalse();
});

it('denies access to an appointment belonging to another organization even for an owner', function () {
    $otherOrganization = Organization::factory()->create();
    $otherAppointment = Appointment::factory()->create(['organization_id' => $otherOrganization->id]);

    expect($this->owner->can('view', $otherAppointment))->toBeFalse()
        ->and($this->owner->can('update', $otherAppointment))->toBeFalse()
        ->and($this->owner->can('cancel', $otherAppointment))->toBeFalse()
        ->and($this->owner->can('updateStatus', [$otherAppointment, AppointmentStatus::Confirmed]))->toBeFalse();
});
