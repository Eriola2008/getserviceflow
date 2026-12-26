<?php

namespace App\Notifications;

use App\Models\ConversationMessage;
use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Une seule classe pour les deux sens (2026-12-26) — jamais deux notifications distinctes pour
 * la même information : le lien généré dépend simplement du type du destinataire (`Customer` vs
 * `User`), chacun ayant sa propre route pour ouvrir ce fil précis.
 */
class ConversationMessageReceivedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly ConversationMessage $message) {}

    /**
     * @return array<int, string|class-string>
     */
    public function via(object $notifiable): array
    {
        $channels = ['database', WebPushChannel::class];

        if ($notifiable->email !== null) {
            $channels[] = 'mail';
        }

        return $channels;
    }

    private function body(): string
    {
        return "{$this->message->sender_name}: {$this->message->body}";
    }

    private function url(object $notifiable): string
    {
        $conversation = $this->message->conversation;

        return $notifiable instanceof Customer
            ? route('client.conversations.show', $conversation->organization_member_id)
            : route('conversations.show', $conversation->customer_id);
    }

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('New message')
            ->body($this->body())
            ->data(['url' => $this->url($notifiable)]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('New message')
            ->greeting('Hello,')
            ->line($this->body())
            ->action('Reply', $this->url($notifiable));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New message',
            'body' => $this->body(),
            'url' => $this->url($notifiable),
        ];
    }
}
