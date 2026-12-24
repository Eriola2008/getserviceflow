<?php

namespace App\Notifications;

use App\Models\Customer;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Invitation client par e-mail (demande du porteur du projet, 2026-12-24) : seule notification
 * du projet rédigée en français — son destinataire est un client final de l'organisation, pas
 * un utilisateur de l'interface ServiceFlow elle-même (le reste de l'app reste en anglais). Le
 * jeton en clair ne transite que dans ce message, jamais stocké ni journalisé ailleurs (même
 * convention que `OrganizationInvitationNotification`).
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
            ->subject('Accédez à votre espace client ServiceFlow')
            ->greeting("Bonjour {$this->customer->name},")
            ->line("{$this->customer->organization->name} vous invite à accéder à votre espace client ServiceFlow.")
            ->line('Depuis cet espace, vous pourrez suivre vos rendez-vous, vos contrats et vos factures.')
            ->action('Définir mon mot de passe', $url)
            ->line("Ce lien expire dans {$this->expirationHours()} heures. Si vous n'attendiez pas cet e-mail, vous pouvez l'ignorer en toute sécurité.");
    }

    private function expirationHours(): int
    {
        return (int) config('customer.invitation_ttl_hours');
    }
}
