import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { useAppLanguage } from '@/lib/app-i18n';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    const { strings } = useAppLanguage();
    const t = strings.settingsAppearance;

    return (
        <>
            <Head title={t.title} />

            <h1 className="sr-only">{t.srOnlyTitle}</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t.title}
                    description={t.description}
                />
                <AppearanceTabs />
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
