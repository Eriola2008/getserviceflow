<?php

use App\Models\Appointment;
use App\Support\TenantContext;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('saves an explicit job address distinct from the customer address on file', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $customer->update(['address' => '1 Customer Street']);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service, [
        'address' => '42 Job Site Avenue',
    ]))->assertRedirect(route('appointments.index'));

    $appointment = Appointment::where('title', 'Intervention de test')->first();

    expect($appointment->address)->toBe('42 Job Site Avenue')
        ->and($customer->fresh()->address)->toBe('1 Customer Street');
});

it('allows leaving the job address empty, falling back to the customer address on file for display', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service))
        ->assertRedirect(route('appointments.index'));

    $appointment = Appointment::where('title', 'Intervention de test')->first();

    expect($appointment->address)->toBeNull();
});

it('can update the job address independently after creation', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();

    $this->actingAs($owner)->patch(route('appointments.update', $appointment), [
        'title' => $appointment->title,
        'description' => null,
        'address' => 'Updated address',
    ])->assertRedirect(route('appointments.index'));

    expect($appointment->fresh()->address)->toBe('Updated address');
});
