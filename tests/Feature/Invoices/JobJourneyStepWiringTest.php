<?php

use App\Enums\AppointmentRequestStatus;
use App\Enums\AppointmentStatus;
use App\Enums\OrganizationRole;
use App\Enums\PaymentTiming;
use App\Models\Appointment;
use App\Models\AppointmentRequest;
use App\Models\Customer;
use App\Models\Organization;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

/**
 * @return array{0: Organization, 1: User, 2: Customer, 3: Service}
 */
function makeOrgOwnerCustomerServiceForJourneyStep(): array
{
    $organization = Organization::factory()->create();
    $owner = User::factory()->create();

    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $owner->id,
        'role' => OrganizationRole::Owner,
        'status' => 'active',
    ]);

    $customer = Customer::factory()->create(['organization_id' => $organization->id]);
    $service = Service::factory()->create(['organization_id' => $organization->id]);

    app(TenantContext::class)->setOrganization($organization->id);
    $organization->paymentMethods()->create([
        'type' => 'mobile_money',
        'account_number' => '+229 90 00 00 00',
        'is_active' => true,
    ]);
    app(TenantContext::class)->markUnresolved();

    return [$organization, $owner, $customer, $service];
}

/**
 * Flux de paiement complet (2026-12-27) : `JobJourneyStep` est testé unitairement dans
 * `JobJourneyStepTest.php` — ici on vérifie seulement qu'il est réellement câblé (champ
 * `journey_step` présent et correct) sur les 3 surfaces demandées, sans dupliquer la matrice de
 * cas déjà couverte ailleurs.
 */
it('exposes the same journey_step label to the owner request list and the client portal for a pay-before offer awaiting payment', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForJourneyStep();

    app(TenantContext::class)->setOrganization($organization->id);
    $request = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Deep clean',
        'status' => AppointmentRequestStatus::Pending,
        'payment_timing' => PaymentTiming::BeforeWork,
    ]);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $this->actingAs($owner)
        ->get(route('appointment-requests.index'))
        ->assertInertia(fn ($page) => $page
            ->where('requests.0.id', $request->id)
            ->where('requests.0.journey_step', 'Awaiting payment')
        );

    $this->actingAs($customer, 'customer')
        ->get(route('client.appointments.index'))
        ->assertInertia(fn ($page) => $page
            ->where('requests.0.id', $request->id)
            ->where('requests.0.journey_step', 'Awaiting payment')
        );
});

it('exposes journey_step on the shared appointments list for a request-originated job, and null for a job created directly', function () {
    Notification::fake();
    [$organization, $owner, $customer, $service] = makeOrgOwnerCustomerServiceForJourneyStep();

    app(TenantContext::class)->setOrganization($organization->id);
    $request = AppointmentRequest::create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'title' => 'Deep clean',
        'status' => AppointmentRequestStatus::Pending,
        'payment_timing' => PaymentTiming::AfterValidation,
    ]);
    $member = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)->post(route('appointment-requests.offer-price', $request), [
        'final_price' => 60,
        'offered_start_at' => now()->addDays(2)->format('Y-m-d\TH:i'),
        'offered_member_id' => $member->id,
    ])->assertRedirect();

    $this->actingAs($customer, 'customer')
        ->post(route('client.appointment-requests.accept-offer', $request))
        ->assertRedirect();

    $requestOriginatedAppointmentId = $request->refresh()->appointment_id;
    expect($requestOriginatedAppointmentId)->not->toBeNull();

    app(TenantContext::class)->setOrganization($organization->id);
    $directAppointment = Appointment::factory()->create([
        'organization_id' => $organization->id,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
        'status' => AppointmentStatus::Scheduled,
    ]);
    app(TenantContext::class)->markUnresolved();

    $this->actingAs($owner)
        ->get(route('appointments.index'))
        ->assertInertia(fn ($page) => $page
            ->where(
                'appointments.data',
                fn ($appointments) => collect($appointments)
                    ->firstWhere('id', $requestOriginatedAppointmentId)['journey_step'] === 'Work in progress'
                    && collect($appointments)
                        ->firstWhere('id', $directAppointment->id)['journey_step'] === null,
            )
        );
});
