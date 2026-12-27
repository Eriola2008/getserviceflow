import { Link, router, usePoll } from '@inertiajs/react';
import { ArrowLeft, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgTime } from '@/lib/datetime';
import { cn } from '@/lib/utils';
import type { InertiaLinkProps } from '@inertiajs/react';
import type { ConversationMessage, ConversationSenderType } from '@/types';

/**
 * Fil de discussion façon Messenger, partagé staff/client — `mySenderType` détermine seulement
 * quels messages s'affichent à droite (les miens) vs à gauche (ceux de l'autre), jamais une
 * différence de fonctionnalités entre les deux côtés.
 */
export function ChatThread({
    backHref,
    contactName,
    contactSubtitle,
    mySenderType,
    messages,
    postUrl,
}: {
    backHref: NonNullable<InertiaLinkProps['href']>;
    contactName: string;
    contactSubtitle?: string;
    mySenderType: ConversationSenderType;
    messages: ConversationMessage[];
    postUrl: string;
}) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.conversations;
    const [body, setBody] = useState('');
    const [sending, setSending] = useState(false);
    const bottomRef = useRef<HTMLDivElement>(null);

    // Fil léger, sans WebSocket dédié (même choix que le reste de l'app) — un court intervalle
    // suffit pour une sensation "quasi temps réel" sans complexifier l'infrastructure.
    usePoll(4000, { only: ['messages'] });

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ block: 'end' });
    }, [messages.length]);

    function submit() {
        const trimmed = body.trim();

        if (trimmed === '') {
            return;
        }

        setSending(true);
        router.post(
            postUrl,
            { body: trimmed },
            {
                preserveScroll: true,
                preserveState: true,
                only: ['messages'],
                onSuccess: () => setBody(''),
                onFinish: () => setSending(false),
            },
        );
    }

    return (
        <div className="flex h-[calc(100svh-8rem)] flex-col lg:h-[calc(100svh-10rem)]">
            <div className="flex items-center gap-3 border-b border-border pb-3">
                <Button variant="ghost" size="icon" asChild>
                    <Link href={backHref}>
                        <ArrowLeft />
                        <span className="sr-only">{t.back}</span>
                    </Link>
                </Button>
                <div className="min-w-0">
                    <p className="truncate font-semibold text-foreground">
                        {contactName}
                    </p>
                    {contactSubtitle && (
                        <p className="truncate text-xs text-muted-foreground">
                            {contactSubtitle}
                        </p>
                    )}
                </div>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto py-4">
                {messages.length === 0 && (
                    <p className="pt-10 text-center text-sm text-muted-foreground">
                        {t.noMessagesYet}
                    </p>
                )}

                {messages.map((message) => {
                    const mine = message.sender_type === mySenderType;

                    return (
                        <div
                            key={message.id}
                            className={cn(
                                'flex',
                                mine ? 'justify-end' : 'justify-start',
                            )}
                        >
                            <div
                                className={cn(
                                    'max-w-[80%] rounded-2xl px-4 py-2',
                                    mine
                                        ? 'rounded-br-sm bg-primary text-primary-foreground'
                                        : 'rounded-bl-sm bg-secondary text-secondary-foreground',
                                )}
                            >
                                <p className="text-sm whitespace-pre-wrap">
                                    {message.body}
                                </p>
                                <p
                                    className={cn(
                                        'mt-1 text-right text-[10px]',
                                        mine
                                            ? 'text-primary-foreground/70'
                                            : 'text-muted-foreground',
                                    )}
                                >
                                    {formatOrgTime(
                                        message.created_at,
                                        timezone,
                                    )}
                                </p>
                            </div>
                        </div>
                    );
                })}
                <div ref={bottomRef} />
            </div>

            <div className="flex items-end gap-2 border-t border-border pt-3">
                <textarea
                    value={body}
                    onChange={(event) => setBody(event.target.value)}
                    onKeyDown={(event) => {
                        if (
                            event.key === 'Enter' &&
                            !event.shiftKey &&
                            window.innerWidth >= 1024
                        ) {
                            event.preventDefault();
                            submit();
                        }
                    }}
                    placeholder={t.writeMessage}
                    rows={1}
                    className="flex-1 resize-none rounded-2xl border border-input bg-background px-4 py-3 text-sm focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
                />
                <Button
                    type="button"
                    size="icon"
                    className="size-12 shrink-0 rounded-full"
                    disabled={sending || body.trim() === ''}
                    onClick={submit}
                    data-test="chat-send-button"
                >
                    <Send />
                    <span className="sr-only">{t.send}</span>
                </Button>
            </div>
        </div>
    );
}
