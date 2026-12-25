import { Head, Link } from '@inertiajs/react';
import { ChevronRight, MessageCircle } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatJobCardDateTime } from '@/lib/datetime';
import { show } from '@/routes/client/appointments';

type Thread = {
    appointment_id: number;
    title: string;
    last_message: {
        author_name: string;
        body: string;
        created_at: string;
    } | null;
};

type Props = {
    threads: Thread[];
};

export default function ClientMessagesIndex({ threads }: Props) {
    const timezone = useOrganizationTimezone();

    return (
        <>
            <Head title="Messages" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    Messages
                </h1>

                {threads.length === 0 ? (
                    <Card className="rounded-2xl border-dashed border-border shadow-none">
                        <CardContent className="flex flex-col items-center gap-2 py-12 text-center">
                            <div className="flex size-14 items-center justify-center rounded-full bg-secondary">
                                <MessageCircle className="size-7 text-primary" />
                            </div>
                            <p className="font-bold text-foreground">
                                No messages yet
                            </p>
                            <p className="text-sm text-muted-foreground">
                                Open a service and tap "Message" to start a
                                conversation with the team.
                            </p>
                        </CardContent>
                    </Card>
                ) : (
                    <div className="flex flex-col gap-3">
                        {threads.map((thread) => (
                            <Link
                                key={thread.appointment_id}
                                href={show(thread.appointment_id)}
                            >
                                <Card className="rounded-2xl border-border shadow-sm transition-colors hover:bg-secondary/40">
                                    <CardContent className="flex items-center gap-3 p-4">
                                        <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <MessageCircle className="size-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <p className="truncate font-semibold text-foreground">
                                                {thread.title}
                                            </p>
                                            {thread.last_message && (
                                                <>
                                                    <p className="truncate text-sm text-muted-foreground">
                                                        <span className="font-medium text-foreground">
                                                            {
                                                                thread
                                                                    .last_message
                                                                    .author_name
                                                            }
                                                            :
                                                        </span>{' '}
                                                        {
                                                            thread.last_message
                                                                .body
                                                        }
                                                    </p>
                                                    <p className="text-xs text-muted-foreground/70">
                                                        {formatJobCardDateTime(
                                                            thread.last_message
                                                                .created_at,
                                                            timezone,
                                                        )}
                                                    </p>
                                                </>
                                            )}
                                        </div>
                                        <ChevronRight className="size-4 shrink-0 text-muted-foreground" />
                                    </CardContent>
                                </Card>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </>
    );
}
