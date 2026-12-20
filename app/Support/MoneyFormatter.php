<?php

namespace App\Support;

use NumberFormatter;

/**
 * Équivalent serveur de `resources/js/lib/currency.ts` — même mapping devise -> locale, pour tout
 * besoin de formatage monétaire côté PHP (corps d'e-mail, PDF, etc.). Concerne exclusivement la
 * devise PROPRE d'une organisation (`organizations.currency`, ce qu'elle facture à SES clients),
 * jamais la facturation SaaS ServiceFlow elle-même (Paddle, toujours en USD).
 *
 * XOF et XAF ne sont jamais confondus : `NumberFormatter` rend des chaînes réellement différentes
 * pour les deux (codes ISO 4217 distincts), jamais une substitution "FCFA" codée en dur qui
 * masquerait lequel des deux il s'agit réellement.
 */
class MoneyFormatter
{
    private const LOCALE_BY_CURRENCY = [
        'XOF' => 'fr_FR',
        'XAF' => 'fr_FR',
        'GNF' => 'fr_FR',
        'EUR' => 'fr_FR',
        'NGN' => 'en_NG',
        'GHS' => 'en_GH',
        'USD' => 'en_US',
        'CAD' => 'en_CA',
    ];

    private const DEFAULT_LOCALE = 'en_US';

    public static function format(string|float $amount, string $currencyCode): string
    {
        $locale = self::LOCALE_BY_CURRENCY[$currencyCode] ?? self::DEFAULT_LOCALE;

        $formatter = new NumberFormatter($locale, NumberFormatter::CURRENCY);

        return $formatter->formatCurrency((float) $amount, $currencyCode);
    }
}
