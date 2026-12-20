<?php

use App\Enums\AppointmentStatus;

/**
 * Bug réel rapporté par Abiola en conditions d'usage : une employée cliquant sur « Démarrer »
 * depuis une intervention `scheduled` recevait systématiquement
 * `Transition from "Scheduled" to "In progress" is not allowed.` — `confirmed` était un passage
 * obligé non voulu par le parcours réel à trois états (Prévue/En cours/Terminée).
 */
it('allows starting an appointment directly from scheduled, without going through confirmed', function () {
    expect(AppointmentStatus::Scheduled->canTransitionTo(AppointmentStatus::InProgress))->toBeTrue();
});

it('still allows the optional confirmed step for owners/managers who want to use it', function () {
    expect(AppointmentStatus::Scheduled->canTransitionTo(AppointmentStatus::Confirmed))->toBeTrue()
        ->and(AppointmentStatus::Confirmed->canTransitionTo(AppointmentStatus::InProgress))->toBeTrue();
});

it('never regresses the other scheduled branches (cancelled/no-show)', function () {
    expect(AppointmentStatus::Scheduled->canTransitionTo(AppointmentStatus::Cancelled))->toBeTrue()
        ->and(AppointmentStatus::Scheduled->canTransitionTo(AppointmentStatus::NoShow))->toBeTrue();
});

it('keeps in_progress and terminal statuses exactly as before', function () {
    expect(AppointmentStatus::InProgress->canTransitionTo(AppointmentStatus::Completed))->toBeTrue()
        ->and(AppointmentStatus::InProgress->allowedTransitions())->toBe([AppointmentStatus::Completed])
        ->and(AppointmentStatus::Completed->isTerminal())->toBeTrue()
        ->and(AppointmentStatus::Cancelled->isTerminal())->toBeTrue()
        ->and(AppointmentStatus::NoShow->isTerminal())->toBeTrue();
});
