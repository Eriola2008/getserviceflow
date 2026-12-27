import { Head, Link, router, useForm } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import CustomerController from '@/actions/App/Http/Controllers/CustomerController';
import { CustomerPortalStatusBadge } from '@/components/customers/customer-portal-status-badge';
import { CustomerStatusBadge } from '@/components/customers/customer-status-badge';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useAppLanguage } from '@/lib/app-i18n';
import { index } from '@/routes/customers';
import type { Customer, CustomerDuplicateMatch } from '@/types';

type Props = {
    customer: Customer;
    duplicateWarning?: { matches: CustomerDuplicateMatch[] };
};

export default function CustomersEdit({ customer, duplicateWarning }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.customersEdit;
    const f = strings.customersForm;
    const form = useForm({
        name: customer.name,
        email: customer.email ?? '',
        phone: customer.phone ?? '',
        address: customer.address ?? '',
        notes: customer.notes ?? '',
        photo_consent: customer.photo_consent_at !== null,
    });

    function submit(confirmDuplicate: boolean) {
        form.transform((data) => ({
            ...data,
            confirm_duplicate: confirmDuplicate,
        }));
        form.patch(CustomerController.update.url(customer.id), {
            preserveScroll: true,
        });
    }

    function resendInvitation() {
        router.post(
            CustomerController.resendInvitation.url(customer.id),
            {},
            { preserveScroll: true },
        );
    }

    return (
        <>
            <Head title={`${t.editHeadTitlePrefix}${customer.name}`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={customer.name}
                        description={`${t.customerNumberPrefix}${customer.customer_number}`}
                    />
                    <CustomerStatusBadge status={customer.status} />
                </div>

                <Card className="max-w-xl">
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit(false);
                            }}
                            className="space-y-6"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="name">{f.nameLabel}</Label>
                                <Input
                                    id="name"
                                    required
                                    autoFocus
                                    value={form.data.name}
                                    onChange={(event) =>
                                        form.setData('name', event.target.value)
                                    }
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">
                                    {f.emailLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) =>
                                        form.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">
                                    {f.phoneLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Input
                                    id="phone"
                                    value={form.data.phone}
                                    onChange={(event) =>
                                        form.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">
                                    {f.addressLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(event) =>
                                        form.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.address} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">
                                    {f.notesLabel}{' '}
                                    <span className="text-muted-foreground">
                                        ({strings.common.optional})
                                    </span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(event) =>
                                        form.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.notes} />
                            </div>

                            <div className="flex items-start gap-2">
                                <Checkbox
                                    id="photo_consent"
                                    checked={form.data.photo_consent}
                                    onCheckedChange={(checked) =>
                                        form.setData(
                                            'photo_consent',
                                            checked === true,
                                        )
                                    }
                                />
                                <Label
                                    htmlFor="photo_consent"
                                    className="font-normal text-muted-foreground"
                                >
                                    {f.photoConsentLabel}
                                </Label>
                            </div>

                            <div className="space-y-3 rounded-md border p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <Label>{t.portalAccessLabel}</Label>
                                    <CustomerPortalStatusBadge
                                        status={
                                            customer.portal_status ??
                                            'not_invited'
                                        }
                                    />
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    {customer.portal_status === 'active' &&
                                        t.portalActiveNotice}
                                    {customer.portal_status === 'invited' &&
                                        t.portalInvitedNotice}
                                    {(customer.portal_status === undefined ||
                                        customer.portal_status ===
                                            'not_invited') &&
                                        (customer.email
                                            ? t.portalNotInvitedWithEmail
                                            : t.portalNotInvitedNoEmail)}
                                </p>

                                {customer.portal_status !== 'active' &&
                                    customer.can.resend_invitation && (
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={!customer.email}
                                            onClick={resendInvitation}
                                            data-test="resend-invitation-button"
                                        >
                                            {customer.portal_status ===
                                            'invited'
                                                ? t.resendInvitation
                                                : t.sendInvitation}
                                        </Button>
                                    )}
                            </div>

                            {duplicateWarning &&
                                duplicateWarning.matches.length > 0 && (
                                    <Alert className="border-warning/40 bg-warning/5">
                                        <TriangleAlert className="text-warning" />
                                        <AlertTitle>
                                            {f.duplicateWarningTitle}
                                        </AlertTitle>
                                        <AlertDescription>
                                            <p>{f.duplicateWarningBodyEdit}</p>
                                            <ul className="list-inside list-disc">
                                                {duplicateWarning.matches.map(
                                                    (match) => (
                                                        <li key={match.id}>
                                                            {match.name} (
                                                            {
                                                                match.customer_number
                                                            }
                                                            )
                                                        </li>
                                                    ),
                                                )}
                                            </ul>
                                            <Button
                                                type="button"
                                                variant="outline"
                                                size="sm"
                                                className="mt-2"
                                                disabled={form.processing}
                                                onClick={() => submit(true)}
                                            >
                                                {f.saveAnyway}
                                            </Button>
                                        </AlertDescription>
                                    </Alert>
                                )}

                            <div className="flex items-center gap-4">
                                <Button
                                    type="submit"
                                    disabled={form.processing}
                                >
                                    {form.processing && <Spinner />}
                                    {strings.common.save}
                                </Button>
                                <Button variant="ghost" type="button" asChild>
                                    <Link href={index()}>
                                        {strings.common.cancel}
                                    </Link>
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

CustomersEdit.layout = {
    breadcrumbs: [
        { title: 'Customers', href: index() },
        { title: 'Edit', href: '#' },
    ],
};
