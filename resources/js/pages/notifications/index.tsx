import { Head, router, usePoll } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { formatJobCardDateTime } from '@/lib/datetime';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { read, readAll } from '@/routes/notifications';

type NotificationItem = {
    id: string;
    title: string | null;
    body: string | null;
    url: string | null;
    read_at: string | null;
    created_at: string;
};

type Props = {
    notifications: NotificationItem[];
};

/**
 * Correctif de précision (2026-12-25) : page complète derrière l'entrée de sidebar
 * "Notifications" — la cloche reste le raccourci rapide, cette page est l'historique complet.
 * Cliquer une notification mène directement à l'élément concerné (déjà dans sa propre section),
 * jamais une destination à part.
 */
export default function NotificationsIndex({ notifications }: Props) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.notificationsIndex;

    usePoll(15000, { only: ['notifications'] });

    function handleClick(item: NotificationItem) {
        if (!item.read_at) {
            router.post(read(item.id).url, {}, { preserveScroll: true });
        }

        if (item.url) {
            router.visit(item.url);
        }
    }

    function handleMarkAllAsRead() {
        router.post(readAll().url, {}, { preserveScroll: true });
    }

    const unreadCount = notifications.filter((n) => !n.read_at).length;

    return (
        <>
            <Head title={strings.ownerNav.notifications} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <Heading
                        title={strings.ownerNav.notifications}
                        description={t.description}
                    />
                    {unreadCount > 0 && (
                        <Button
                            variant="outline"
                            size="sm"
                            onClick={handleMarkAllAsRead}
                        >
                            {t.markAllAsRead}
                        </Button>
                    )}
                </div>

                <Card>
                    <CardContent className="p-0">
                        {notifications.length === 0 ? (
                            <div className="flex flex-col items-center gap-2 py-12 text-center text-muted-foreground">
                                <Bell className="size-8" />
                                <p className="text-sm">
                                    {t.noNotificationsYet}
                                </p>
                            </div>
                        ) : (
                            <ul className="divide-y">
                                {notifications.map((item) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleClick(item)}
                                            className={
                                                item.read_at
                                                    ? 'flex w-full flex-col items-start gap-0.5 p-4 text-left hover:bg-secondary/40'
                                                    : 'flex w-full flex-col items-start gap-0.5 bg-accent/40 p-4 text-left hover:bg-accent/60'
                                            }
                                        >
                                            <div className="flex w-full items-center gap-2">
                                                {!item.read_at && (
                                                    <span className="size-1.5 shrink-0 rounded-full bg-primary" />
                                                )}
                                                <span className="font-medium">
                                                    {item.title}
                                                </span>
                                            </div>
                                            {item.body && (
                                                <span className="text-sm text-muted-foreground">
                                                    {item.body}
                                                </span>
                                            )}
                                            <span className="text-xs text-muted-foreground/70">
                                                {formatJobCardDateTime(
                                                    item.created_at,
                                                    timezone,
                                                )}
                                            </span>
                                        </button>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
