<?php

use App\Enums\SubscriptionPlan;

/**
 * Mission de finalisation (devises internationales), Partie 1.3 : prix commerciaux fixes par
 * devise, jamais une conversion dynamique, et distinction stricte entre un vrai prix de
 * règlement Paddle (USD/EUR) et un simple équivalent d'affichage indicatif (XOF/XAF/GNF/NGN/GHS).
 */
it('returns the fixed reference price for starter and growth in each documented currency', function () {
    expect(SubscriptionPlan::Starter->displayPriceFor('XOF'))->toBe(['amount' => 11_400.0, 'currency' => 'XOF', 'is_real_paddle_price' => false])
        ->and(SubscriptionPlan::Starter->displayPriceFor('XAF'))->toBe(['amount' => 11_400.0, 'currency' => 'XAF', 'is_real_paddle_price' => false])
        ->and(SubscriptionPlan::Starter->displayPriceFor('NGN'))->toBe(['amount' => 28_500.0, 'currency' => 'NGN', 'is_real_paddle_price' => false])
        ->and(SubscriptionPlan::Starter->displayPriceFor('GHS'))->toBe(['amount' => 285.0, 'currency' => 'GHS', 'is_real_paddle_price' => false])
        ->and(SubscriptionPlan::Starter->displayPriceFor('EUR'))->toBe(['amount' => 17.50, 'currency' => 'EUR', 'is_real_paddle_price' => true])
        ->and(SubscriptionPlan::Growth->displayPriceFor('XOF'))->toBe(['amount' => 29_400.0, 'currency' => 'XOF', 'is_real_paddle_price' => false])
        ->and(SubscriptionPlan::Growth->displayPriceFor('EUR'))->toBe(['amount' => 45.0, 'currency' => 'EUR', 'is_real_paddle_price' => true]);
});

it('never confuses XOF and XAF even though both display 11 400/29 400', function () {
    $xof = SubscriptionPlan::Starter->displayPriceFor('XOF');
    $xaf = SubscriptionPlan::Starter->displayPriceFor('XAF');

    expect($xof['currency'])->toBe('XOF')
        ->and($xaf['currency'])->toBe('XAF')
        ->and($xof['currency'])->not->toBe($xaf['currency']);
});

it('returns null for Pro in any non-USD currency — no reference price was ever provided, never invented', function () {
    expect(SubscriptionPlan::Pro->displayPriceFor('XOF'))->toBeNull()
        ->and(SubscriptionPlan::Pro->displayPriceFor('EUR'))->toBeNull()
        ->and(SubscriptionPlan::Pro->displayPriceFor('NGN'))->toBeNull();
});

it('returns null for CAD on every plan — a real Paddle settlement currency needs a real business decision, never invented', function () {
    expect(SubscriptionPlan::Starter->displayPriceFor('CAD'))->toBeNull()
        ->and(SubscriptionPlan::Growth->displayPriceFor('CAD'))->toBeNull()
        ->and(SubscriptionPlan::Pro->displayPriceFor('CAD'))->toBeNull();
});

it('flags XOF/XAF/GNF/NGN/GHS as display-only, never a real Paddle settlement price', function () {
    foreach (['XOF', 'XAF', 'GNF', 'NGN', 'GHS'] as $currency) {
        expect(SubscriptionPlan::Starter->displayPriceFor($currency)['is_real_paddle_price'])->toBeFalse();
    }
});

it('includes display_price in the catalog only when a display currency is given', function () {
    $withoutCurrency = SubscriptionPlan::catalog();
    $withCurrency = SubscriptionPlan::catalog('XOF');

    expect(collect($withoutCurrency)->firstWhere('id', 'starter')['display_price'])->toBeNull()
        ->and(collect($withCurrency)->firstWhere('id', 'starter')['display_price'])->toBe([
            'amount' => 11_400.0,
            'currency' => 'XOF',
            'is_real_paddle_price' => false,
        ]);
});
