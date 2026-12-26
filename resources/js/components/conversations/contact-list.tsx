import { Link } from '@inertiajs/react';
import { MessageCircle } from 'lucide-react';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDate, formatOrgTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { ConversationContact } from '@/types';

type Contact = ConversationContact & {
    id: number;
    href: NonNullable<InertiaLinkProps['href']>;
};

/**
 * Messagerie directe (2026-12-26), liste de contacts partagée staff/client — façon Messenger : on
 * choisit une personne, jamais un inbox unique. `emptyMessage` distingue "aucun contact éligible
 * du tout" (staff/client n'a encore travaillé avec personne) d'une simple liste vide de messages.
 */
export function ContactList({
    contacts,
    emptyMessage,
}: {
    contacts: Contact[];
    emptyMessage: string;
}) {
    const timezone = useOrganizationTimezone();

    if (contacts.length === 0) {
        return (
            <p className="px-4 py-10 text-center text-sm text-muted-foreground">
                {emptyMessage}
            </p>
        );
    }

    return (
        <ul className="divide-y divide-border">
            {contacts.map((contact) => (
                <li key={contact.id}>
                    <Link
                        href={contact.href}
                        className="flex items-center gap-3 px-4 py-4 hover:bg-accent"
                    >
                        <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                            <MessageCircle className="size-5" />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="flex items-center justify-between gap-2">
                                <span className="truncate font-medium text-foreground">
                                    {contact.name}
                                </span>
                                {contact.last_message && (
                                    <span className="shrink-0 text-xs text-muted-foreground">
                                        {formatOrgDate(
                                            contact.last_message.created_at,
                                            timezone,
                                        )}{' '}
                                        ·{' '}
                                        {formatOrgTime(
                                            contact.last_message.created_at,
                                            timezone,
                                        )}
                                    </span>
                                )}
                            </span>
                            <span
                                className={cn(
                                    'line-clamp-1 block text-sm',
                                    contact.unread_count > 0
                                        ? 'font-semibold text-foreground'
                                        : 'text-muted-foreground',
                                )}
                            >
                                {contact.last_message
                                    ? contact.last_message.body
                                    : 'Say hello'}
                            </span>
                        </span>
                        {contact.unread_count > 0 && (
                            <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground">
                                {contact.unread_count > 9
                                    ? '9+'
                                    : contact.unread_count}
                            </span>
                        )}
                    </Link>
                </li>
            ))}
        </ul>
    );
}
