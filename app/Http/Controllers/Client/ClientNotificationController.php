<?php

namespace App\Http\Controllers\Client;

use App\Http\Controllers\Controller;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Cloche de notifications du portail client — même principe que `NotificationController` (équipe)
 * mais scopée à la garde `customer`, jamais `$request->user()` seul (qui résoudrait la garde `web`).
 */
class ClientNotificationController extends Controller
{
    public function index(Request $request): JsonResponse
    {
        $customer = $request->user('customer');

        $notifications = $customer->notifications()
            ->latest()
            ->limit(15)
            ->get()
            ->map(fn ($notification) => [
                'id' => $notification->id,
                'title' => $notification->data['title'] ?? null,
                'body' => $notification->data['body'] ?? null,
                'url' => $notification->data['url'] ?? null,
                'read_at' => $notification->read_at,
                'created_at' => $notification->created_at,
            ]);

        return response()->json([
            'notifications' => $notifications,
            'unread_count' => $customer->unreadNotifications()->count(),
        ]);
    }

    public function markAsRead(Request $request, string $notification): JsonResponse
    {
        $customer = $request->user('customer');
        $customer->notifications()->whereKey($notification)->first()?->markAsRead();

        return response()->json(['unread_count' => $customer->unreadNotifications()->count()]);
    }

    public function markAllAsRead(Request $request): JsonResponse
    {
        $customer = $request->user('customer');
        $customer->unreadNotifications->markAsRead();

        return response()->json(['unread_count' => 0]);
    }
}
