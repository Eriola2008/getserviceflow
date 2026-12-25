import { Download, Share, SquarePlus } from 'lucide-react';
import { useState } from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { useInstallPrompt } from '@/hooks/use-install-prompt';

/**
 * PWA installable (mission, 2026-12-24) : masqué dès que l'app tourne déjà en mode standalone
 * (déjà installée) ou si ni le prompt natif ni les instructions iOS manuelles ne s'appliquent
 * (navigateur desktop qui ne supporte ni l'un ni l'autre, ex. Firefox) — jamais un bouton qui ne
 * ferait rien au clic.
 */
export function InstallAppButton() {
    const { canPromptInstall, isIosSafari, isInstalled, promptInstall } =
        useInstallPrompt();
    const [showIosInstructions, setShowIosInstructions] = useState(false);

    if (isInstalled || (!canPromptInstall && !isIosSafari)) {
        return null;
    }

    return (
        <>
            <SidebarMenuItem>
                <SidebarMenuButton
                    onClick={() =>
                        canPromptInstall
                            ? promptInstall()
                            : setShowIosInstructions(true)
                    }
                    data-test="install-app-button"
                >
                    <Download />
                    <span>Install app</span>
                </SidebarMenuButton>
            </SidebarMenuItem>

            <Dialog
                open={showIosInstructions}
                onOpenChange={setShowIosInstructions}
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
