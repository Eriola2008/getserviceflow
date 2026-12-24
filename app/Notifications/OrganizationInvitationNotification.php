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
            ->subject("You've been invited to {$this->organization->name} on ServiceFlow")
            ->greeting('Hello,')
            ->line("You've been invited to join \"{$this->organization->name}\" on ServiceFlow as a ".ucfirst($this->role).'.')
            ->action('Accept invitation', $url)
            ->line("This link expires in {$this->expirationDays()} day(s). If you weren't expecting this invitation, you can safely ignore this email.");
    }

    private function expirationDays(): int
    {
        return (int) config('organization.invitation_ttl_days');
    }
}
