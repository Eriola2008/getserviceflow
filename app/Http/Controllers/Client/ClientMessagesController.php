<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use App\Models\Appointment;
use Illuminate\Http\Request;
use Inertia\Inertia;
use Inertia\Response;

/**
 * Vue agrégée en lecture seule des conversations du client, une par mission (`AppointmentMessage`
 * n'a pas de fil indépendant de son `appointment_id`) — TOUJOURS `$request->user('customer')
 * ->appointments()`, jamais `Appointment::query()` seul, même raisonnement d'isolation que les
 * autres contrôleurs `Client\*` (le Global Scope organisation ne suffit pas à isoler des AUTRES
 * clients de la même organisation).
 */
class ClientMessagesController extends Controller
{
    public function index(Request $request): Response
    {
        $customer = $request->user('customer');

        $threads = $customer->appointments()
            ->with(['service:id,name', 'messages' => fn ($query) => $query->latest('created_at')->limit(1)])
            ->whereHas('messages')
            ->get(['id', 'title', 'service_id'])
            ->map(function (Appointment $appointment) {
                $lastMessage = $appointment->messages->first();

                return [
                    'appointment_id' => $appointment->id,
                    'title' => $appointment->service?->name ?? $appointment->title,
                    'last_message' => $lastMessage === null ? null : [
                        'author_name' => $lastMessage->author_name,
                        'body' => $lastMessage->body,
                        'created_at' => $lastMessage->created_at,
                    ],
                ];
            })
            // Trié en PHP (jamais un `orderByDesc` SQL fragile sur un agrégat corrélé) : le
            // volume par client reste trivial (une poignée de missions avec messages), inutile de
            // complexifier la requête pour ce tri d'affichage.
            ->sortByDesc(fn (array $thread) => $thread['last_message']['created_at'] ?? null)
            ->values();

        return Inertia::render('client/messages/index', [
            'threads' => $threads,
        ]);
    }
}
