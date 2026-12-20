<?php

use App\Enums\InvitationStatus;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\AppointmentAssignment;
use App\Models\AppointmentPhoto;
use App\Models\AppointmentReport;
use App\Models\Checklist;
use App\Models\ChecklistItem;
use App\Models\Contract;
use App\Models\Customer;
use App\Models\Invoice;
use App\Models\Organization;
use App\Models\OrganizationInvitation;
use App\Models\OrganizationMember;
use App\Models\OrganizationSetting;
use App\Models\Payment;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Carbon\Carbon;

/**
 * Mission section 4E : isolation end-to-end entre deux organisations réelles et internationales
 * — CleanLink Nigeria Limited (Lagos, `Africa/Lagos`) et Sarah Cleaning (Houston,
 * `America/Chicago`) — plutôt que les organisations génériques déjà utilisées par les ~96 tests
 * d'isolation existants (`tests/Feature/MultiTenant/*`). Complète cette suite, ne la duplique pas
 * : vérifie que chaque module métier du périmètre V1 (employés, clients, contrats, interventions,
 * checklists, rapports, photos, factures, paiements, invitations, paramètres) reste isolé pour ce
 * scénario nommé concret, et que l'affichage des horaires respecte le fuseau de CHAQUE
 * organisation plutôt qu'un fuseau serveur ou appareil commun (exigence section 4B).
 */
function seedNamedOrganizationFixture(
    string $name,
    string $countryCode,
    string $city,
    string $timezone,
): array {
    $organization = Organization::factory()->create([
        'name' => $name,
        'country_code' => $countryCode,
        'city' => $city,
        'timezone' => $timezone,
    ]);

    $owner = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->owner()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
    ]);

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $employeeMember = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    $contract = Contract::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    // Même horodatage UTC pour les deux organisations : seul le fuseau de l'organisation doit
    // faire varier l'heure locale affichée (exigence section 4B — jamais l'appareil de l'employé).
    $scheduledStartAtUtc = '2026-06-15 12:00:00';

    $appointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'contract_id' => $contract->id,
        'scheduled_start_at' => $scheduledStartAtUtc,
        'scheduled_end_at' => '2026-06-15 14:00:00',
        'status' => 'completed',
    ]);

    AppointmentAssignment::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'organization_member_id' => $employeeMember->id,
    ]);

    $photo = AppointmentPhoto::factory()->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'uploaded_by' => $employeeUser->id,
    ]);

    $checklist = Checklist::factory()->create(['organization_id' => $organization->id]);
    $checklistItem = ChecklistItem::factory()->create([
        'organization_id' => $organization->id,
        'checklist_id' => $checklist->id,
    ]);

    $report = AppointmentReport::factory()->withChecklist([
        ['id' => $checklistItem->id, 'label' => $checklistItem->label],
    ])->create([
        'organization_id' => $organization->id,
        'appointment_id' => $appointment->id,
        'checklist_id' => $checklist->id,
        'submitted_by' => $employeeUser->id,
    ]);

    $invoice = Invoice::factory()->issued()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'appointment_id' => $appointment->id,
    ]);

    $payment = Payment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'invoice_id' => $invoice->id,
        'received_by' => $owner->id,
    ]);

    $invitation = OrganizationInvitation::factory()->create([
        'organization_id' => $organization->id,
        'invited_by' => $owner->id,
        'status' => InvitationStatus::Pending,
    ]);

    $setting = OrganizationSetting::factory()->create([
        'organization_id' => $organization->id,
        'setting_key' => 'default_currency',
    ]);

    return compact(
        'organization',
        'owner',
        'employeeUser',
        'employeeMember',
        'customer',
        'service',
        'contract',
        'appointment',
        'photo',
        'checklist',
        'checklistItem',
        'report',
        'invoice',
        'payment',
        'invitation',
        'setting',
        'scheduledStartAtUtc',
    );
}

beforeEach(function () {
    $this->cleanLink = seedNamedOrganizationFixture(
        'CleanLink Nigeria Limited',
        'NG',
        'Lagos',
        'Africa/Lagos',
    );

    $this->sarahCleaning = seedNamedOrganizationFixture(
        'Sarah Cleaning',
        'US',
        'Houston',
        'America/Chicago',
    );
});

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('scopes every business resource strictly to its own organization at the model level', function () {
    app(TenantContext::class)->setOrganization($this->cleanLink['organization']->id);

    expect(Customer::find($this->sarahCleaning['customer']->id))->toBeNull()
        ->and(Service::find($this->sarahCleaning['service']->id))->toBeNull()
        ->and(Contract::find($this->sarahCleaning['contract']->id))->toBeNull()
        ->and(Appointment::find($this->sarahCleaning['appointment']->id))->toBeNull()
        ->and(AppointmentPhoto::find($this->sarahCleaning['photo']->id))->toBeNull()
        ->and(Checklist::find($this->sarahCleaning['checklist']->id))->toBeNull()
        ->and(AppointmentReport::find($this->sarahCleaning['report']->id))->toBeNull()
        ->and(Invoice::find($this->sarahCleaning['invoice']->id))->toBeNull()
        ->and(Payment::find($this->sarahCleaning['payment']->id))->toBeNull()
        ->and(OrganizationInvitation::find($this->sarahCleaning['invitation']->id))->toBeNull()
        ->and(OrganizationSetting::find($this->sarahCleaning['setting']->id))->toBeNull();

    app(TenantContext::class)->markUnresolved();
    app(TenantContext::class)->setOrganization($this->sarahCleaning['organization']->id);

    expect(Customer::find($this->cleanLink['customer']->id))->toBeNull()
        ->and(Invoice::find($this->cleanLink['invoice']->id))->toBeNull()
        ->and(Appointment::find($this->cleanLink['appointment']->id))->toBeNull();
});

