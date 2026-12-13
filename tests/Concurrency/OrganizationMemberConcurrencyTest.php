<?php

use App\Actions\OrganizationMembers\DeactivateOrganizationMember;
use App\Enums\OrganizationRole;
use App\Exceptions\OrganizationMembers\LastActiveOwnerException;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (pas seulement unitaire) de deux transactions concurrentes
 * contre PostgreSQL — nécessite des lignes réellement committées et visibles depuis une seconde
 * connexion indépendante. `RefreshDatabase` (utilisé par le reste de la suite, voir tests/Pest.php)
 * enveloppe chaque test dans une transaction jamais committée : une seconde connexion ne verrait
 * alors JAMAIS les données créées par le test, rendant tout test de verrouillage inter-connexion
 * invalide. Ce fichier n'utilise donc PAS RefreshDatabase — nettoyage manuel explicite ci-dessous.
 *
 * Ignoré sous SQLite : le pilote par défaut de ce projet en test est `:memory:`
 * (voir phpunit.xml), qui n'est de toute façon pas partageable entre deux connexions distinctes,
 * et le modèle de verrouillage de lignes entre connexions n'y est pas représentatif. Ce test ne
 * s'exécute donc utilement que lancé explicitement contre PostgreSQL :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=OrganizationMemberConcurrencyTest
 *
 * Placé dans tests/Concurrency/ (et non tests/Feature/) précisément pour échapper au binding
 * RefreshDatabase appliqué à tout le dossier Feature dans tests/Pest.php — voir ce fichier pour
 * le binding dédié de ce dossier (Tests\TestCase seul, sans RefreshDatabase).
 */
beforeEach(function () {
    if (DB::connection()->getDriverName() !== 'pgsql') {
        $this->markTestSkipped(
            'Test de concurrence réelle : nécessite PostgreSQL (DB_CONNECTION=pgsql '
            .'DB_DATABASE=serviceflow_test). Ignoré sous SQLite, non représentatif ici.'
        );
    }
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();

    if (DB::connection()->getDriverName() === 'pgsql' && isset($this->organizationId)) {
        // Nettoyage manuel complet : ce fichier n'utilise pas RefreshDatabase (voir en-tête),
        // donc rien n'est automatiquement annulé après le test — ne jamais laisser de résidu
        // (organisation, membres, utilisateurs, journal) dans serviceflow_test.
        $userIds = DB::table('organization_members')
            ->where('organization_id', $this->organizationId)
            ->pluck('user_id');

        DB::table('activity_logs')->where('organization_id', $this->organizationId)->delete();
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

it('serializes two concurrent attempts to remove the last two active owners of the same organization', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $ownerAUser = User::factory()->create();
    $ownerA = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerAUser->id,
    ]);

    $ownerBUser = User::factory()->create();
    $ownerB = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerBUser->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    // Deuxième connexion PDO indépendante vers la même base `serviceflow_test` — simule un
    // second processus applicatif, pas seulement un second appel séquentiel dans le même test.
    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" démarre en premier et verrouille la ligne organisation — simule le début
    // (non encore validé) d'une désactivation du owner A par un autre processus.
    $second->beginTransaction();
    $second->select('select * from organizations where id = ? for update', [$organization->id]);

    try {
        // "Transaction A" (celle du test) : réduit le délai d'attente de verrou pour transformer
        // un blocage indéfini en échec rapide et observable, le temps de la preuve.
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            // Owner B agit sur lui-même (auto-désactivation) : reste valide comme acteur même
            // après que "Transaction B" ait désactivé owner A, puisque seul owner A change d'état
            // ici — jamais owner B. Doit être bloquée par le verrou que "Transaction B" détient
            // déjà sur la même ligne organisation, tant que celle-ci n'a pas validé — la preuve
            // que la sérialisation vient réellement du verrouillage de `organizations`, pas d'une
            // coïncidence.
            app(DeactivateOrganizationMember::class)->handle($ownerB, $ownerBUser);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde transaction aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" termine son opération (désactive réellement owner A) et valide — il
        // ne reste plus qu'UN SEUL owner actif.
        $second->update('update organization_members set status = ? where id = ?', ['suspended', $ownerA->id]);
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, retente de désactiver owner B — qui est
        // maintenant le DERNIER owner actif : refusé par la règle métier (pas par un verrou),
        // avec l'état final correct : jamais zéro owner actif.
        app(DeactivateOrganizationMember::class)->handle($ownerB, $ownerBUser);
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
})->throws(LastActiveOwnerException::class);

it('leaves exactly one active owner after the serialized sequence, never zero', function () {
    $organization = Organization::factory()->create();
    $this->organizationId = $organization->id;

    $ownerAUser = User::factory()->create();
    $ownerA = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerAUser->id,
    ]);

    $ownerBUser = User::factory()->create();
    $ownerB = OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $ownerBUser->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    // Séquence réaliste sans injection de délai artificiel : deux désactivations soumises l'une
    // après l'autre (la sérialisation par verrou garantit ce résultat même si elles arrivaient
    // au même instant depuis deux processus distincts, cf. test précédent pour la preuve du
    // verrouillage lui-même). Owner B reste actif tout du long et agit comme acteur des deux
    // appels — owner A, une fois désactivé, ne serait plus autorisé à agir du tout.
    app(DeactivateOrganizationMember::class)->handle($ownerA, $ownerBUser);

    expect(fn () => app(DeactivateOrganizationMember::class)->handle($ownerB, $ownerBUser))
        ->toThrow(LastActiveOwnerException::class);

    $activeOwners = OrganizationMember::query()
        ->where('organization_id', $organization->id)
        ->where('role', OrganizationRole::Owner)
        ->where('status', 'active')
        ->count();

    expect($activeOwners)->toBe(1);
});
