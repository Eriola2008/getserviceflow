<?php

namespace App\Notifications;

use App\Models\AppointmentRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Notifications\Messages\MailMessage;
use Illuminate\Notifications\Notification;

class JobRequestApprovedNotification extends Notification
{
    use Queueable;

    public function __construct(private readonly AppointmentRequest $request) {}

    /**
     * @return array<int, string>
     */
    public function via(object $notifiable): array
    {
        return ['mail', 'database'];
    }

    public function toMail(object $notifiable): MailMessage
    {
        return (new MailMessage)
            ->subject('Your job request was approved')
            ->greeting('Hello,')
            ->line("Your request for \"{$this->request->service?->name}\" has been approved and is now on the schedule.")
            ->action('View my jobs', route('client.appointments.index'));
    }

    /**
     * @return array<string, mixed>
     */
    public function toArray(object $notifiable): array
    {
        return [
            'title' => 'Job request approved',
            'body' => "Your request for \"{$this->request->service?->name}\" was approved.",
            'url' => route('client.appointments.index'),
        ];
    }
}
