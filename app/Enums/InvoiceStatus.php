<?php

namespace App\Enums;

/**
 * 03_DATABASE_SCHEMA.md §8 : statut unique de référence. `overdue`/`partially_paid` ne sont
 * jamais stockés (calculés dynamiquement, décision Phase 9 — voir note dans le schéma). `paid`
 * n'est jamais atteint par une action manuelle directe : soit `RecordPayment` (owner/manager
 * saisit lui-même un paiement déjà vérifié de son côté — jamais de preuve à examiner), soit
 * `ValidatePaymentProof` (Lot 8c, 2026-12-25 — le client ou l'employé a soumis une preuve, un
 * owner/manager l'a explicitement validée).
 *
 * `payment_pending_verification` (Lot 8c) : une preuve de paiement (client ou "espèces reçues"
 * employé) a été soumise mais pas encore examinée — jamais payée tant qu'un owner/manager ne l'a
 * pas validée explicitement. Un refus renvoie vers `issued`/`sent` (jamais vers `draft`, qui
 * n'a jamais été communiqué au client).
 */
enum InvoiceStatus: string
{
    case Draft = 'draft';
    case Issued = 'issued';
    case Sent = 'sent';
    case PaymentPendingVerification = 'payment_pending_verification';
    case Paid = 'paid';
    case Cancelled = 'cancelled';

    public function label(): string
    {
        return match ($this) {
            self::Draft => 'Draft',
            self::Issued => 'Issued',
            self::Sent => 'Sent',
            self::PaymentPendingVerification => 'Payment to verify',
            self::Paid => 'Paid',
            self::Cancelled => 'Cancelled',
        };
    }

    /**
     * @return array<int, self>
     */
    public function allowedTransitions(): array
    {
        return match ($this) {
            self::Draft => [self::Issued, self::Cancelled],
            self::Issued => [self::Sent, self::PaymentPendingVerification, self::Paid, self::Cancelled],
            self::Sent => [self::PaymentPendingVerification, self::Paid, self::Cancelled],
            self::PaymentPendingVerification => [self::Paid, self::Issued, self::Sent, self::Cancelled],
            self::Paid, self::Cancelled => [],
        };
    }

    public function canTransitionTo(self $target): bool
    {
        return in_array($target, $this->allowedTransitions(), true);
    }

    public function isTerminal(): bool
    {
        return $this->allowedTransitions() === [];
    }
}
