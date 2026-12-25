import { usePage } from '@inertiajs/react';
import { Bell, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { isPushSupported, subscribeToPush } from '@/lib/push-notifications';

const DISMISSED_KEY = 'serviceflow-push-prompt-dismissed';

type Props = {
    subscribeUrl: string;
};

/**
 * Shown once per browser (owner/team on the dashboard, customers on the client portal — each
 * passes its own `subscribeUrl` so a subscription is always recorded against the right
 * subscribable, never mixed between the two guards). Never shown again once the visitor has
 * either enabled notifications or explicitly dismissed the prompt — asking on every single page
 * load would just train people to reflexively dismiss it.
 */
export default function EnableNotificationsPrompt({ subscribeUrl }: Props) {
    const { vapidPublicKey } = usePage().props;
    const [visible, setVisible] = useState(false);
    const [enabling, setEnabling] = useState(false);

    useEffect(() => {
        if (!vapidPublicKey || !isPushSupported()) {
            return;
        }

        if (Notification.permission !== 'default') {
            return;
        }

        if (window.localStorage.getItem(DISMISSED_KEY)) {
            return;
        }

        const timer = setTimeout(() => setVisible(true), 1500);

        return () => clearTimeout(timer);
    }, [vapidPublicKey]);

    function dismiss() {
        window.localStorage.setItem(DISMISSED_KEY, '1');
        setVisible(false);
    }

    async function enable() {
        if (!vapidPublicKey) {
            return;
        }

        setEnabling(true);

        try {
            const permission = await Notification.requestPermission();

            if (permission === 'granted') {
                await subscribeToPush(vapidPublicKey, subscribeUrl);
            }
        } finally {
            setEnabling(false);
            window.localStorage.setItem(DISMISSED_KEY, '1');
            setVisible(false);
        }
    }

    if (!visible) {
        return null;
    }

    return (
        <Card
            data-test="enable-notifications-prompt"
            className="fixed inset-x-4 bottom-24 z-30 mx-auto max-w-sm animate-fade-in-up sm:right-4 sm:bottom-6 sm:left-auto"
        >
            <CardContent className="flex items-start gap-3 p-4">
                <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                    <Bell className="size-5" />
                </div>
                <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium">Enable notifications</p>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                        Get notified on your phone the moment something needs
                        your attention.
                    </p>
                    <div className="mt-3 flex items-center gap-2">
                        <Button size="sm" onClick={enable} disabled={enabling}>
                            Enable
                        </Button>
                        <Button size="sm" variant="ghost" onClick={dismiss}>
                            Not now
                        </Button>
                    </div>
                </div>
                <button
                    type="button"
                    onClick={dismiss}
                    aria-label="Dismiss"
                    className="shrink-0 text-muted-foreground hover:text-foreground"
                >
                    <X className="size-4" />
                </button>
            </CardContent>
        </Card>
    );
}
