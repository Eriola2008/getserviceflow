<?php

namespace App\Actions\Conversations;

use App\Models\Conversation;
use App\Models\ConversationMessage;
use App\Models\Customer;
use App\Models\OrganizationMember;
use App\Notifications\ConversationMessageReceivedNotification;
use Illuminate\Support\Facades\DB;

/**
 * Partagée par les deux côtés (staff ET client, voir `ConversationController`/
 * `Client\ClientConversationController`) — jamais deux implémentations distinctes pour la même
 * écriture, un seul endroit qui crée la conversation au premier message (`firstOrCreate`, jamais
 * un formulaire "démarrer une conversation" séparé) et notifie l'autre partie.
 */
class SendConversationMessage
{
    public function handle(
        Customer $customer,
        OrganizationMember $organizationMember,
        string $senderType,
        string $senderName,
        string $body,
    ): ConversationMessage {
        $message = DB::transaction(function () use ($customer, $organizationMember, $senderType, $senderName, $body) {
            $conversation = Conversation::firstOrCreate([
                'customer_id' => $customer->id,
                'organization_member_id' => $organizationMember->id,
            ]);

            $message = ConversationMessage::create([
                'conversation_id' => $conversation->id,
                'sender_type' => $senderType,
                'sender_name' => $senderName,
                'body' => $body,
            ]);

            $now = now();

            $conversation->forceFill([
                'last_message_at' => $now,
                // L'expéditeur a, par définition, déjà lu jusqu'à son propre message — jamais
                // l'inverse, pour ne pas marquer un message comme lu par son destinataire avant
                // même qu'il ne l'ait ouvert.
                'customer_last_read_at' => $senderType === 'customer' ? $now : $conversation->customer_last_read_at,
                'staff_last_read_at' => $senderType === 'staff' ? $now : $conversation->staff_last_read_at,
            ])->save();

            return $message;
        });

        if ($senderType === 'customer') {
            $organizationMember->user?->notify(new ConversationMessageReceivedNotification($message));
        } else {
            $customer->notify(new ConversationMessageReceivedNotification($message));
        }

        return $message;
    }
}
