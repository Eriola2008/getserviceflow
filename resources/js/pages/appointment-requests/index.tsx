import { Head, router } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Spinner } from '@/components/ui/spinner';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { formatOrgDateTime } from '@/lib/datetime';
import { approve, decline, index } from '@/routes/appointment-requests';
import type { AppointmentRequestRecord } from '@/types';

type Props = {
    requests: AppointmentRequestRecord[];
};

const STATUS_VARIANT = {
    pending: 'warning',
    approved: 'success',
    declined: 'destructive',
} as const;

export default function AppointmentRequestsIndex({ requests }: Props) {
    const timezone = useOrganizationTimezone();
    const [processingId, setProcessingId] = useState<number | null>(null);

    function handleApprove(id: number) {
        setProcessingId(id);
        router.post(approve(id).url, {}, { preserveScroll: true, onFinish: () => setProcessingId(null) });
    }

    function handleDecline(id: number) {
        setProcessingId(id);
        router.post(decline(id).url, {}, { preserveScroll: true, onFinish: () => setProcessingId(null) });
    }

    const pending = requests.filter((request) => request.status === 'pending');
    const reviewed = requests.filter((request) => request.status !== 'pending');

    return (
        <>
            <Head title="Job requests" />

            <div className="space-y-6">
                <Heading
                    title="Job requests"
                    description="Requests submitted by customers from the client portal"
                />

                <Card>
                    <CardContent className="p-0">
                        {pending.length === 0 ? (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                No pending requests.
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {pending.map((request) => (
                                    <li
                                        key={request.id}
                                        className="flex flex-wrap items-center justify-between gap-3 p-4"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {request.customer?.name} — {request.service?.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                Preferred: {formatOrgDateTime(request.requested_start_at, timezone)}
                                            </p>
                                            {request.notes && (
                                                <p className="mt-1 text-sm text-muted-foreground">
                                                    "{request.notes}"
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Button
                                                size="sm"
                                                disabled={processingId === request.id}
                                                onClick={() => handleApprove(request.id)}
                                            >
                                                {processingId === request.id ? <Spinner /> : <Check />}
                                                Approve
                                            </Button>
                                            <Button
                                                size="sm"
                                                variant="outline"
                                                disabled={processingId === request.id}
                                                onClick={() => handleDecline(request.id)}
                                            >
                                                <X />
                                                Decline
                                            </Button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </CardContent>
                </Card>

                {reviewed.length > 0 && (
                    <Card>
                        <CardContent className="p-0">
                            <ul className="divide-y">
                                {reviewed.map((request) => (
                                    <li
                                        key={request.id}
                                        className="flex flex-wrap items-center justify-between gap-3 p-4"
                                    >
                                        <div>
                                            <p className="font-medium">
                                                {request.customer?.name} — {request.service?.name}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {formatOrgDateTime(request.requested_start_at, timezone)}
                                            </p>
                                        </div>
                                        <Badge variant={STATUS_VARIANT[request.status]}>
                                            {request.status}
                                        </Badge>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </div>
        </>
    );
}

AppointmentRequestsIndex.layout = {
    breadcrumbs: [{ title: 'Job requests', href: index() }],
};
