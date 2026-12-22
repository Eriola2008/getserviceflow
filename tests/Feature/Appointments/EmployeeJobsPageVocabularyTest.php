<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\OrganizationMember;
use App\Models\User;
use App\Support\TenantContext;

/**
 * English-only decision (full site translation pass): the employee view of the appointments page
 * keeps a simplified vocabulary ("My jobs", a reduced status tab set, a dedicated empty state) —
 * it used to show this in French, now fully in English like the rest of the app. The owner/manager
 * view keeps its own (always-English) wording on the same page.
 *
 * No SSR in this test environment (the Vite server isn't running during `php artisan test`): the
 * initial HTML never contains the text actually rendered by React (`assertSee` would only see
 * server HTML, never the JSX) — this only verifies the one piece of data the employee/owner
 * wording branch depends on (`organization.role`); that conditional branch itself was reviewed and
 * verified via `npx tsc --noEmit` in `resources/js/pages/appointments/index.tsx`.
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

it('exposes the employee role to the appointments page, which drives the simplified employee wording', function () {
    [$organization] = makeOwnerWithCustomerAndServiceForAppointments();

    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $response = $this->actingAs($employeeUser)->get(route('appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->where('organization.role', 'employee')
    );
});

it('exposes the owner role to the same page, which keeps the english vocabulary', function () {
    [$organization, $owner, $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();

    app(TenantContext::class)->setOrganization($organization->id);
    Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);
    app(TenantContext::class)->markUnresolved();

    $response = $this->actingAs($owner)->get(route('appointments.index'));

    $response->assertOk();
    $response->assertInertia(fn ($page) => $page
        ->component('appointments/index')
        ->where('organization.role', 'owner')
    );
});
