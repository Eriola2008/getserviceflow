<?php

use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\AppointmentAssignedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

/**
 * Mission notifications in-app + e-mail : contrairement à `AppointmentConfirmedNotification`
 * (client, sans compte), le collaborateur affecté a un vrai compte `User` — doit recevoir les
 * DEUX canaux (`mail` ET `database`, visible dans la cloche de notifications du site).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('emails and notifies in-app the team member assigned to a job', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employee = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => 'employee',
        'status' => 'active',
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.assign', $appointment), [
        'organization_member_id' => $member->id,
    ])->assertRedirect();

    Notification::assertSentTo(
        $employee,
        AppointmentAssignedNotification::class,
        fn (AppointmentAssignedNotification $notification, array $channels) => $channels === ['mail', 'database'],
    );
});

it('never notifies the actor who performs the assignment, only the assigned member', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $employee = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employee->id,
        'role' => 'employee',
        'status' => 'active',
    ]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.assign', $appointment), [
        'organization_member_id' => $member->id,
    ])->assertRedirect();

    Notification::assertNotSentTo($owner, AppointmentAssignedNotification::class);
});
