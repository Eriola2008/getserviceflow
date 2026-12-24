<?php

namespace App\Notifications;

use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Invitation client par e-mail (demande du porteur du projet) : destinataire un client final de
 * l'organisation, jamais un utilisateur de l'interface ServiceFlow elle-même. Rédigée en anglais
 * comme le reste de l'app (décision du porteur de projet, 2026-12-24 : plus d'exception
 * bilingue). Le jeton en clair ne transite que dans ce message, jamais stocké ni journalisé
 * ailleurs (même convention que `OrganizationInvitationNotification`).
 */
class CustomerInvitationNotification extends Notification
{
    use Queueable;

    public function __construct(
        private readonly Customer $customer,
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
        $url = route('client.invitations.show', ['token' => $this->plainToken]);

        return (new MailMessage)
            ->subject('Access your ServiceFlow client portal')
            ->greeting("Hello {$this->customer->name},")
            ->line("{$this->customer->organization->name} is inviting you to access your ServiceFlow client portal.")
            ->line('From there, you can track your jobs, contracts and invoices.')
            ->action('Set my password', $url)
            ->line("This link expires in {$this->expirationHours()} hours. If you weren't expecting this email, you can safely ignore it.");
    }

    private function expirationHours(): int
    {
        return (int) config('customer.invitation_ttl_hours');
    }
}
