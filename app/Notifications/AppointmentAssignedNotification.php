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
        $when = $this->appointment->scheduled_start_at->copy()->setTimezone($timezone)->isoFormat('dddd, MMMM D, YYYY [at] h:mm A');

        $message = (new MailMessage)
            ->subject('New job assigned to you')
            ->greeting('Hello,')
            ->line("You've been assigned to the job \"{$this->appointment->title}\", scheduled for {$when}.");

        if ($this->appointment->customer !== null) {
            $message->line("Client: {$this->appointment->customer->name}");
        }

        return $message->action('View the job', route('appointments.edit', $this->appointment));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'New job assigned',
            'body' => "You've been assigned to \"{$this->appointment->title}\".",
            'url' => route('appointments.edit', $this->appointment),
        ];
    }
}
