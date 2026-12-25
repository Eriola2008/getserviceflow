import { router, usePage } from '@inertiajs/react';
import { Bell } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import { xsrfHeader } from '@/lib/csrf';
import { cn } from '@/lib/utils';

type NotificationItem = {
    id: string;
    title: string | null;
    body: string | null;
    url: string | null;
    read_at: string | null;
    created_at: string;
};

function formatWhen(value: string): string {
    return new Intl.DateTimeFormat('en-US', {
        month: 'short',
        day: 'numeric',
        hour: 'numeric',
        minute: '2-digit',
    }).format(new Date(value));
}

/**
 * Même composant que `NotificationBell` (équipe), mais pointé vers les routes `client.*` et la
 * prop partagée `unreadClientNotificationsCount` — jamais un rendu conditionnel du même composant
 * selon la garde, pour qu'aucune confusion de session ne puisse mélanger les deux flux.
 */
export function ClientNotificationBell() {
    const { unreadClientNotificationsCount } = usePage().props;
    const [open, setOpen] = useState(false);
    const [loading, setLoading] = useState(false);
    const [notifications, setNotifications] = useState<NotificationItem[]>([]);
    const [unreadCount, setUnreadCount] = useState(
        unreadClientNotificationsCount,
    );

    async function loadNotifications() {
        setLoading(true);

        try {
            const response = await fetch('/client/notifications', {
                headers: { Accept: 'application/json' },
                credentials: 'same-origin',
            });
            const data = await response.json();
            setNotifications(data.notifications);
            setUnreadCount(data.unread_count);
        } finally {
            setLoading(false);
        }
    }

    function handleOpenChange(nextOpen: boolean) {
        setOpen(nextOpen);

        if (nextOpen) {
            void loadNotifications();
        }
    }

    async function handleItemClick(item: NotificationItem) {
        if (!item.read_at) {
            setNotifications((current) =>
                current.map((n) =>
                    n.id === item.id
                        ? { ...n, read_at: new Date().toISOString() }
                        : n,
                ),
            );
            setUnreadCount((current) => Math.max(0, current - 1));

            await fetch(`/client/notifications/${item.id}/read`, {
                method: 'POST',
                headers: { Accept: 'application/json', ...xsrfHeader() },
                credentials: 'same-origin',
            });
        }

        setOpen(false);

        if (item.url) {
            router.visit(item.url);
        }
    }

    async function handleMarkAllAsRead() {
        setNotifications((current) =>
            current.map((n) => ({
                ...n,
                read_at: n.read_at ?? new Date().toISOString(),
            })),
        );
        setUnreadCount(0);

        await fetch('/client/notifications/read-all', {
            method: 'POST',
            headers: { Accept: 'application/json', ...xsrfHeader() },
            credentials: 'same-origin',
        });
    }

    return (
        <DropdownMenu open={open} onOpenChange={handleOpenChange}>
            <DropdownMenuTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon"
                    className="relative"
                    data-test="client-notification-bell"
                >
                    <Bell className="size-5" />
                    {unreadCount > 0 && (
                        <Badge
                            variant="destructive"
                            className="absolute -top-1 -right-1 h-5 min-w-5 justify-center rounded-full px-1 text-[10px]"
                        >
                            {unreadCount > 9 ? '9+' : unreadCount}
                        </Badge>
                    )}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
                <div className="flex items-center justify-between px-2 py-1.5">
                    <DropdownMenuLabel className="p-0">
                        Notifications
                    </DropdownMenuLabel>
                    {unreadCount > 0 && (
                        <button
                            type="button"
                            onClick={handleMarkAllAsRead}
                            className="text-xs text-muted-foreground hover:text-foreground"
                        >
                            Mark all as read
                        </button>
                    )}
                </div>
                <DropdownMenuSeparator />

                {loading && (
                    <div
                        className="space-y-2 p-2"
                        aria-label="Loading notifications"
                    >
                        {[0, 1, 2].map((i) => (
                            <div
                                key={i}
                                className="flex flex-col gap-1.5 rounded-md p-2"
                            >
                                <Skeleton className="h-3.5 w-3/4" />
                                <Skeleton className="h-3 w-1/2" />
                            </div>
                        ))}
                    </div>
                )}

                {!loading && notifications.length === 0 && (
                    <p className="px-2 py-4 text-center text-sm text-muted-foreground">
                        No notifications yet.
                    </p>
                )}

                {!loading &&
                    notifications.map((item) => (
                        <DropdownMenuItem
                            key={item.id}
                            onClick={() => handleItemClick(item)}
                            className={cn(
                                'flex flex-col items-start gap-0.5 whitespace-normal',
                                !item.read_at && 'bg-accent/50',
                            )}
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
                                <span className="text-xs text-muted-foreground">
                                    {item.body}
                                </span>
                            )}
                            <span className="text-xs text-muted-foreground/70">
                                {formatWhen(item.created_at)}
                            </span>
                        </DropdownMenuItem>
                    ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
