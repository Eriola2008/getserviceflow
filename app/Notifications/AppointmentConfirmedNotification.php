<?php

namespace App\Notifications;

use App\Models\Appointment;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;
use NotificationChannels\WebPush\WebPushChannel;
use NotificationChannels\WebPush\WebPushMessage;

/**
 * Envoyée au CLIENT (jamais à un membre de l'organisation — voir les 5 autres `Notification` du
 * dossier, toutes destinées aux owners) dès qu'une intervention passe au statut `confirmed`
 * (`ConfirmAppointment::handle()`, après le commit de la transaction). Le mail est envoyé
 * uniquement si le client a un e-mail renseigné (`customers.email` est nullable,
 * 04_SECURITY_AND_PERMISSIONS.md n'exige aucune coordonnée) — l'appelant doit vérifier
 * `$customer->email !== null` avant d'instancier cette notification pour ce canal, jamais un
 * envoi silencieusement sauté ici une fois déjà instanciée. `database`/`webpush` restent utiles
 * même sans e-mail (cloche in-app + push).
 */
class AppointmentConfirmedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly Appointment $appointment) {}

    /**
     * `mail` only when the customer has an e-mail on file (`customers.email` is nullable) — the
     * caller now notifies the real `Customer` model unconditionally so `database`/`webpush` are
     * never skipped just because there's no e-mail to send to.
     *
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
            ->title('Job confirmed')
            ->body("Your job \"{$this->appointment->title}\" is confirmed.")
            ->data(['url' => route('client.appointments.show', $this->appointment)]);
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job confirmed',
            'body' => "Your job \"{$this->appointment->title}\" is confirmed.",
            'url' => route('client.appointments.show', $this->appointment),
        ];
    }

    public function toMail(object $notifiable): MailMessage
    {
        $organization = $this->appointment->organization;
        $timezone = $organization?->timezone ?? 'UTC';
        $when = $this->appointment->scheduled_start_at->copy()->setTimezone($timezone)->isoFormat('dddd, MMMM D, YYYY [at] h:mm A');

        $message = (new MailMessage)
            ->subject('Your job is confirmed')
            ->greeting('Hello,')
            ->line("Your job \"{$this->appointment->title}\" with {$organization?->name} is confirmed for {$when}.");

        if ($this->appointment->service !== null) {
            $message->line("Service: {$this->appointment->service->name}");
        }

        if ($this->appointment->customer?->address) {
            $message->line("Address: {$this->appointment->customer->address}");
        }

        return $message->line('If you need to reschedule or have any questions, please contact us directly.');
    }
}
