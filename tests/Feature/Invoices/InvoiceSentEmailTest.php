<?php

use App\Models\Invoice;
use App\Notifications\InvoiceSentNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Préparation de l'envoi d'e-mails en production : marquer une facture "envoyée" doit réellement
 * l'envoyer par e-mail au client, pas seulement changer un statut interne.
 */
it('emails the customer the invoice summary once it is sent', function () {
    Notification::fake();
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    $customer->update(['email' => 'billing@example.test']);

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();
    $this->actingAs($owner)->post(route('invoices.send', $invoice))->assertRedirect();

    Notification::assertSentOnDemand(
        InvoiceSentNotification::class,
        fn (InvoiceSentNotification $notification, array $channels, object $notifiable) => $notifiable->routes['mail'] === 'billing@example.test',
    );
});

it('never sends an invoice email when the customer has no email on file', function () {
    Notification::fake();
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    $customer->update(['email' => null]);

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();
    $this->actingAs($owner)->post(route('invoices.send', $invoice))->assertRedirect();

    Notification::assertNothingSent();
});
