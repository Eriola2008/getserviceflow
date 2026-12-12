<?php

namespace Tests;

use Illuminate\Foundation\Testing\TestCase as BaseTestCase;
use Laravel\Fortify\Features;

abstract class TestCase extends BaseTestCase
{
    /**
     * Garde-fou absolu : aucune suite de tests ne doit jamais s'exécuter contre la base de
     * développement "serviceflow" (RefreshDatabase y exécute migrate:fresh, destructeur).
     * Vérifié avant chaque test, quelle que soit la configuration phpunit utilisée.
     */
    protected function setUp(): void
    {
        parent::setUp();

        if (app('config')->get('database.default') === 'pgsql'
            && app('config')->get('database.connections.pgsql.database') === 'serviceflow') {
            self::fail(
                'Configuration de test invalide : DB_DATABASE pointe vers "serviceflow" (développement). '
                .'Les tests doivent utiliser une base dédiée (ex. "serviceflow_test"). Exécution arrêtée.'
            );
        }
    }

    protected function skipUnlessFortifyHas(string $feature, ?string $message = null): void
    {
        if (! Features::enabled($feature)) {
            $this->markTestSkipped($message ?? "Fortify feature [{$feature}] is not enabled.");
        }
    }
}
