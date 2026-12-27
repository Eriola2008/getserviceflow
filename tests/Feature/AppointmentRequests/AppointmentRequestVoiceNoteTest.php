<?php

use App\Enums\OrganizationRole;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;

/**
 * Lot 5 (2026-12-25) : note vocale facultative à la création d'une demande client (AJOUT 2 A,
 * déférée depuis le Lot 2) — jamais obligatoire, jouable uniquement par l'organisation
 * concernée.
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('lets a customer attach a voice note to a request, played back only by the right organization', function () {
    Storage::fake('local');

    $organization = Organization::factory()->create();
    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
    ]);
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    [, $otherOwner] = (function () {
        $otherOrganization = Organization::factory()->create();
        $otherOwner = User::factory()->create(['email_verified_at' => now()]);
        OrganizationMember::factory()->create([
            'organization_id' => $otherOrganization->id,
            'user_id' => $otherOwner->id,
            'role' => OrganizationRole::Owner,
        ]);

        return [$otherOrganization, $otherOwner];
    })();

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Fix a leaking kitchen faucet', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_collection_method' => 'pay_directly',
        'payment_timing' => 'after_validation',
        'voice' => UploadedFile::fake()->create('note.webm', 80, 'audio/webm'),
        'voice_duration_seconds' => 25,
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();

    expect($appointmentRequest->hasVoiceNote())->toBeTrue()
        ->and($appointmentRequest->voice_duration_seconds)->toBe(25);

    $this->actingAs($owner)
        ->get(route('appointment-requests.voice.show', $appointmentRequest))
        ->assertOk();

    $this->actingAs($otherOwner)
        ->get(route('appointment-requests.voice.show', $appointmentRequest))
        ->assertNotFound();
});

it('never requires a voice note to submit a request', function () {
    $organization = Organization::factory()->create();
    $customer = Customer::factory()->create([
        'organization_id' => $organization->id,
        'password' => 'a-strong-password',
    ]);

    $this->actingAs($customer, 'customer')->post(route('client.appointment-requests.store'), [
        'items' => [
            ['label' => 'Fix a leaking kitchen faucet', 'quantity' => 1, 'is_custom' => true],
        ],
        'payment_collection_method' => 'pay_directly',
        'payment_timing' => 'after_validation',
    ])->assertRedirect(route('client.appointments.index'));

    $appointmentRequest = AppointmentRequest::where('customer_id', $customer->id)->sole();
    expect($appointmentRequest->hasVoiceNote())->toBeFalse();
});
