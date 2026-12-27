<?php

use App\Enums\AppointmentRequestStatus;
use App\Enums\AppointmentStatus;
use App\Enums\InvoiceStatus;
use App\Enums\PaymentProofStatus;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Invoice;
use App\Models\PaymentProof;
use App\Support\JobJourneyStep;

function requestWithStatus(AppointmentRequestStatus $status): AppointmentRequest
{
    return new AppointmentRequest(['status' => $status->value]);
}

function appointmentWithStatus(AppointmentStatus $status): Appointment
{
    return new Appointment(['status' => $status->value]);
}

function invoiceWithStatus(InvoiceStatus $status): Invoice
{
    return new Invoice(['status' => $status->value]);
}

function proofWithStatus(PaymentProofStatus $status): PaymentProof
{
    return new PaymentProof(['status' => $status->value]);
}

it('maps a pending request to "Request sent"', function () {
    $label = JobJourneyStep::label(requestWithStatus(AppointmentRequestStatus::Pending), null, null, null);

    expect($label)->toBe('Request sent');
});

it('maps a declined request to null (out of band, not part of the vocabulary)', function () {
    $label = JobJourneyStep::label(requestWithStatus(AppointmentRequestStatus::Declined), null, null, null);

    expect($label)->toBeNull();
});

it('maps awaiting-acceptance with no invoice yet to "Price set" (pay-after path)', function () {
    $label = JobJourneyStep::label(requestWithStatus(AppointmentRequestStatus::AwaitingPriceAcceptance), null, null, null);

    expect($label)->toBe('Price set');
});

it('maps awaiting-acceptance with an issued invoice and no proof to "Awaiting payment" (pay-before path)', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::AwaitingPriceAcceptance),
        null,
        invoiceWithStatus(InvoiceStatus::Issued),
        null,
    );

    expect($label)->toBe('Awaiting payment');
});

it('maps a pending payment proof to "Proof sent"', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::AwaitingPriceAcceptance),
        null,
        invoiceWithStatus(InvoiceStatus::PaymentPendingVerification),
        proofWithStatus(PaymentProofStatus::Pending),
    );

    expect($label)->toBe('Proof sent');
});

it('maps a paid invoice with no appointment yet to the transient "Payment confirmed" state', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::AwaitingPriceAcceptance),
        null,
        invoiceWithStatus(InvoiceStatus::Paid),
        null,
    );

    expect($label)->toBe('Payment confirmed');
});

it('maps an approved request with a scheduled/confirmed/in-progress appointment to "Work in progress"', function () {
    foreach ([AppointmentStatus::Scheduled, AppointmentStatus::Confirmed, AppointmentStatus::InProgress] as $status) {
        $label = JobJourneyStep::label(
            requestWithStatus(AppointmentRequestStatus::Approved),
            appointmentWithStatus($status),
            null,
            null,
        );

        expect($label)->toBe('Work in progress');
    }
});

it('maps awaiting-validation to "Work done"', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::Approved),
        appointmentWithStatus(AppointmentStatus::AwaitingValidation),
        null,
        null,
    );

    expect($label)->toBe('Work done');
});

it('maps a completed appointment with no invoice yet to "Validated by company"', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::Approved),
        appointmentWithStatus(AppointmentStatus::Completed),
        null,
        null,
    );

    expect($label)->toBe('Validated by company');
});

it('maps a completed appointment with an issued/sent invoice to "Invoice sent"', function () {
    foreach ([InvoiceStatus::Issued, InvoiceStatus::Sent] as $status) {
        $label = JobJourneyStep::label(
            requestWithStatus(AppointmentRequestStatus::Approved),
            appointmentWithStatus(AppointmentStatus::Completed),
            invoiceWithStatus($status),
            null,
        );

        expect($label)->toBe('Invoice sent');
    }
});

it('maps a completed appointment with a paid invoice to "Paid"', function () {
    $label = JobJourneyStep::label(
        requestWithStatus(AppointmentRequestStatus::Approved),
        appointmentWithStatus(AppointmentStatus::Completed),
        invoiceWithStatus(InvoiceStatus::Paid),
        null,
    );

    expect($label)->toBe('Paid');
});

it('maps a cancelled or no-show appointment to null (out of band)', function () {
    foreach ([AppointmentStatus::Cancelled, AppointmentStatus::NoShow] as $status) {
        $label = JobJourneyStep::label(
            requestWithStatus(AppointmentRequestStatus::Approved),
            appointmentWithStatus($status),
            null,
            null,
        );

        expect($label)->toBeNull();
    }
});
