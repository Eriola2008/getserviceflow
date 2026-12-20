<?php

use App\Actions\Appointments\GenerateAppointmentsFromContract;
use App\Models\Appointment;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Carbon\CarbonImmutable;
use Illuminate\Support\Facades\DB;

/**
 * Audit priorité pré-Phase 10 : vérifie de bout en bout (sauvegarde Eloquent + lecture brute
 * PostgreSQL) que les horaires d'intervention sont stockés/affichés dans le fuseau de
 * l'organisation, jamais celui du serveur — découvert comme réellement défectueux pour TOUTES
 * les voies d'écriture (création ad hoc, reprogrammation, génération depuis un contrat) avant
 * cette correction, alors que seul un test en mémoire (jamais un round-trip réel) existait.
 *
 * Les assertions sur la valeur BRUTE (`DB::table(...)->value(...)`) sont au format texte rendu
 * par PostgreSQL pour `timestamptz` (`'... +00'`) — nécessite PostgreSQL réel, comme
 * `tests/Concurrency/*`. Ignoré sous SQLite, non représentatif ici :
 *
 *   DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test APP_ENV=testing php artisan test \
 *     --filter=AppointmentTimezoneTest
 *
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOwnerWithCustomerAndServiceInTimezone(string $timezone): array
{
    $organization = Organization::factory()->create(['timezone' => $timezone]);
    $user = User::factory()->create(['email_verified_at' => now()]);

    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $user->id,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create([
        'organization_id' => $organization->id,
        'estimated_duration_minutes' => 60,
    ]);

    return [$organization, $user, $customer, $service];
}

beforeEach(function () {
    if (DB::connection()->getDriverName() !== 'pgsql') {
        $this->markTestSkipped(
            'Nécessite PostgreSQL réel (assertions sur le format brut timestamptz, '
            .'DB_CONNECTION=pgsql DB_DATABASE=serviceflow_test). Ignoré sous SQLite.'
        );
    }
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('stores an ad-hoc appointment created at 09:00 organization-local time as the correct UTC instant, not 09:00 server time', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceInTimezone('Africa/Lagos');

    $this->actingAs($owner)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Lagos morning visit',
        'scheduled_start_at' => '2026-06-15T09:00',
    ]);

    $appointment = Appointment::where('title', 'Lagos morning visit')->first();

    // Lecture BRUTE (contourne tout cast Eloquent) : la colonne timestamptz doit contenir 08:00
    // UTC (Lagos = UTC+1), jamais 09:00 UTC — la valeur que produirait l'ancien bug.
    $raw = DB::table('appointments')->where('id', $appointment->id)->value('scheduled_start_at');

    expect($raw)->toBe('2026-06-15 08:00:00+00')
        ->and($appointment->scheduled_start_at->copy()->setTimezone('Africa/Lagos')->format('H:i'))->toBe('09:00');
});

it('stores a rescheduled appointment\'s new time as the correct UTC instant for the organization timezone', function () {
    [, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceInTimezone('America/Chicago');

    $this->actingAs($owner)->post(route('appointments.store'), [
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Houston visit',
        'scheduled_start_at' => '2026-06-15T09:00',
    ]);
    $appointment = Appointment::where('title', 'Houston visit')->first();

    // `RescheduleAppointmentRequest` exige `after:now` — toujours loin dans le futur, quelle que
    // soit la date courante réelle au moment de l'exécution du test.
    $this->actingAs($owner)->post(route('appointments.reschedule', $appointment), [
        'scheduled_start_at' => '2027-06-20T14:00',
    ]);

    $rescheduled = Appointment::where('rescheduled_to_appointment_id', null)
        ->where('customer_id', $customer->id)
        ->latest('id')
        ->first();

    // Chicago en juin = CDT, UTC-5. 14h locale = 19h UTC.
    $raw = DB::table('appointments')->where('id', $rescheduled->id)->value('scheduled_start_at');

    expect($raw)->toBe('2027-06-20 19:00:00+00');
});

it('persists contract-generated appointments at the correct UTC instant across a DST transition', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceInTimezone('America/Chicago');

    app(TenantContext::class)->setOrganization($organization->id);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => 'active',
    ]);

    $winterSchedule = $contract->schedules()->create([
        'frequency' => 'once',
        'recurrence_rule' => ['date' => '2026-01-15'],
        'start_date' => '2026-01-15',
        'start_time' => '09:00:00',
        'is_active' => true,
    ]);

    app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-01-01'),
        CarbonImmutable::parse('2026-01-31'),
    );

    // Chicago en janvier = CST, UTC-6. 9h locale = 15h UTC.
    $winterAppointment = Appointment::where('contract_id', $contract->id)->first();
    $rawWinter = DB::table('appointments')->where('id', $winterAppointment->id)->value('scheduled_start_at');
    expect($rawWinter)->toBe('2026-01-15 15:00:00+00');

    $winterSchedule->update(['is_active' => false]);
    $contract->schedules()->create([
        'frequency' => 'once',
        'recurrence_rule' => ['date' => '2026-07-15'],
        'start_date' => '2026-07-15',
        'start_time' => '09:00:00',
        'is_active' => true,
    ]);

    app(GenerateAppointmentsFromContract::class)->handle(
        $contract,
        CarbonImmutable::parse('2026-07-01'),
        CarbonImmutable::parse('2026-07-31'),
    );

    // Chicago en juillet = CDT, UTC-5 (heure d'été) — même heure locale saisie, décalage UTC
    // différent : la conversion doit suivre le changement d'heure saisonnier automatiquement.
    $summerAppointment = Appointment::where('contract_id', $contract->id)
        ->where('id', '!=', $winterAppointment->id)
        ->first();
    $rawSummer = DB::table('appointments')->where('id', $summerAppointment->id)->value('scheduled_start_at');
    expect($rawSummer)->toBe('2026-07-15 14:00:00+00');
});

it('filters the appointment list by organization-local calendar day, not a raw UTC slice near local midnight', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceInTimezone('Africa/Lagos');

    app(TenantContext::class)->setOrganization($organization->id);

    // 00:30 Lagos le 15 juin = 23:30 UTC le 14 juin — clairement "15 juin" pour l'organisation.
    $edgeCase = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => CarbonImmutable::create(2026, 6, 15, 0, 30, 0, 'Africa/Lagos')->utc(),
        'scheduled_end_at' => CarbonImmutable::create(2026, 6, 15, 1, 30, 0, 'Africa/Lagos')->utc(),
    ]);

    $response = $this->actingAs($owner)->get(route('appointments.index', [
        'date_from' => '2026-06-15',
        'date_to' => '2026-06-15',
    ]));

    $response->assertInertia(fn ($page) => $page
        ->has('appointments.data', 1)
        ->where('appointments.data.0.id', $edgeCase->id)
    );
});

it('resolves the calendar "today" anchor in the organization timezone, not the server timezone', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceInTimezone('Africa/Lagos');

    app(TenantContext::class)->setOrganization($organization->id);

    $edgeCase = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'scheduled_start_at' => CarbonImmutable::create(2026, 6, 15, 0, 30, 0, 'Africa/Lagos')->utc(),
        'scheduled_end_at' => CarbonImmutable::create(2026, 6, 15, 1, 30, 0, 'Africa/Lagos')->utc(),
    ]);

    $response = $this->actingAs($owner)->get(route('appointments.calendar', [
        'view' => 'day',
        'date' => '2026-06-15',
    ]));

    $response->assertInertia(fn ($page) => $page
        ->where('range.date', '2026-06-15')
        ->has('appointments', 1)
        ->where('appointments.0.id', $edgeCase->id)
    );
});
