<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

/**
 * Envoyée au COLLABORATEUR affecté (jamais à l'acteur qui affecte) dès qu'il reçoit une mission
 * (`AssignMemberToAppointment::handle()`, après le commit de la transaction) — mail ET database,
 * contrairement à `AppointmentConfirmedNotification` (destinée au client, sans compte, jamais de
 * canal `database` possible pour lui).
 */
class AppointmentAssignedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Appointment $appointment) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $organization = $this->appointment->organization;
        $timezone = $organization?->timezone ?? 'UTC';
        $when = $this->appointment->scheduled_start_at->copy()->setTimezone($timezone)->locale('fr')->isoFormat('dddd D MMMM YYYY [à] HH:mm');

        $message = (new MailMessage)
            ->subject('Nouvelle mission affectée')
            ->greeting('Bonjour,')
            ->line("Vous avez été affecté(e) à la mission « {$this->appointment->title} », prévue le {$when}.");

        if ($this->appointment->customer !== null) {
            $message->line("Client : {$this->appointment->customer->name}");
        }

        return $message->action('Voir la mission', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Nouvelle mission affectée',
            'body' => "Vous avez été affecté(e) à « {$this->appointment->title} ».",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
