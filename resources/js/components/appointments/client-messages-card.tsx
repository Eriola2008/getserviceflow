import { router } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useState } from 'react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgDateTime } from '@/lib/datetime';
import type { Appointment } from '@/types';

/**
 * Correctif de précision (2026-12-25) : owner/manager répondent ici au client dans le MÊME fil
 * (`AppointmentMessage`) — jamais visible ni accessible à l'employé, même assigné à cette
 * mission (voir `AppointmentPolicy::manageClientMessages()`, côté backend le payload entier est
 * omis pour un employé, pas seulement masqué ici).
 */
export function ClientMessagesCard({
    appointment,
}: {
    appointment: Appointment;
}) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.clientMessagesCard;
    const [body, setBody] = useState('');
    const [processing, setProcessing] = useState(false);

    if (!appointment.can.manageClientMessages) {
        return null;
    }

    function submit() {
        if (body.trim() === '') {
            return;
        }

        setProcessing(true);
        router.post(
            AppointmentController.sendMessage.url(appointment.id),
            { body },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setBody('');
                },
            },
        );
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>{t.title}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
                {(appointment.messages ?? []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t.noMessagesYet}
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {appointment.messages!.map((message) => (
                            <li
                                key={message.id}
                                className={
                                    message.author_type === 'owner'
                                        ? 'ml-auto max-w-[85%] rounded-lg bg-primary/10 p-3 text-sm'
                                        : 'max-w-[85%] rounded-lg bg-secondary/60 p-3 text-sm'
                                }
                            >
                                <div className="flex items-center justify-between gap-2 text-xs text-muted-foreground">
                                    <span className="font-medium text-foreground">
                                        {message.author_name}
                                    </span>
                                    <span>
                                        {formatOrgDateTime(
                                            message.created_at,
                                            timezone,
                                        )}
                                    </span>
                                </div>
                                <p className="mt-1">{message.body}</p>
                            </li>
                        ))}
                    </ul>
                )}

                <div className="space-y-2 border-t border-border pt-4">
                    <Textarea
                        value={body}
                        onChange={(event) => setBody(event.target.value)}
                        placeholder={t.replyPlaceholder}
                    />
                    <div className="flex justify-end">
                        <Button
                            size="sm"
                            disabled={processing || body.trim() === ''}
                            onClick={submit}
                        >
                            {processing && <Spinner />}
                            <Send />
                            {t.send}
                        </Button>
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}
