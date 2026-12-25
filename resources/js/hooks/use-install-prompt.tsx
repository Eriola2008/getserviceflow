import { useEffect, useState } from 'react';

type BeforeInstallPromptEvent = Event & {
    prompt: () => Promise<void>;
    userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
};

/**
 * PWA installable (mission, 2026-12-24) : Chrome/Edge/Android fire `beforeinstallprompt` and let
 * the page trigger the native install UI programmatically via `.prompt()` — captured once here
 * and reused by any component that wants an "Install app" button. iOS Safari never fires this
 * event at all (no programmatic install API exists there): `isIosSafari` lets a component show
 * manual "Share > Add to Home Screen" instructions instead, rather than silently doing nothing.
 */
export function useInstallPrompt() {
    const [deferredPrompt, setDeferredPrompt] =
        useState<BeforeInstallPromptEvent | null>(null);
    const [isInstalled, setIsInstalled] = useState(false);

    useEffect(() => {
        const standaloneMql = window.matchMedia('(display-mode: standalone)');
        const updateInstalled = () => setIsInstalled(standaloneMql.matches);
        updateInstalled();
        standaloneMql.addEventListener('change', updateInstalled);

        const handleBeforeInstallPrompt = (event: Event) => {
            event.preventDefault();
            setDeferredPrompt(event as BeforeInstallPromptEvent);
        };

        const handleAppInstalled = () => {
            setDeferredPrompt(null);
            setIsInstalled(true);
        };

        window.addEventListener(
            'beforeinstallprompt',
            handleBeforeInstallPrompt,
        );
        window.addEventListener('appinstalled', handleAppInstalled);

        return () => {
            standaloneMql.removeEventListener('change', updateInstalled);
            window.removeEventListener(
                'beforeinstallprompt',
                handleBeforeInstallPrompt,
            );
            window.removeEventListener('appinstalled', handleAppInstalled);
        };
    }, []);

    const isIosSafari =
        typeof navigator !== 'undefined' &&
        /iphone|ipad|ipod/i.test(navigator.userAgent) &&
        /safari/i.test(navigator.userAgent) &&
        !/crios|fxios|edgios/i.test(navigator.userAgent);

    async function promptInstall(): Promise<void> {
        if (!deferredPrompt) {
            return;
        }

        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
        setDeferredPrompt(null);
    }

    return {
        /** True once the native browser install prompt is available (Chrome/Edge/Android). */
        canPromptInstall: deferredPrompt !== null,
        /** True on iOS Safari, which never fires beforeinstallprompt — show manual instructions instead. */
        isIosSafari,
        isInstalled,
        promptInstall,
    };
}
