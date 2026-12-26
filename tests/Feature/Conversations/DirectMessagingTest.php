<?php

use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\Customer;
use App\Models\OrganizationMember;
use App\Models\Service;
use App\Models\User;
use App\Notifications\ConversationMessageReceivedNotification;
use App\Support\TenantContext;
use Illuminate\Support\Facades\Notification;

/**
 * Messagerie directe type Messenger (2026-12-26) — distincte des deux systèmes de messages déjà
 * existants (`AppointmentMessage`/`AppointmentInternalMessage`, tous deux liés à une mission
 * précise) : ici le client choisit librement une personne (l'owner/manager de son organisation,
 * toujours ; un employé seulement s'il a déjà eu une mission avec lui) et discute avec elle.
 * Réutilise `makeOwnerWithCustomerAndServiceForAppointments()` (AppointmentControllerTest.php,
 * fonction Pest globale).
 */
afterEach(function () {
    app(TenantContext::class)->markUnresolved();
});

function assignEmployeeToCustomer(int $organizationId, Customer $customer, Service $service, User $employeeUser): OrganizationMember
{
    app(TenantContext::class)->setOrganization($organizationId);

    $member = OrganizationMember::factory()->create([
        'organization_id' => $organizationId,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $appointment = Appointment::factory()->create([
        'organization_id' => $organizationId,
        'customer_id' => $customer->id,
        'service_id' => $service->id,
    ]);

    $appointment->assignments()->create([
        'organization_id' => $organizationId,
        'organization_member_id' => $member->id,
        'assigned_at' => now(),
    ]);

    app(TenantContext::class)->markUnresolved();

    return $member;
}

it('lets an owner start and continue a conversation with any customer in their organization', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForAppointments();

    $this->actingAs($owner)
        ->post(route('conversations.messages.store', $customer->id), ['body' => 'Hello there'])
        ->assertRedirect();

    $conversation = Conversation::where('customer_id', $customer->id)->sole();
    $message = ConversationMessage::where('conversation_id', $conversation->id)->sole();

    expect($message->sender_type)->toBe('staff')
        ->and($message->sender_name)->toBe($owner->name)
        ->and($message->body)->toBe('Hello there');

    Notification::assertSentTo($customer, ConversationMessageReceivedNotification::class);

    $this->actingAs($owner)
        ->get(route('conversations.show', $customer->id))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('conversations/show')
            ->where('messages.0.body', 'Hello there'));
});

it('never lets an employee message a customer they have no shared appointment with', function () {
    [$organization, , $customer] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($employeeUser)
        ->post(route('conversations.messages.store', $customer->id), ['body' => 'Hi'])
        ->assertForbidden();

    expect(Conversation::count())->toBe(0);
});

it('lets an employee message a customer once they share an assigned appointment', function () {
    Notification::fake();
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    assignEmployeeToCustomer($organization->id, $customer, $service, $employeeUser);

    $this->actingAs($employeeUser)
        ->post(route('conversations.messages.store', $customer->id), ['body' => 'On my way'])
        ->assertRedirect();

    $message = ConversationMessage::sole();
    expect($message->sender_name)->toBe($employeeUser->name);

    Notification::assertSentTo($customer, ConversationMessageReceivedNotification::class);
});

it('lets a customer message the owner/manager of their organization even with no shared history', function () {
    Notification::fake();
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForAppointments();
    $ownerMember = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($customer, 'customer')
        ->post(route('client.conversations.messages.store', $ownerMember->id), ['body' => 'When can you come?'])
        ->assertRedirect();

    $message = ConversationMessage::sole();
    expect($message->sender_type)->toBe('customer')
        ->and($message->sender_name)->toBe($customer->name);

    Notification::assertSentTo($owner, ConversationMessageReceivedNotification::class);
});

it('never lets a customer message an employee they have no shared appointment with', function () {
    [$organization, , $customer] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now()]);
    $member = OrganizationMember::factory()->create([
        'organization_id' => $organization->id,
        'user_id' => $employeeUser->id,
        'role' => OrganizationRole::Employee,
    ]);

    $this->actingAs($customer, 'customer')
        ->post(route('client.conversations.messages.store', $member->id), ['body' => 'Hi'])
        ->assertForbidden();

    expect(Conversation::count())->toBe(0);
});

it('lets a customer message an employee once they share an assigned appointment, and lists them as a contact', function () {
    [$organization, , $customer, $service] = makeOwnerWithCustomerAndServiceForAppointments();
    $employeeUser = User::factory()->create(['email_verified_at' => now(), 'name' => 'Employee Jane']);
    $member = assignEmployeeToCustomer($organization->id, $customer, $service, $employeeUser);

    $this->actingAs($customer, 'customer')
        ->post(route('client.conversations.messages.store', $member->id), ['body' => 'Thanks for the help'])
        ->assertRedirect();

    expect(ConversationMessage::sole()->body)->toBe('Thanks for the help');

    $this->actingAs($customer, 'customer')
        ->get(route('client.conversations.index'))
        ->assertOk()
        ->assertInertia(fn ($page) => $page
            ->component('client/conversations/index')
            ->where('contacts.0.name', 'Employee Jane'));
});

it('never lets a staff member from another organization read or post to a conversation that is not theirs', function () {
    [, , $customerA] = makeOwnerWithCustomerAndServiceForAppointments();
    [, $ownerB] = makeOwnerWithCustomerAndServiceForAppointments();

    // 404, pas 403 : `Customer` est scopé par organisation (`BelongsToOrganization`), un client
    // d'une autre organisation n'existe tout simplement pas pour `$ownerB` — jamais une fuite
    // d'existence via un 403, même principe d'isolation que partout ailleurs dans l'app.
    $this->actingAs($ownerB)
        ->get(route('conversations.show', $customerA->id))
        ->assertNotFound();

    $this->actingAs($ownerB)
        ->post(route('conversations.messages.store', $customerA->id), ['body' => 'Sneaky'])
        ->assertNotFound();

    expect(Conversation::count())->toBe(0);
});

it('marks a conversation as read when the recipient opens the thread, clearing their unread count', function () {
    [$organization, $owner, $customer] = makeOwnerWithCustomerAndServiceForAppointments();
    $ownerMember = OrganizationMember::where('organization_id', $organization->id)->where('user_id', $owner->id)->sole();

    $this->actingAs($customer, 'customer')
        ->post(route('client.conversations.messages.store', $ownerMember->id), ['body' => 'Are you there?']);

    $this->actingAs($owner)
        ->get(route('conversations.index'))
        ->assertInertia(fn ($page) => $page->where('contacts.0.unread_count', 1));

    $this->actingAs($owner)->get(route('conversations.show', $customer->id));

    $this->actingAs($owner)
        ->get(route('conversations.index'))
        ->assertInertia(fn ($page) => $page->where('contacts.0.unread_count', 0));
});