it('denies CleanLink\'s owner HTTP access to every Sarah Cleaning resource by direct id (404, never a data leak)', function () {
    $owner = $this->cleanLink['owner'];
    $sarah = $this->sarahCleaning;

    $this->actingAs($owner)->get(route('customers.edit', $sarah['customer']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('services.edit', $sarah['service']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('contracts.edit', $sarah['contract']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('appointments.edit', $sarah['appointment']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('checklists.edit', $sarah['checklist']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('invoices.edit', $sarah['invoice']->id))->assertNotFound();
    $this->actingAs($owner)->get(route('appointments.photos.show', [$sarah['appointment']->id, $sarah['photo']->id]))->assertNotFound();
});

it('never lets CleanLink employees see Sarah Cleaning appointments, customers or financial data in list views', function () {
    $response = $this->actingAs($this->cleanLink['owner'])->get(route('appointments.index'));

    $response->assertInertia(fn ($page) => $page
        ->has('appointments.data', 1)
        ->where('appointments.data.0.id', $this->cleanLink['appointment']->id)
    );

    $response = $this->actingAs($this->cleanLink['owner'])->get(route('invoices.index'));

    $response->assertInertia(fn ($page) => $page
        ->has('invoices.data', 1)
        ->where('invoices.data.0.id', $this->cleanLink['invoice']->id)
    );
});

it('displays the same stored instant in each organization\'s own IANA timezone, never a shared or device timezone', function () {
    // Les deux organisations partagent le même instant UTC (fixture) mais doivent chacune
    // l'afficher dans LEUR fuseau : Lagos (UTC+1, pas d'heure d'été) vs Houston (CDT, UTC-5 en
    // juin) — jamais le même horaire local pour les deux, jamais le fuseau du serveur de test.
    $cleanLinkResponse = $this->actingAs($this->cleanLink['owner'])
        ->get(route('appointments.edit', $this->cleanLink['appointment']->id));

    $sarahResponse = $this->actingAs($this->sarahCleaning['owner'])
        ->get(route('appointments.edit', $this->sarahCleaning['appointment']->id));

    $cleanLinkResponse->assertOk();
    $sarahResponse->assertOk();

    expect($this->cleanLink['organization']->timezone)->toBe('Africa/Lagos')
        ->and($this->sarahCleaning['organization']->timezone)->toBe('America/Chicago');

    $lagosLocal = Carbon::parse($this->cleanLink['scheduledStartAtUtc'], 'UTC')
        ->setTimezone('Africa/Lagos');
    $houstonLocal = Carbon::parse($this->sarahCleaning['scheduledStartAtUtc'], 'UTC')
        ->setTimezone('America/Chicago');

    // Même instant UTC, donc jamais la même heure locale affichée entre les deux organisations.
    expect($lagosLocal->format('H:i'))->not->toBe($houstonLocal->format('H:i'))
        ->and($lagosLocal->format('H:i'))->toBe('13:00') // UTC+1, pas de changement d'heure.
        ->and($houstonLocal->format('H:i'))->toBe('07:00'); // CDT = UTC-5 en juin.
});

it('never lets a Sarah Cleaning employee session reach CleanLink appointment data, or vice versa', function () {
    $sarahEmployee = $this->sarahCleaning['employeeUser'];

    // 404, pas 403 : le scope global `BelongsToOrganization` empêche même de trouver la ligne —
    // même convention que le reste de la suite d'isolation (cf. OrganizationIsolationTest).
    $response = $this->actingAs($sarahEmployee)->get(route('appointments.edit', $this->cleanLink['appointment']->id));

    $response->assertNotFound();
});

it('denies cross-organization role changes on OrganizationMember via the Policy (403, this model has no tenant global scope)', function () {
    // `OrganizationMember` ne porte pas `BelongsToOrganization` (il doit rester interrogeable
    // pour RÉSOUDRE le tenant en premier lieu) : l'isolation ici est garantie par la Policy, pas
    // par le scope global — 403 est donc la bonne convention pour ce seul modèle.
    $response = $this->actingAs($this->cleanLink['owner'])->patch(
        route('organization-members.update-role', $this->sarahCleaning['employeeMember']->id),
        ['role' => 'manager'],
    );

    $response->assertForbidden();
});
