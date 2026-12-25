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
import { index } from '@/routes/customers';
import type { Customer, CustomerDuplicateMatch } from '@/types';

type Props = {
    customer: Customer;
    duplicateWarning?: { matches: CustomerDuplicateMatch[] };
};

export default function CustomersEdit({ customer, duplicateWarning }: Props) {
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
            <Head title={`Edit ${customer.name}`} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-center gap-3">
                    <Heading
                        title={customer.name}
                        description={`Customer ${customer.customer_number}`}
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
                                <Label htmlFor="name">Name</Label>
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
                                    Email{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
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
                                    Phone{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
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
                                    Address{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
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
                                    Internal notes{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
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
                                    I authorize before/after photos of cleaned
                                    areas to be taken, to verify the work
                                    performed.
                                </Label>
                            </div>

                            <div className="space-y-3 rounded-md border p-4">
                                <div className="flex items-center justify-between gap-2">
                                    <Label>Client portal access</Label>
                                    <CustomerPortalStatusBadge
                                        status={
                                            customer.portal_status ??
                                            'not_invited'
                                        }
                                    />
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    {customer.portal_status === 'active' &&
                                        'This customer can sign in at /client/login with their email to track their own jobs, contracts and invoices.'}
                                    {customer.portal_status === 'invited' &&
                                        'An invitation email was sent. The customer can use it to set their own password and sign in.'}
                                    {(customer.portal_status === undefined ||
                                        customer.portal_status ===
                                            'not_invited') &&
                                        (customer.email
                                            ? 'No invitation has been sent yet.'
                                            : 'Add an email address to invite this customer to the client portal.')}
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
                                                ? 'Resend invitation'
                                                : 'Send invitation'}
                                        </Button>
                                    )}
                            </div>

                            {duplicateWarning &&
                                duplicateWarning.matches.length > 0 && (
                                    <Alert className="border-warning/40 bg-warning/5">
                                        <TriangleAlert className="text-warning" />
                                        <AlertTitle>
                                            Potential duplicate customer
                                        </AlertTitle>
                                        <AlertDescription>
                                            <p>
                                                Another existing customer shares
                                                the same email or phone number:
                                            </p>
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
                                                Save anyway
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
                                    Save
                                </Button>
                                <Button variant="ghost" type="button" asChild>
                                    <Link href={index()}>Cancel</Link>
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
