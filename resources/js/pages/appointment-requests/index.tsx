import { Head, router, usePoll } from '@inertiajs/react';
import { Check, X } from 'lucide-react';
import { useState } from 'react';
import Heading from '@/components/heading';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { translateJourneyStep } from '@/data/app-translations';
import { useOrganizationTimezone } from '@/hooks/use-organization-timezone';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatMoney } from '@/lib/currency';
import { formatOrgDateTime } from '@/lib/datetime';
import { decline, index, offerPrice } from '@/routes/appointment-requests';
import type { AppointmentRequestRecord } from '@/types';

type Member = { id: number; user: { id: number; name: string } };

type Props = {
    requests: AppointmentRequestRecord[];
    members: Member[];
};

const STATUS_VARIANT = {
    pending: 'warning',
    awaiting_price_acceptance: 'info',
    approved: 'success',
    declined: 'destructive',
} as const;

function requestSummary(request: AppointmentRequestRecord): string {
    if (request.items.length > 0) {
        return request.items
            .map((item) => `${item.quantity}x ${item.label}`)
            .join(', ');
    }

    return request.title ?? request.service?.name ?? '';
}

export default function AppointmentRequestsIndex({ requests, members }: Props) {
    const timezone = useOrganizationTimezone();
    const { strings } = useAppLanguage();
    const t = strings.ownerRequests;
    const STATUS_LABEL = {
        pending: t.statusPending,
        awaiting_price_acceptance: t.statusAwaitingPriceAcceptance,
        approved: t.statusApproved,
        declined: t.statusDeclined,
    } as const;
    const PAYMENT_METHOD_LABEL = {
        cash_to_employee: t.cashToTeamMember,
        pay_directly: t.payCompanyDirectly,
    } as const;
    const [offering, setOffering] = useState<AppointmentRequestRecord | null>(
        null,
    );
    const [declining, setDeclining] = useState<AppointmentRequestRecord | null>(
        null,
    );
    const [finalPrice, setFinalPrice] = useState('');
    const [offeredStartAt, setOfferedStartAt] = useState('');
    const [memberId, setMemberId] = useState('');
    const [declineReason, setDeclineReason] = useState('');
    const [processing, setProcessing] = useState(false);

    // Correctif de précision (2026-12-25) : une nouvelle demande client doit apparaître ici sans
    // rechargement manuel.
    usePoll(15000, { only: ['requests'] });

    // Retour terrain (2026-12-26) : le prix reste modifiable tant que le client n'a pas accepté —
    // en édition (offre déjà envoyée), on pré-remplit depuis l'offre EN COURS (final_price/
    // offered_start_at/offered_member), jamais depuis la suggestion initiale du client, sinon la
    // seconde offre écraserait silencieusement ce qui a déjà été envoyé avec les valeurs d'origine.
    function openOfferDialog(request: AppointmentRequestRecord) {
        const alreadyOffered = request.status === 'awaiting_price_acceptance';

        setFinalPrice(
            alreadyOffered
                ? (request.final_price ?? '')
                : (request.proposed_price ?? ''),
        );
        setOfferedStartAt(
            alreadyOffered
                ? (request.offered_start_at?.slice(0, 16) ?? '')
                : (request.requested_start_at?.slice(0, 16) ?? ''),
        );
        setMemberId(
            alreadyOffered && request.offered_member
                ? String(request.offered_member.id)
                : '',
        );
        setOffering(request);
    }

    function submitOffer() {
        if (!offering) return;

        setProcessing(true);
        router.post(
            offerPrice(offering.id).url,
            {
                final_price: finalPrice,
                offered_start_at: offeredStartAt,
                offered_member_id: memberId,
            },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setOffering(null);
                },
            },
        );
    }

    function submitDecline() {
        if (!declining) return;

        setProcessing(true);
        router.post(
            decline(declining.id).url,
            { reason: declineReason },
            {
                preserveScroll: true,
                onFinish: () => {
                    setProcessing(false);
                    setDeclining(null);
                    setDeclineReason('');
                },
            },
        );
    }

    const pending = requests.filter((request) => request.status === 'pending');
    const reviewed = requests.filter((request) => request.status !== 'pending');

    return (
        <>
            <Head title={t.title} />

            <div className="space-y-6">
                <Heading title={t.title} description={t.description} />

                <Card>
                    <CardContent className="p-0">
                        {pending.length === 0 ? (
                            <p className="px-6 py-10 text-center text-sm text-muted-foreground">
                                {t.noPendingRequests}
                            </p>
                        ) : (
                            <ul className="divide-y">
                                {pending.map((request) => (
                                    <li
                                        key={request.id}
                                        className="flex flex-col gap-3 p-4"
                                    >
                                        <div className="flex flex-wrap items-start justify-between gap-3">
                                            <div>
                                                <p className="font-medium">
                                                    {request.customer?.name} —{' '}
                                                    {requestSummary(request)}
                                                </p>
                                                <p className="text-sm text-muted-foreground">
                                                    {request.requested_start_at
                                                        ? `${t.preferred} ${formatOrgDateTime(request.requested_start_at, timezone)}`
                                                        : t.preferredAsap}
                                                </p>
                                                {request.proposed_price && (
                                                    <p className="text-sm text-muted-foreground">
                                                        {t.customerProposed}{' '}
                                                        {formatMoney(
                                                            request.proposed_price,
                                                            request.currency,
                                                        )}
                                                    </p>
                                                )}
                                                <p className="text-sm text-muted-foreground">
                                                    {t.payment}{' '}
                                                    {request.payment_collection_method
                                                        ? PAYMENT_METHOD_LABEL[
                                                              request
                                                                  .payment_collection_method
                                                          ]
                                                        : t.notSpecified}
                                                </p>
                                                {request.notes && (
                                                    <p className="mt-1 text-sm text-muted-foreground">
                                                        "{request.notes}"
                                                    </p>
                                                )}
                                                {request.photo_urls.length >
                                                    0 && (
                                                    <div className="mt-2 flex gap-2">
                                                        {request.photo_urls.map(
                                                            (url) => (
                                                                <a
                                                                    key={url}
                                                                    href={url}
                                                                    target="_blank"
                                                                    rel="noopener noreferrer"
                                                                >
                                                                    <img
                                                                        src={
                                                                            url
                                                                        }
                                                                        alt={
                                                                            t.requestAttachment
                                                                        }
                                                                        className="size-16 rounded-md border object-cover"
                                                                    />
                                                                </a>
                                                            ),
                                                        )}
                                                    </div>
                                                )}
                                                {request.voice_url && (
                                                    <audio
                                                        controls
                                                        src={request.voice_url}
                                                        className="mt-2 h-9 w-full max-w-xs"
                                                    />
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <Button
                                                    size="sm"
                                                    onClick={() =>
                                                        openOfferDialog(request)
                                                    }
                                                >
                                                    <Check />
                                                    {t.offerAPrice}
                                                </Button>
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        setDeclining(request)
                                                    }
                                                >
                                                    <X />
                                                    {t.decline}
                                                </Button>
                                            </div>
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
                                                {request.customer?.name} —{' '}
                                                {requestSummary(request)}
                                            </p>
                                            <p className="text-sm text-muted-foreground">
                                                {request.offered_start_at
                                                    ? formatOrgDateTime(
                                                          request.offered_start_at,
                                                          timezone,
                                                      )
                                                    : request.requested_start_at
                                                      ? formatOrgDateTime(
                                                            request.requested_start_at,
                                                            timezone,
                                                        )
                                                      : t.asSoonAsPossible}
                                            </p>
                                            {request.final_price && (
                                                <p className="text-sm text-muted-foreground">
                                                    {t.offered}{' '}
                                                    {formatMoney(
                                                        request.final_price,
                                                        request.currency,
                                                    )}
                                                </p>
                                            )}
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <Badge
                                                variant={
                                                    STATUS_VARIANT[
                                                        request.status
                                                    ]
                                                }
                                            >
                                                {STATUS_LABEL[request.status]}
                                            </Badge>
                                            {request.journey_step && (
                                                <span className="text-xs text-muted-foreground">
                                                    {translateJourneyStep(
                                                        strings,
                                                        request.journey_step,
                                                    )}
                                                </span>
                                            )}
                                            {request.status ===
                                                'awaiting_price_acceptance' && (
                                                <Button
                                                    size="sm"
                                                    variant="outline"
                                                    onClick={() =>
                                                        openOfferDialog(request)
                                                    }
                                                >
                                                    {t.editPrice}
                                                </Button>
                                            )}
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                )}
            </div>

            <Dialog
                open={offering !== null}
                onOpenChange={(open) => !open && setOffering(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>
                            {offering?.status === 'awaiting_price_acceptance'
                                ? t.editPriceOfferTitle
                                : t.sendPriceOfferTitle}
                        </DialogTitle>
                        <DialogDescription>
                            {offering?.status === 'awaiting_price_acceptance'
                                ? t.editOfferDescription
                                : t.sendOfferDescription}
                        </DialogDescription>
                    </DialogHeader>
                    <div className="space-y-4">
                        <div className="grid gap-2">
                            <Label htmlFor="final_price">{t.finalPrice}</Label>
                            <Input
                                id="final_price"
                                type="number"
                                step="0.01"
                                min="0"
                                value={finalPrice}
                                onChange={(event) =>
                                    setFinalPrice(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="offered_start_at">
                                {t.dateAndTime}
                            </Label>
                            <Input
                                id="offered_start_at"
                                type="datetime-local"
                                value={offeredStartAt}
                                onChange={(event) =>
                                    setOfferedStartAt(event.target.value)
                                }
                            />
                        </div>
                        <div className="grid gap-2">
                            <Label htmlFor="offered_member_id">
                                {t.teamMember}
                            </Label>
                            <Select
                                value={memberId}
                                onValueChange={setMemberId}
                            >
                                <SelectTrigger id="offered_member_id">
                                    <SelectValue
                                        placeholder={t.selectTeamMember}
                                    />
                                </SelectTrigger>
                                <SelectContent>
                                    {members.map((member) => (
                                        <SelectItem
                                            key={member.id}
                                            value={String(member.id)}
                                        >
                                            {member.user.name}
                                        </SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                    </div>
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button
                            disabled={
                                processing ||
                                !finalPrice ||
                                !offeredStartAt ||
                                !memberId
                            }
                            onClick={submitOffer}
                        >
                            {processing && <Spinner />}
                            {offering?.status === 'awaiting_price_acceptance'
                                ? t.sendUpdatedOffer
                                : t.sendOffer}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>

            <Dialog
                open={declining !== null}
                onOpenChange={(open) => !open && setDeclining(null)}
            >
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>{t.declineRequestTitle}</DialogTitle>
                        <DialogDescription>
                            {t.customerWillBeNotified}
                        </DialogDescription>
                    </DialogHeader>
                    <Textarea
                        value={declineReason}
                        onChange={(event) =>
                            setDeclineReason(event.target.value)
                        }
                        placeholder={t.reasonOptional}
                    />
                    <DialogFooter className="gap-2">
                        <DialogClose asChild>
                            <Button variant="secondary" type="button">
                                {t.back}
                            </Button>
                        </DialogClose>
                        <Button
                            variant="destructive"
                            disabled={processing}
                            onClick={submitDecline}
                        >
                            {processing && <Spinner />}
                            {t.decline}
                        </Button>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
}

AppointmentRequestsIndex.layout = {
    breadcrumbs: [{ title: 'Job requests', href: index() }],
};
