import { Head, router } from '@inertiajs/react';
import { Clock, LogOut, XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAppLanguage } from '@/lib/app-i18n';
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
    const { strings } = useAppLanguage();
    const t = strings.clientJoinRequestStatus;
    const isDeclined = status === 'declined';

    return (
        <>
            <Head title={t.headTitle} />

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
                            "{organization.name}"{t.declinedTitleSuffix}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t.declinedDescription}
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="text-lg font-bold text-foreground">
                            {t.waitingTitle}
                        </h1>
                        <p className="text-sm text-muted-foreground">
                            {t.waitingDescriptionJoinPrefix}"{organization.name}
                            "{t.waitingDescriptionSentSuffix}
                            {requestedAt
                                ? `${t.onDatePrefix}${new Date(requestedAt).toLocaleDateString()}`
                                : ''}
                            . {t.waitingDescriptionTail}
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
                    {isDeclined
                        ? t.browseOtherCompanies
                        : strings.common.logOut}
                </Button>
            </div>
        </>
    );
}

ClientJoinRequestStatus.layout = {
    title: 'Your request',
    description: 'Status of your request to join a company',
};
