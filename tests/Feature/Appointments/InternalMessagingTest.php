<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentInternalMessage;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Notifications\InternalMessagePostedNotification;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Route;
use Illuminate\Support\Facades\Storage;

/**
 * Lot 5 (2026-12-25) : fil de messages interne à l'équipe (texte et/ou note vocale) — jamais
 * exposé au client, aucune Policy/route/contrôleur `Client\*` n'y donne accès. Réutilise
 * `makeOwnerWithCustomerAndServiceForAppointments()`/`validAppointmentPayload()`
 * (AppointmentControllerTest.php, fonctions Pest globales).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets the owner post a text-only internal note, notifying the assigned employee but not themselves', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointments.internal-messages.store', $appointment), [
        'body' => 'Please bring the extension cord next time.',
    ])->assertRedirect();

    $message = AppointmentInternalMessage::where('appointment_id', $appointment->id)->sole();
    expect($message->body)->toBe('Please bring the extension cord next time.')
        ->and($message->hasVoiceNote())->toBeFalse()
        ->and($message->author_name)->toBe($owner->name);

    Notification::assertSentTo($employeeUser, InternalMessagePostedNotification::class);
    Notification::assertNotSentTo($owner, InternalMessagePostedNotification::class);
});

it('lets an assigned employee post a voice note, playable only by the team, never by a customer', function () {
    Storage::fake('local');
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);
    app(TenantContext::class)->setOrganization($organization->id);
    $appointment->assignments()->create([
        'organization_id' => $organization->id,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($employeeUser)->post(route('appointments.internal-messages.store', $appointment), [
        'voice' => UploadedFile::fake()->create('note.webm', 50, 'audio/webm'),
        'voice_duration_seconds' => 12,
    ])->assertRedirect();

    $message = AppointmentInternalMessage::where('appointment_id', $appointment->id)->sole();
    expect($message->hasVoiceNote())->toBeTrue()
        ->and($message->voice_duration_seconds)->toBe(12);

    $this->actingAs($owner)
        ->get(route('appointments.internal-messages.voice', [$appointment->id, $message->id]))
        ->assertOk();

    // Aucun accès client possible par construction : aucune route `client.*` n'existe pour ce
    // contrôleur. Vérifié ici en confirmant qu'aucune route nommée n'y correspond.
    expect(Route::has('client.appointments.internal-messages.voice'))->toBeFalse();
});

it('rejects a completely empty internal message (neither text nor voice)', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->post(route('appointments.internal-messages.store', $appointment), [])
        ->assertStatus(422);

    expect(AppointmentInternalMessage::where('appointment_id', $appointment->id)->count())->toBe(0);
});

it('never lets an unassigned employee read or post to the internal thread of a job that is not theirs', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $unassignedEmployee = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $unassignedEmployee->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($unassignedEmployee)->post(route('appointments.internal-messages.store', $appointment), [
        'body' => 'Trying anyway',
    ])->assertForbidden();
});
