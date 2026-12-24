import { Head } from '@inertiajs/react';
import Heading from '@/components/heading';
import { edit as editAppearance } from '@/routes/appearance';

// Mode sombre désactivé partout (demande explicite du porteur du projet, 2026-12-24) : le
// sélecteur Light/Dark/System a été retiré plutôt que laissé en place non fonctionnel (le mode
// sombre ne s'applique plus jamais, voir use-appearance.tsx) — un bouton "Dark" qui ne change
// jamais rien visuellement serait plus trompeur qu'une page simplement informative.
export default function Appearance() {
    return (
        <>
            <Head title="Appearance" />

            <h1 className="sr-only">Appearance settings</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Appearance"
                    description="ServiceFlow currently uses a single, light interface theme."
                />
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Appearance',
            href: editAppearance(),
        },
    ],
};
