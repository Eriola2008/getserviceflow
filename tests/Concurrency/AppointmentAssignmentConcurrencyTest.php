<?php

use App\Actions\Appointments\AssignMemberToAppointment;
use App\Exceptions\Appointments\AppointmentConflictException;
use App\Models\Appointment;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Database\QueryException;
use Illuminate\Support\Facades\DB;

/**
 * Valide la sérialisation RÉELLE (deux connexions PostgreSQL distinctes) du verrouillage de ligne
 * `organization_members` dans `AssignMemberToAppointment::handle()` — ce verrou, pris AVANT toute
 * vérification de chevauchement, empêche deux affectations concurrentes du MÊME collaborateur sur
 * des interventions qui se chevauchent de passer toutes les deux la vérification. Même raison de
 * ne pas utiliser RefreshDatabase que tests/Concurrency/CustomerNumberConcurrencyTest.php — ignoré
 * sous SQLite, exécuté contre `serviceflow_test` :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=AppointmentAssignmentConcurrencyTest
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
        DB::table('activity_logs')->where('organization_id', $this->organizationId)->delete();
        DB::table('appointment_assignments')->where('organization_id', $this->organizationId)->delete();
        DB::table('appointments')->where('organization_id', $this->organizationId)->delete();
        DB::table('services')->where('organization_id', $this->organizationId)->delete();
        DB::table('customers')->where('organization_id', $this->organizationId)->delete();
        $userIds = DB::table('organization_members')->where('organization_id', $this->organizationId)->pluck('user_id');
        DB::table('organization_members')->where('organization_id', $this->organizationId)->delete();
        DB::table('organizations')->where('id', $this->organizationId)->delete();
        DB::table('users')->whereIn('id', $userIds)->delete();
    }
});

it('blocks a concurrent assignment attempt for the same member, then correctly detects the overlap once unblocked', function () {
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    $employeeUser = User::factory()->create();
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
    ]);

    app(TenantContext::class)->setOrganization($organization->id);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    $appointmentOne = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => '2026-06-15 09:00:00',
        'scheduled_end_at' => '2026-06-15 10:00:00',
    ]);

    $appointmentTwo = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => '2026-06-15 09:30:00', // chevauche appointmentOne
        'scheduled_end_at' => '2026-06-15 10:30:00',
    ]);

    $this->organizationId = $organization->id;

    config(['database.connections.pgsql_concurrent' => config('database.connections.pgsql')]);
    $second = DB::connection('pgsql_concurrent');

    // "Transaction B" verrouille déjà la ligne du collaborateur (même mécanisme que
    // AssignMemberToAppointment::handle()) et a déjà affecté ce collaborateur à appointmentOne,
    // sans avoir validé.
    $second->beginTransaction();
    $second->select('select * from organization_members where id = ? for update', [$member->id]);
    $second->insert(
        'insert into appointment_assignments (organization_id, appointment_id, organization_member_id, assigned_at, created_at) values (?, ?, ?, now(), now())',
        [$organization->id, $appointmentOne->id, $member->id]
    );

    try {
        DB::statement("SET lock_timeout = '500ms'");

        $wasBlocked = false;

        try {
            app(AssignMemberToAppointment::class)->handle($appointmentTwo, $member->id, $owner);
        } catch (QueryException $exception) {
            $wasBlocked = str_contains($exception->getMessage(), '55P03');
        }

        expect($wasBlocked)->toBeTrue('La seconde affectation aurait dû être bloquée par le verrou de la première.');

        // "Transaction B" valide : son affectation sur appointmentOne est désormais visible.
        $second->commit();

        DB::statement('SET lock_timeout = 0');

        // "Transaction A", désormais débloquée, relit sous verrou et détecte correctement le
        // chevauchement avec l'affectation fraîchement validée — jamais un double-booking silencieux.
        expect(fn () => app(AssignMemberToAppointment::class)->handle($appointmentTwo, $member->id, $owner))
            ->toThrow(AppointmentConflictException::class);

        expect($appointmentTwo->assignments()->where('organization_member_id', $member->id)->exists())->toBeFalse();
    } finally {
        if ($second->transactionLevel() > 0) {
            $second->rollBack();
        }
    }
});
