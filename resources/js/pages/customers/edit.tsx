import { Head, Link, useForm } from '@inertiajs/react';
import { KeyRound, TriangleAlert } from 'lucide-react';
import { useState } from 'react';
import CustomerController from '@/actions/App/Http/Controllers/CustomerController';
import { CustomerStatusBadge } from '@/components/customers/customer-status-badge';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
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
    const [showPortalAccess, setShowPortalAccess] = useState(customer.has_portal_access ?? false);

    const form = useForm({
        name: customer.name,
        email: customer.email ?? '',
        phone: customer.phone ?? '',
        address: customer.address ?? '',
        notes: customer.notes ?? '',
        photo_consent: customer.photo_consent_at !== null,
        password: '',
    });

    function submit(confirmDuplicate: boolean) {
        form.transform((data) => ({ ...data, confirm_duplicate: confirmDuplicate }));
        form.patch(CustomerController.update.url(customer.id), { preserveScroll: true });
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
                                    onChange={(event) => form.setData('name', event.target.value)}
                                />
                                <InputError message={form.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">
                                    Email{' '}
                                    <span className="text-muted-foreground">(optional)</span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                />
                                <InputError message={form.errors.email} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">
                                    Phone{' '}
                                    <span className="text-muted-foreground">(optional)</span>
                                </Label>
                                <Input
                                    id="phone"
                                    value={form.data.phone}
                                    onChange={(event) => form.setData('phone', event.target.value)}
                                />
                                <InputError message={form.errors.phone} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">
                                    Address{' '}
                                    <span className="text-muted-foreground">(optional)</span>
                                </Label>
                                <Input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(event) => form.setData('address', event.target.value)}
                                />
                                <InputError message={form.errors.address} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">
                                    Internal notes{' '}
                                    <span className="text-muted-foreground">(optional)</span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(event) => form.setData('notes', event.target.value)}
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
                                    I authorize before/after photos of
                                    cleaned areas to be taken, to verify the
                                    work performed.
                                </Label>
                            </div>

                            <div className="space-y-2 rounded-md border p-4">
                                {showPortalAccess ? (
                                    <div className="grid gap-2">
                                        <div className="flex items-center gap-2">
                                            <Label htmlFor="password">
                                                Client portal password
                                            </Label>
                                            {customer.has_portal_access && (
                                                <Badge variant="success">Access enabled</Badge>
                                            )}
                                        </div>
                                        <PasswordInput
                                            id="password"
                                            value={form.data.password}
                                            onChange={(event) =>
                                                form.setData('password', event.target.value)
                                            }
                                            placeholder={
                                                customer.has_portal_access
                                                    ? 'Leave blank to keep the current password'
                                                    : 'At least 8 characters'
                                            }
                                        />
                                        <InputError message={form.errors.password} />
                                        <p className="text-sm text-muted-foreground">
                                            {customer.has_portal_access
                                                ? 'This customer can already sign in at /client/login. Set a new password here to change it.'
                                                : 'Set a password so this customer can sign in at /client/login with their email to track their own appointments, contracts and invoices.'}
                                        </p>
                                    </div>
                                ) : (
                                    <Button
                                        type="button"
                                        variant="outline"
                                        onClick={() => setShowPortalAccess(true)}
                                        data-test="give-customer-access-button"
                                    >
                                        <KeyRound />
                                        Give customer access
                                    </Button>
                                )}
                            </div>

                            {duplicateWarning && duplicateWarning.matches.length > 0 && (
                                <Alert className="border-warning/40 bg-warning/5">
                                    <TriangleAlert className="text-warning" />
                                    <AlertTitle>Potential duplicate customer</AlertTitle>
                                    <AlertDescription>
                                        <p>
                                            Another existing customer shares the same email or
                                            phone number:
                                        </p>
                                        <ul className="list-inside list-disc">
                                            {duplicateWarning.matches.map((match) => (
                                                <li key={match.id}>
                                                    {match.name} ({match.customer_number})
                                                </li>
                                            ))}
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
                                <Button type="submit" disabled={form.processing}>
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
