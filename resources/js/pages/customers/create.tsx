import { Head, Link, useForm } from '@inertiajs/react';
import { TriangleAlert } from 'lucide-react';
import CustomerController from '@/actions/App/Http/Controllers/CustomerController';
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
import type { CustomerDuplicateMatch } from '@/types';

type Props = {
    duplicateWarning?: { matches: CustomerDuplicateMatch[] };
};

export default function CustomersCreate({ duplicateWarning }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.customersCreate;
    const f = strings.customersForm;
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
        photo_consent: false,
    });

    function submit(confirmDuplicate: boolean) {
        form.transform((data) => ({
            ...data,
            confirm_duplicate: confirmDuplicate,
        }));
        form.post(CustomerController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <Heading title={t.title} description={t.description} />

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
                                <p className="text-sm text-muted-foreground">
                                    {f.emailInviteNotice}
                                </p>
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

                            {duplicateWarning &&
                                duplicateWarning.matches.length > 0 && (
                                    <Alert className="border-warning/40 bg-warning/5">
                                        <TriangleAlert className="text-warning" />
                                        <AlertTitle>
                                            {f.duplicateWarningTitle}
                                        </AlertTitle>
                                        <AlertDescription>
                                            <p>
                                                {f.duplicateWarningBodyCreate}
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
                                                {f.createAnyway}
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
                                    {t.submit}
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

CustomersCreate.layout = {
    breadcrumbs: [
        { title: 'Customers', href: index() },
        { title: 'Add', href: '#' },
    ],
};
