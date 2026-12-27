import { router } from '@inertiajs/react';
import { Send } from 'lucide-react';
import { useState } from 'react';
import AppointmentInternalMessageController from '@/actions/App/Http/Controllers/AppointmentInternalMessageController';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { VoiceRecorder } from '@/components/voice-recorder';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatOrgDateTime } from '@/lib/datetime';
import type { Appointment } from '@/types';

/**
 * Lot 5 (2026-12-25) : fil de messages interne à l'équipe (owner/manager/employé assigné) —
 * jamais visible au client, jamais mélangé au fil "Messages" du client (voir
 * `AppointmentInternalMessagePolicy`, backend entièrement distinct).
 */
export function InternalMessagesCard({
    appointment,
}: {
    appointment: Appointment;
}) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.internalMessagesCard;
    const [body, setBody] = useState('');
    const [voice, setVoice] = useState<{
        file: File;
        durationSeconds: number;
    } | null>(null);
    const [processing, setProcessing] = useState(false);

    if (
        !appointment.can.postInternalMessage &&
        (appointment.internal_messages ?? []).length === 0
    ) {
        return null;
    }

    function submit() {
        if (body.trim() === '' && !voice) {
            return;
        }

        setProcessing(true);
        router.post(
            AppointmentInternalMessageController.store.url(appointment.id),
            {
                body: body.trim() || null,
                voice: voice?.file ?? null,
                voice_duration_seconds: voice?.durationSeconds ?? null,
            },
            {
                forceFormData: true,
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setBody('');
                    setVoice(null);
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
                <p className="text-xs text-muted-foreground">
                    {t.visibilityNote}
                </p>

                {(appointment.internal_messages ?? []).length === 0 ? (
                    <p className="text-sm text-muted-foreground">
                        {t.noNotesYet}
                    </p>
                ) : (
                    <ul className="space-y-3">
                        {appointment.internal_messages!.map((message) => (
                            <li
                                key={message.id}
                                className={
                                    message.is_mine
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
                                {message.body && (
                                    <p className="mt-1">{message.body}</p>
                                )}
                                {message.has_voice_note &&
                                    message.voice_url && (
                                        <audio
                                            controls
                                            src={message.voice_url}
                                            className="mt-2 h-9 w-full"
                                        />
                                    )}
                            </li>
                        ))}
                    </ul>
                )}

                {appointment.can.postInternalMessage && (
                    <div className="space-y-2 border-t border-border pt-4">
                        <Textarea
                            value={body}
                            onChange={(event) => setBody(event.target.value)}
                            placeholder={t.leaveNotePlaceholder}
                        />
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <VoiceRecorder value={voice} onChange={setVoice} />
                            <Button
                                size="sm"
                                disabled={
                                    processing || (body.trim() === '' && !voice)
                                }
                                onClick={submit}
                            >
                                {processing && <Spinner />}
                                <Send />
                                {t.send}
                            </Button>
                        </div>
                    </div>
                )}
            </CardContent>
        </Card>
    );
}
