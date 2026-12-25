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

it('keeps terminal statuses exactly as before', function () {
    expect(AppointmentStatus::Completed->isTerminal())->toBeTrue()
        ->and(AppointmentStatus::Cancelled->isTerminal())->toBeTrue()
        ->and(AppointmentStatus::NoShow->isTerminal())->toBeTrue();
});

/**
 * Lot 1 (validation finale isolée, 2026-12-25) : un employé qui termine une mission ne la rend
 * plus directement `completed` — elle passe par `awaiting_validation` jusqu'à ce qu'un
 * owner/manager la valide explicitement (ou la renvoie en correction vers `in_progress`).
 */
it('routes in_progress through awaiting_validation, never directly to completed', function () {
    expect(AppointmentStatus::InProgress->canTransitionTo(AppointmentStatus::Completed))->toBeFalse()
        ->and(AppointmentStatus::InProgress->allowedTransitions())->toBe([AppointmentStatus::AwaitingValidation])
        ->and(AppointmentStatus::AwaitingValidation->canTransitionTo(AppointmentStatus::Completed))->toBeTrue()
        ->and(AppointmentStatus::AwaitingValidation->canTransitionTo(AppointmentStatus::InProgress))->toBeTrue()
        ->and(AppointmentStatus::AwaitingValidation->isTerminal())->toBeFalse();
});
