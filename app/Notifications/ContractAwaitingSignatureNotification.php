<?php

namespace App\Notifications;

use App\Models\Contract;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT quand un nouveau contrat est créé (toujours `active` dès la création, voir
 * la valeur par défaut de `contracts.status`) et donc en attente de son acceptation
 * (`contracts.signed_at` nul — simple horodatage d'acceptation, jamais une signature
 * électronique légale, voir `ClientContractController::sign()`). `mail` seulement si le client a
 * un e-mail renseigné, `via()` l'exclut lui-même dans ce cas.
 */
class ContractAwaitingSignatureNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Contract $contract) {}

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

    public function toWebPush(object $notifiable, self $notification): WebPushMessage
    {
        return (new WebPushMessage)
            ->title('Contract awaiting your acceptance')
            ->body("\"{$this->contract->title}\" is ready for you to review and accept.")
            ->data(['url' => route('client.contracts.index')]);
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('A contract is awaiting your acceptance')
            ->greeting('Hello,')
            ->line("Your contract \"{$this->contract->title}\" is ready for you to review and accept.")
            ->action('View the contract', route('client.contracts.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Contract awaiting your acceptance',
            'body' => "\"{$this->contract->title}\" is ready for you to review and accept.",
            'url' => route('client.contracts.index'),
        ];
    }
}
