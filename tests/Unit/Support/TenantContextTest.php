<?php

use App\Support\TenantContext;

it('has no context by default (fail-closed)', function () {
    $context = new TenantContext;

    expect($context->hasContext())->toBeFalse()
        ->and($context->organizationId())->toBeNull()
        ->and($context->isSystemContext())->toBeFalse();
});

it('resolves to an explicit organization', function () {
    $context = new TenantContext;
    $context->setOrganization(42);

    expect($context->hasContext())->toBeTrue()
        ->and($context->organizationId())->toBe(42);
});

it('can be marked unresolved again', function () {
    $context = new TenantContext;
    $context->setOrganization(42);
    $context->markUnresolved();

    expect($context->hasContext())->toBeFalse()
        ->and($context->organizationId())->toBeNull();
});

it('activates system mode only for the duration of the callback, then restores previous state', function () {
    $context = new TenantContext;
    $context->setOrganization(1);

    $wasSystemInsideCallback = null;

    $context->runAsSystem(function () use ($context, &$wasSystemInsideCallback) {
        $wasSystemInsideCallback = $context->isSystemContext();
    });

    expect($wasSystemInsideCallback)->toBeTrue()
        ->and($context->isSystemContext())->toBeFalse()
        ->and($context->organizationId())->toBe(1);
});

it('restores the previous state even if the system callback throws', function () {
    $context = new TenantContext;
    $context->setOrganization(1);

    try {
        $context->runAsSystem(function () {
            throw new RuntimeException('boom');
        });
    } catch (RuntimeException) {
        // volontairement ignoré
    }

    expect($context->isSystemContext())->toBeFalse()
        ->and($context->organizationId())->toBe(1);
});

it('resolves forOrganization only for the duration of the callback', function () {
    $context = new TenantContext;
    $context->markUnresolved();

    $resolvedDuringCallback = null;

    $context->forOrganization(99, function () use ($context, &$resolvedDuringCallback) {
        $resolvedDuringCallback = $context->organizationId();
    });

    expect($resolvedDuringCallback)->toBe(99)
        ->and($context->hasContext())->toBeFalse();
});
