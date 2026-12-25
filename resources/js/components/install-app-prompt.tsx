import { Download, Share, SquarePlus, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { useInstallPrompt } from '@/hooks/use-install-prompt';

const DISMISSED_KEY = 'serviceflow-install-prompt-dismissed';

/**
 * Dismissible "Install the app" banner (PWA mobile, 2026-12-25) — same dismiss-once pattern as
 * `EnableNotificationsPrompt` (own localStorage key, shown once per browser, never nagging after
 * a dismissal). Complements `InstallAppButton` (a permanent sidebar entry, owner/manager/employee
 * only) rather than replacing it: this banner also renders in the client portal, which has no
 * equivalent sidebar menu to hide a button inside.
 */
export function InstallAppPrompt() {
    const { canPromptInstall, isIosSafari, isInstalled, promptInstall } =
        useInstallPrompt();
    const [visible, setVisible] = useState(false);
    const [showIosInstructions, setShowIosInstructions] = useState(false);

    useEffect(() => {
        if (isInstalled || (!canPromptInstall && !isIosSafari)) {
            setVisible(false);

            return;
        }

        if (window.localStorage.getItem(DISMISSED_KEY)) {
            return;
        }

        const timer = setTimeout(() => setVisible(true), 2000);

        return () => clearTimeout(timer);
    }, [isInstalled, canPromptInstall, isIosSafari]);

    function dismiss() {
        window.localStorage.setItem(DISMISSED_KEY, '1');
        setVisible(false);
    }

    async function install() {
        if (canPromptInstall) {
            await promptInstall();
            dismiss();

            return;
        }

        setShowIosInstructions(true);
    }

    if (!visible) {
        return null;
    }

    return (
        <>
            {/* `bottom-44`/`lg:bottom-24` (not `bottom-24`/`lg:bottom-6`, same as
                `EnableNotificationsPrompt`): both banners can legitimately be eligible at once on
                a first visit (not installed yet AND notifications not yet decided) — stacked
                above it rather than overlapping it exactly. */}
            <Card
                data-test="install-app-prompt"
                className="fixed inset-x-4 bottom-44 z-30 mx-auto max-w-sm animate-fade-in-up lg:right-4 lg:bottom-24 lg:left-auto"
            >
                <CardContent className="flex items-start gap-3 p-4">
                    <div className="flex size-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                        <Download className="size-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                        <p className="text-sm font-medium">
                            Install ServiceFlow
                        </p>
                        <p className="mt-0.5 text-sm text-muted-foreground">
                            Add it to your home screen for one-tap access, like
                            a regular app.
                        </p>
                        <div className="mt-3 flex items-center gap-2">
                            <Button size="sm" onClick={install}>
                                Install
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

            <Dialog
                open={showIosInstructions}
                onOpenChange={(open) => {
                    setShowIosInstructions(open);

                    if (!open) {
                        dismiss();
                    }
                }}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Install ServiceFlow</DialogTitle>
                        <DialogDescription asChild>
                            <div className="space-y-3 pt-2 text-sm text-foreground">
                                <p className="flex items-center gap-2">
                                    <Share className="size-4 shrink-0" />
                                    1. Tap the <strong>Share</strong> button in
                                    Safari's toolbar.
                                </p>
                                <p className="flex items-center gap-2">
                                    <SquarePlus className="size-4 shrink-0" />
                                    2. Scroll down and tap{' '}
                                    <strong>Add to Home Screen</strong>.
                                </p>
                            </div>
                        </DialogDescription>
                    </DialogHeader>
                </DialogContent>
            </Dialog>
        </>
    );
}
