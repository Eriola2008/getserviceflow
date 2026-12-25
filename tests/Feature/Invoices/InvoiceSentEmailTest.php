<?php

use App\Models\Invoice;
use App\Notifications\InvoiceSentNotification;
use Illuminate\Support\Facades\Notification;

/**
 * Préparation de l'envoi d'e-mails en production : émettre une facture doit réellement
 * en informer le client, pas seulement changer un statut interne. Correction Lot 8a
 * (2026-12-25, bug réel signalé) : le client est désormais notifié dès `issue`, jamais retardé à
 * un second clic manuel optionnel ("Send") — voir `IssueInvoice`.
 */
it('emails the customer the invoice summary as soon as it is issued, before any "send" click', function () {
    Notification::fake();
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    $customer->update(['email' => 'billing@example.test']);

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();

    Notification::assertSentTo(
        $customer->fresh(),
        InvoiceSentNotification::class,
        fn (InvoiceSentNotification $notification, array $channels) => in_array('mail', $channels, true),
    );
});

it('never sends a second notification when an already-issued invoice is also marked as sent', function () {
    Notification::fake();
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    $customer->update(['email' => 'billing@example.test']);

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice));
    $this->actingAs($owner)->post(route('invoices.send', $invoice))->assertRedirect();

    Notification::assertSentToTimes($customer->fresh(), InvoiceSentNotification::class, 1);
});

it('never emails the customer but still notifies in-app/push when the customer has no email on file', function () {
    Notification::fake();
    [, $owner, $customer] = makeOwnerWithCustomerForInvoices();
    $customer->update(['email' => null]);

    $this->actingAs($owner)->post(route('invoices.store'), validInvoicePayload($customer));
    $invoice = Invoice::where('customer_id', $customer->id)->first();

    $this->actingAs($owner)->post(route('invoices.issue', $invoice))->assertRedirect();

    Notification::assertSentTo(
        $customer->fresh(),
        InvoiceSentNotification::class,
        fn (InvoiceSentNotification $notification, array $channels) => ! in_array('mail', $channels, true)
            && in_array('database', $channels, true),
    );
});
