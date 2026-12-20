<?php

use App\Support\MoneyFormatter;

it('never confuses XOF and XAF, even though both commonly display as "FCFA"', function () {
    // Les espaces réels produits par ICU sont des espaces insécables/fines (U+00A0/U+202F), pas
    // des espaces ASCII classiques — on vérifie donc le contenu, pas l'octet exact des séparateurs.
    expect(MoneyFormatter::format(11400, 'XOF'))->toContain('F')->toContain('CFA')->toContain('11')
        ->and(MoneyFormatter::format(11400, 'XAF'))->toContain('FCFA')
        ->and(MoneyFormatter::format(11400, 'XOF'))->not->toBe(MoneyFormatter::format(11400, 'XAF'));
});

it('formats each supported currency with its real locale conventions', function () {
    expect(MoneyFormatter::format(11400, 'EUR'))->toContain('€')->toContain('11')->toContain('400')
        ->and(MoneyFormatter::format(11400, 'USD'))->toBe('$11,400.00')
        ->and(MoneyFormatter::format(11400, 'NGN'))->toBe('₦11,400.00')
        ->and(MoneyFormatter::format(11400, 'GHS'))->toBe('GH₵11,400.00');
});

it('falls back to the ISO code for a currency with no distinct symbol, rather than inventing one', function () {
    expect(MoneyFormatter::format(164000, 'GNF'))->toContain('GNF')->toContain('164')->toContain('000');
});

it('falls back to a default locale for an unmapped currency rather than erroring', function () {
    expect(MoneyFormatter::format(100, 'ZAR'))->toContain('100');
});
