import { Link, usePage } from '@inertiajs/react';
import type { PropsWithChildren } from 'react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { useCurrentUrl } from '@/hooks/use-current-url';
import { useAppLanguage } from '@/lib/app-i18n';
import { cn, toUrl } from '@/lib/utils';
import { edit as editAppearance } from '@/routes/appearance';
import { edit } from '@/routes/profile';
import { edit as editSecurity } from '@/routes/security';
import { edit as editMailTest } from '@/routes/settings/mail-test';
import type { NavItem } from '@/types';

export default function SettingsLayout({ children }: PropsWithChildren) {
    const { isCurrentOrParentUrl } = useCurrentUrl();
    const { organization } = usePage().props;
    const { strings } = useAppLanguage();
    const t = strings.settingsLayout;

    const baseSidebarNavItems: NavItem[] = [
        {
            title: strings.breadcrumbLabels.Profile,
            href: edit(),
            icon: null,
        },
        {
            title: strings.breadcrumbLabels.Security,
            href: editSecurity(),
            icon: null,
        },
        {
            title: strings.breadcrumbLabels.Appearance,
            href: editAppearance(),
            icon: null,
        },
    ];

    // Même restriction que `MailTestController` (`Gate::allows('manage-organization')`, owner
    // uniquement) — jamais affiché à un rôle qui recevrait un 403 en le suivant.
    const sidebarNavItems: NavItem[] =
        organization?.role === 'owner'
            ? [
                  ...baseSidebarNavItems,
                  {
                      title: strings.breadcrumbLabels['Email test'],
                      href: editMailTest(),
                      icon: null,
                  },
              ]
            : baseSidebarNavItems;

    return (
        <div>
            <Heading title={t.heading} description={t.description} />

            <div className="flex flex-col lg:flex-row lg:space-x-12">
                <aside className="w-full max-w-xl lg:w-48">
                    <nav
                        className="flex flex-col space-y-1 space-x-0"
                        aria-label={t.heading}
                    >
                        {sidebarNavItems.map((item, index) => (
                            <Button
                                key={`${toUrl(item.href)}-${index}`}
                                size="sm"
                                variant="ghost"
                                asChild
                                className={cn('w-full justify-start', {
                                    'bg-muted': isCurrentOrParentUrl(item.href),
                                })}
                            >
                                <Link href={item.href}>
                                    {item.icon && (
                                        <item.icon className="h-4 w-4" />
                                    )}
                                    {item.title}
                                </Link>
                            </Button>
                        ))}
                    </nav>
                </aside>

                <Separator className="my-6 lg:hidden" />

                <div className="flex-1 md:max-w-2xl">
                    <section className="max-w-xl space-y-12">
                        {children}
                    </section>
                </div>
            </div>
        </div>
    );
}
