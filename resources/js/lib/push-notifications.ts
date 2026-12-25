import { xsrfHeader } from '@/lib/csrf';

/**
 * Push notifications (web push, 2026-12-24). The service worker itself is already registered
 * globally on every page load (see `resources/views/app.blade.php`) — this module only ever reads
 * `navigator.serviceWorker.ready`, never registers a second one.
 */

export function isPushSupported(): boolean {
    return (
        typeof window !== 'undefined' &&
        'serviceWorker' in navigator &&
        'PushManager' in window &&
        'Notification' in window
    );
}

/**
 * VAPID public keys are base64url, but `PushManager.subscribe()`'s `applicationServerKey` wants
 * a raw `Uint8Array` — this is the standard conversion, byte for byte.
 */
function urlBase64ToUint8Array(base64String: string): Uint8Array<ArrayBuffer> {
    const padding = '='.repeat((4 - (base64String.length % 4)) % 4);
    const base64 = (base64String + padding)
        .replace(/-/g, '+')
        .replace(/_/g, '/');
    const rawData = window.atob(base64);
    const outputArray = new Uint8Array(new ArrayBuffer(rawData.length));

    for (let i = 0; i < rawData.length; i++) {
        outputArray[i] = rawData.charCodeAt(i);
    }

    return outputArray;
}

type SubscriptionJson = {
    endpoint: string;
    keys: { p256dh: string; auth: string };
};

export async function subscribeToPush(
    vapidPublicKey: string,
    subscribeUrl: string,
): Promise<void> {
    const registration = await navigator.serviceWorker.ready;

    let subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
        subscription = await registration.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
        });
    }

    const json = subscription.toJSON() as SubscriptionJson;

    await fetch(subscribeUrl, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...xsrfHeader(),
        },
        credentials: 'same-origin',
        body: JSON.stringify(json),
    });
}

export async function unsubscribeFromPush(
    unsubscribeUrl: string,
): Promise<void> {
    const registration = await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.getSubscription();

    if (!subscription) {
        return;
    }

    const endpoint = subscription.endpoint;
    await subscription.unsubscribe();

    await fetch(unsubscribeUrl, {
        method: 'DELETE',
        headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json',
            ...xsrfHeader(),
        },
        credentials: 'same-origin',
        body: JSON.stringify({ endpoint }),
    });
}
