<?php

namespace App\Http\Controllers;

use App\Actions\Conversations\SendConversationMessage;
use App\Enums\OrganizationRole;
use App\Models\Appointment;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\Customer;
use App\Models\OrganizationMember;
use App\Models\User;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Gate;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Messagerie directe (2026-12-26), côté staff — voir la note de migration
 * `create_conversations_tables` pour ce qui la distingue des deux systèmes de messages déjà
 * existants (jamais fusionnée avec eux). Chaque membre de l'organisation (owner/manager/employé)
 * a son propre fil avec chaque client, jamais un inbox partagé.
 */
class ConversationController extends Controller
{
    public function index(Request $request): Response
    {
        Gate::authorize('viewAny', Conversation::class);

        $user = $request->user();
        $organizationId = $user->activeOrganization()->id;
        $memberId = $this->memberId($user, $organizationId);
        $isOwnerOrManager = in_array($user->roleInActiveOrganization(), [OrganizationRole::Owner, OrganizationRole::Manager], true);

        $customersQuery = Customer::query()->active();

        // Un employé ne voit que les clients dont il a déjà eu une mission — jamais tout le
        // portefeuille (même restriction que `ConversationPolicy::createFor()`).
        if (! $isOwnerOrManager) {
            $customerIds = Appointment::query()
                ->whereHas('assignments', fn ($query) => $query->where('organization_member_id', $memberId))
                ->pluck('customer_id')
                ->unique();

            $customersQuery->whereIn('id', $customerIds);
        }

        $customers = $customersQuery->orderBy('name')->get(['id', 'name']);

        $conversations = Conversation::query()
            ->where('organization_member_id', $memberId)
            ->whereIn('customer_id', $customers->pluck('id'))
            ->with(['messages' => fn ($query) => $query->latest('created_at')->limit(1)])
            ->get()
            ->keyBy('customer_id');

        $contacts = $customers
            ->map(function (Customer $customer) use ($conversations) {
                $conversation = $conversations->get($customer->id);
                $lastMessage = $conversation?->messages->first();

                return [
                    'customer_id' => $customer->id,
                    'name' => $customer->name,
                    'last_message' => $lastMessage === null ? null : [
                        'sender_type' => $lastMessage->sender_type,
                        'body' => $lastMessage->body,
                        'created_at' => $lastMessage->created_at,
                    ],
                    'unread_count' => $conversation?->unreadCountForStaff() ?? 0,
                ];
            })
            ->sortByDesc(fn (array $contact) => $contact['last_message']['created_at'] ?? null)
            ->values();

        return Inertia::render('conversations/index', [
            'contacts' => $contacts,
        ]);
    }

    public function show(Request $request, int $customer): Response
    {
        $customerModel = Customer::findOrFail($customer);

        Gate::authorize('createFor', [Conversation::class, $customerModel]);

        $user = $request->user();
        $memberId = $this->memberId($user, $user->activeOrganization()->id);

        $conversation = Conversation::query()
            ->where('customer_id', $customerModel->id)
            ->where('organization_member_id', $memberId)
            ->first();

        $messages = collect();

        if ($conversation !== null) {
            $conversation->forceFill(['staff_last_read_at' => now()])->save();
            $messages = $conversation->messages()->orderBy('created_at')->get();
        }

        return Inertia::render('conversations/show', [
            'contact' => ['customer_id' => $customerModel->id, 'name' => $customerModel->name],
            'messages' => $messages->map(fn (ConversationMessage $message) => [
                'id' => $message->id,
                'sender_type' => $message->sender_type,
                'sender_name' => $message->sender_name,
                'body' => $message->body,
                'created_at' => $message->created_at,
            ]),
        ]);
    }

    public function store(Request $request, int $customer, SendConversationMessage $action): RedirectResponse
    {
        $customerModel = Customer::findOrFail($customer);

        Gate::authorize('createFor', [Conversation::class, $customerModel]);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $user = $request->user();
        $member = OrganizationMember::findOrFail($this->memberId($user, $user->activeOrganization()->id));

        $action->handle($customerModel, $member, 'staff', $user->name, $validated['body']);

        return back();
    }

    private function memberId(User $user, int $organizationId): ?int
    {
        return OrganizationMember::query()
            ->where('organization_id', $organizationId)
            ->where('user_id', $user->id)
            ->where('status', 'active')
            ->value('id');
    }
}
