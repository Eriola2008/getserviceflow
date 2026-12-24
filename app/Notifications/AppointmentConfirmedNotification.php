<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Envoyée au CLIENT (jamais à un membre de l'organisation — voir les 5 autres `Notification` du
 * dossier, toutes destinées aux owners) dès qu'une intervention passe au statut `confirmed`
 * (`ConfirmAppointment::handle()`, après le commit de la transaction). Uniquement si le client a
 * un e-mail renseigné (`customers.email` est nullable, 04_SECURITY_AND_PERMISSIONS.md n'exige
 * aucune coordonnée) — l'appelant doit vérifier `$customer->email !== null` avant d'instancier
 * cette notification, jamais un envoi silencieusement sauté ici une fois déjà instanciée.
 */
class AppointmentConfirmedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Appointment $appointment) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $organization = $this->appointment->organization;
        $timezone = $organization?->timezone ?? 'UTC';
        $when = $this->appointment->scheduled_start_at->copy()->setTimezone($timezone)->locale('fr')->isoFormat('dddd D MMMM YYYY [à] HH:mm');

        $message = (new MailMessage)
            ->subject('Votre rendez-vous est confirmé')
            ->greeting('Bonjour,')
            ->line("Votre rendez-vous « {$this->appointment->title} » avec {$organization?->name} est confirmé pour le {$when}.");

        if ($this->appointment->service !== null) {
            $message->line("Service : {$this->appointment->service->name}");
        }

        if ($this->appointment->customer?->address) {
            $message->line("Adresse : {$this->appointment->customer->address}");
        }

        return $message->line('Si vous devez reprogrammer ou si vous avez des questions, contactez-nous directement.');
    }
}
