<?php

namespace App\Http\Controllers\Client;

use App\Actions\Conversations\SendConversationMessage;
use App\Http\Controllers\Controller;
use App\Models\AppointmentAssignment;
use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\Customer;
use App\Models\OrganizationMember;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Messagerie directe (2026-12-26), côté client — le client choisit librement une personne
 * (l'owner/manager de son organisation, toujours ; un employé seulement s'il a déjà eu une
 * mission avec lui, jamais tout le personnel) et discute avec elle. Voir `ConversationController`
 * (côté staff) pour le pendant symétrique, et la note de migration `create_conversations_tables`
 * pour ce qui distingue ce fil des messages déjà existants liés à une mission précise.
 */
class ClientConversationController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');

        $members = OrganizationMember::query()
            ->where('organization_id', $customer->organization_id)
            ->where('status', 'active')
            ->whereIn('id', $this->eligibleMemberIds($customer))
            ->with('user:id,name')
            ->get();

        $conversations = Conversation::query()
            ->where('customer_id', $customer->id)
            ->whereIn('organization_member_id', $members->pluck('id'))
            ->with(['messages' => fn ($query) => $query->latest('created_at')->limit(1)])
            ->get()
            ->keyBy('organization_member_id');

        $contacts = $members
            ->map(function (OrganizationMember $member) use ($conversations) {
                $conversation = $conversations->get($member->id);
                $lastMessage = $conversation?->messages->first();

                return [
                    'organization_member_id' => $member->id,
                    'name' => $member->user->name,
                    'role' => $member->role->value,
                    'last_message' => $lastMessage === null ? null : [
                        'sender_type' => $lastMessage->sender_type,
                        'body' => $lastMessage->body,
                        'created_at' => $lastMessage->created_at,
                    ],
                    'unread_count' => $conversation?->unreadCountForCustomer() ?? 0,
                ];
            })
            ->sortByDesc(fn (array $contact) => $contact['last_message']['created_at'] ?? null)
            ->values();

        return Inertia::render('client/conversations/index', [
            'contacts' => $contacts,
        ]);
    }

    public function show(Request $request, int $organizationMember): Response
    {
        $customer = $request->user('customer');
        $member = $this->authorizedMember($customer, $organizationMember);

        $conversation = Conversation::query()
            ->where('customer_id', $customer->id)
            ->where('organization_member_id', $member->id)
            ->first();

        $messages = collect();

        if ($conversation !== null) {
            $conversation->forceFill(['customer_last_read_at' => now()])->save();
            $messages = $conversation->messages()->orderBy('created_at')->get();
        }

        return Inertia::render('client/conversations/show', [
            'contact' => [
                'organization_member_id' => $member->id,
                'name' => $member->user->name,
                'role' => $member->role->value,
            ],
            'messages' => $messages->map(fn (ConversationMessage $message) => [
                'id' => $message->id,
                'sender_type' => $message->sender_type,
                'sender_name' => $message->sender_name,
                'body' => $message->body,
                'created_at' => $message->created_at,
            ]),
        ]);
    }

    public function store(Request $request, int $organizationMember, SendConversationMessage $action): RedirectResponse
    {
        $customer = $request->user('customer');
        $member = $this->authorizedMember($customer, $organizationMember);

        $validated = $request->validate([
            'body' => ['required', 'string', 'max:2000'],
        ]);

        $action->handle($customer, $member, 'customer', $customer->name, $validated['body']);

        return back();
    }

    /**
     * Même restriction que `ConversationPolicy::createFor()` côté staff, pour la même paire —
     * jamais dupliquée différemment ici : owner/manager toujours, employé seulement avec mission
     * commune.
     */
    private function authorizedMember(Customer $customer, int $organizationMemberId): OrganizationMember
    {
        $member = OrganizationMember::query()
            ->where('organization_id', $customer->organization_id)
            ->where('status', 'active')
            ->with('user:id,name')
            ->findOrFail($organizationMemberId);

        abort_unless($this->eligibleMemberIds($customer)->contains($member->id), 403);

        return $member;
    }

    /**
     * @return Collection<int, int>
     */
    private function eligibleMemberIds(Customer $customer)
    {
        $ownerManagerIds = OrganizationMember::query()
            ->where('organization_id', $customer->organization_id)
            ->where('status', 'active')
            ->whereIn('role', ['owner', 'manager'])
            ->pluck('id');

        $employeeIds = OrganizationMember::query()
            ->where('organization_id', $customer->organization_id)
            ->where('status', 'active')
            ->where('role', 'employee')
            ->whereIn('id', AppointmentAssignment::query()
                ->whereHas('appointment', fn ($query) => $query->where('customer_id', $customer->id))
                ->pluck('organization_member_id')
                ->unique())
            ->pluck('id');

        return $ownerManagerIds->merge($employeeIds)->unique();
    }
}
