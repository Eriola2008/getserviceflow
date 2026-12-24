<?php

use App\Models\Appointment;
use App\Notifications\AppointmentConfirmedNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Préparation de l'envoi d'e-mails en production : la confirmation d'une intervention doit
 * réellement informer le CLIENT par e-mail, pas seulement changer un statut interne.
 */
it('emails the customer once their appointment is confirmed', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $customer->update(['email' => 'client@example.test']);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment))->assertRedirect();

    Notification::assertSentTo(
        $customer->fresh(),
        AppointmentConfirmedNotification::class,
        fn (AppointmentConfirmedNotification $notification, array $channels) => in_array('mail', $channels, true),
    );
});

it('never emails the customer but still notifies in-app/push when the customer has no email on file', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $customer->update(['email' => null]);

    $this->actingAs($owner)->post(route('appointments.store'), validAppointmentPayload($customer, $service));
    $appointment = Appointment::where('title', 'Intervention de test')->first();
    giveRequiredBeforeAfterPhotos($organization->id, $appointment);

    $this->actingAs($owner)->post(route('appointments.confirm', $appointment))->assertRedirect();

    Notification::assertSentTo(
        $customer->fresh(),
        AppointmentConfirmedNotification::class,
        fn (AppointmentConfirmedNotification $notification, array $channels) => ! in_array('mail', $channels, true)
            && in_array('database', $channels, true),
    );
});
