<?php

use App\Models\Organization;
use App\Models\OrganizationSetting;
use App\Support\TenantContext;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Bus;

/**
 * Job de test minimal, défini ici uniquement pour vérifier le comportement du contexte tenant
 * dans un worker de file d'attente — un worker réel démarre toujours avec un TenantContext vide,
 * jamais hérité d'une requête HTTP précédente.
 */
class ProbeTenantAwareJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public static ?int $lastCountSeen = null;

    public function __construct(private readonly ?int $organizationId = null) {}

    public function handle(): void
    {
        if ($this->organizationId === null) {
            self::$lastCountSeen = OrganizationSetting::count();

            return;
        }

        self::$lastCountSeen = app(TenantContext::class)->forOrganization(
            $this->organizationId,
            fn () => OrganizationSetting::count()
        );
    }
}

beforeEach(function () {
    ProbeTenantAwareJob::$lastCountSeen = null;

    $this->organization = Organization::factory()->create();
    OrganizationSetting::factory()->count(3)->create(['organization_id' => $this->organization->id]);
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('a queued job without any tenant context fails closed on tenant-aware models', function () {
    // Simule un worker : le contexte n'a jamais été résolu pour ce "processus".
    app(TenantContext::class)->markUnresolved();

    Bus::dispatchSync(new ProbeTenantAwareJob);

    expect(ProbeTenantAwareJob::$lastCountSeen)->toBe(0);
});

it('a queued job that explicitly declares its organization resolves correctly', function () {
    app(TenantContext::class)->markUnresolved();

    Bus::dispatchSync(new ProbeTenantAwareJob($this->organization->id));

    expect(ProbeTenantAwareJob::$lastCountSeen)->toBe(3);
});

it('a job explicit organization context does not leak into subsequent unrelated queries', function () {
    Bus::dispatchSync(new ProbeTenantAwareJob($this->organization->id));
    expect(ProbeTenantAwareJob::$lastCountSeen)->toBe(3);

    // Après le job, le contexte applicatif (hors du job) doit rester inchangé / fail-closed.
    expect(app(TenantContext::class)->hasContext())->toBeFalse();
});
