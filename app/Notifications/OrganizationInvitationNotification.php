<?php

namespace App\Notifications;

use App\Models\Organization;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Exception explicite au canal interne V1 (04_SECURITY_AND_PERMISSIONS.md §9,
 * 14_NOTIFICATION_AND_COMMUNICATION.md) : seule notification envoyée par e-mail réel en V1.
 * Le token en clair ne transite que dans cette notification, jamais stocké ni journalisé ailleurs.
 */
class OrganizationInvitationNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Organization $organization,
        private readonly string $role,
        private readonly string $plainToken,
    ) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $url = route('invitations.show', ['token' => $this->plainToken]);

        return (new MailMessage)
            ->subject("Vous avez été invité(e) à rejoindre {$this->organization->name} sur ServiceFlow")
            ->greeting('Bonjour,')
            ->line("Vous avez été invité(e) à rejoindre « {$this->organization->name} » sur ServiceFlow en tant que {$this->role}.")
            ->action("Accepter l'invitation", $url)
            ->line("Ce lien expire dans {$this->expirationDays()} jour(s). Si vous n'attendiez pas cette invitation, vous pouvez ignorer cet e-mail en toute sécurité.");
    }

    private function expirationDays(): int
    {
        return (int) config('organization.invitation_ttl_days');
    }
}
