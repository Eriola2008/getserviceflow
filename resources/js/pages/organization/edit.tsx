import { Form, Head, Link } from '@inertiajs/react';
import { Users } from 'lucide-react';
import OrganizationController from '@/actions/App/Http/Controllers/OrganizationController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { collaborators, edit } from '@/routes/organization';
import type { Organization } from '@/types';

type Props = {
    organizationDetails: Organization;
    canManage: boolean;
};

const STATUS_LABELS: Record<Organization['status'], string> = {
    active: 'Active',
    suspended: 'Suspendue',
    archived: 'Archivée',
};

const STATUS_VARIANTS: Record<
    Organization['status'],
    'success' | 'destructive' | 'outline'
> = {
    active: 'success',
    suspended: 'destructive',
    archived: 'outline',
};

function Field({
    label,
    value,
}: {
    label: string;
    value: string | null | undefined;
}) {
    return (
        <div className="grid gap-0.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value || '—'}</dd>
        </div>
    );
}

export default function OrganizationEdit({ organizationDetails, canManage }: Props) {
    return (
        <>
            <Head title="Organisation" />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title="Organisation"
                        description="Informations générales de votre organisation"
                    />
                    <Button variant="outline" asChild>
                        <Link href={collaborators()}>
                            <Users />
                            Voir les collaborateurs
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge variant={STATUS_VARIANTS[organizationDetails.status]}>
                        {STATUS_LABELS[organizationDetails.status]}
                    </Badge>
                    <Badge variant="outline">{organizationDetails.currency}</Badge>
                    <Badge variant="outline">{organizationDetails.timezone}</Badge>
                </div>

                <Card className="max-w-xl">
                    <CardContent>
                        {canManage ? (
                            <Form
                                {...OrganizationController.update.form()}
                                options={{ preserveScroll: true }}
                                className="space-y-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">
                                                Nom commercial
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                required
                                                defaultValue={organizationDetails.name}
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="legal_name">
                                                Raison sociale
                                            </Label>
                                            <Input
                                                id="legal_name"
                                                name="legal_name"
                                                defaultValue={
                                                    organizationDetails.legal_name ??
                                                    ''
                                                }
                                            />
                                            <InputError
                                                message={errors.legal_name}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="email">
                                                E-mail
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                required
                                                defaultValue={
                                                    organizationDetails.email
                                                }
                                            />
                                            <InputError
                                                message={errors.email}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="phone">
                                                Téléphone
                                            </Label>
                                            <Input
                                                id="phone"
                                                name="phone"
                                                defaultValue={
                                                    organizationDetails.phone ?? ''
                                                }
                                            />
                                            <InputError
                                                message={errors.phone}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="address">
                                                Adresse
                                            </Label>
                                            <Input
                                                id="address"
                                                name="address"
                                                defaultValue={
                                                    organizationDetails.address ?? ''
                                                }
                                            />
                                            <InputError
                                                message={errors.address}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="city">
                                                    Ville
                                                </Label>
                                                <Input
                                                    id="city"
                                                    name="city"
                                                    defaultValue={
                                                        organizationDetails.city ?? ''
                                                    }
                                                />
                                                <InputError
                                                    message={errors.city}
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="postal_code">
                                                    Code postal
                                                </Label>
                                                <Input
                                                    id="postal_code"
                                                    name="postal_code"
                                                    defaultValue={
                                                        organizationDetails.postal_code ??
                                                        ''
                                                    }
                                                />
                                                <InputError
                                                    message={errors.postal_code}
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <Button
                                                disabled={processing}
                                                data-test="update-organization-button"
                                            >
                                                {processing && <Spinner />}
                                                Enregistrer
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        ) : (
                            <dl className="space-y-4 text-sm">
                                <Field
                                    label="Nom commercial"
                                    value={organizationDetails.name}
                                />
                                <Field
                                    label="Raison sociale"
                                    value={organizationDetails.legal_name}
                                />
                                <Field
                                    label="E-mail"
                                    value={organizationDetails.email}
                                />
                                <Field
                                    label="Téléphone"
                                    value={organizationDetails.phone}
                                />
                                <Field
                                    label="Adresse"
                                    value={[
                                        organizationDetails.address,
                                        organizationDetails.city,
                                        organizationDetails.postal_code,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')}
                                />
                                <p className="text-muted-foreground">
                                    Seul le propriétaire peut modifier ces
                                    informations.
                                </p>
                            </dl>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

OrganizationEdit.layout = {
    breadcrumbs: [{ title: 'Organisation', href: edit() }],
};
