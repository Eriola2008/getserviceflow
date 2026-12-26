import { Head, router } from '@inertiajs/react';
import { Clock, LogOut, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { logout } from '@/routes/client';

type Props = {
    organization: { name: string };
    status: 'pending' | 'declined';
    requestedAt: string | null;
};

export default function ClientJoinRequestStatus({
    organization,
    status,
    requestedAt,
}: Props) {
    const isDeclined = status === 'declined';

    return (
        <>
            <Head title="Your request" />

            <div className="flex flex-col items-center gap-4 text-center">
                <div
                    className={
                        isDeclined
                            ? 'flex size-14 items-center justify-center rounded-full bg-destructive/10 text-destructive'
                            : 'flex size-14 items-center justify-center rounded-full bg-primary/10 text-primary'
                    }
                >
                    {isDeclined ? (
                        <XCircle className="size-7" />
                    ) : (
                        <Clock className="size-7" />
                    )}
                </div>

                {isDeclined ? (
                    <>
                        <h1 className="text-lg font-bold text-foreground">
                            "{organization.name}" declined your request
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Contact them directly for details, or log out and
                            send a request to a different company.
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="text-lg font-bold text-foreground">
                            Waiting for acceptance
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            Your request to join "{organization.name}" was sent
                            {requestedAt
                                ? ` on ${new Date(requestedAt).toLocaleDateString()}`
                                : ''}
                            . You'll be notified as soon as they respond — you
                            can't request services until then.
                        </p>
                    </>
                )}

                <Button
                    type="button"
                    variant="outline"
                    className="mt-4 w-full"
                    data-test="client-logout-button"
                    onClick={() => router.post(logout().url)}
                >
                    <LogOut className="size-4" />
                    {isDeclined ? 'Browse other companies' : 'Log out'}
                </Button>
            </div>
        </>
    );
}

ClientJoinRequestStatus.layout = {
    title: 'Your request',
    description: 'Status of your request to join a company',
};
