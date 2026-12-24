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
import { index } from '@/routes/customers';
import type { CustomerDuplicateMatch } from '@/types';

type Props = {
    duplicateWarning?: { matches: CustomerDuplicateMatch[] };
};

export default function CustomersCreate({ duplicateWarning }: Props) {
    const form = useForm({
        name: '',
        email: '',
        phone: '',
        address: '',
        notes: '',
        photo_consent: false,
    });

    function submit(confirmDuplicate: boolean) {
        form.transform((data) => ({ ...data, confirm_duplicate: confirmDuplicate }));
        form.post(CustomerController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title="Ajouter un client" />

            <div className="space-y-6">
                <Heading
                    title="Ajouter un client"
                    description="Enregistrez les informations d'un nouveau client"
                />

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
                                <Label htmlFor="name">Nom</Label>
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
                                    E-mail{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
                                </Label>
                                <Input
                                    id="email"
                                    type="email"
                                    value={form.data.email}
                                    onChange={(event) => form.setData('email', event.target.value)}
                                />
                                <InputError message={form.errors.email} />
                                <p className="text-sm text-muted-foreground">
                                    Si renseigné, le client reçoit automatiquement une invitation
                                    par e-mail pour créer son propre compte d'espace client.
                                </p>
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">
                                    Téléphone{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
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
                                    Adresse{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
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
                                    Notes internes{' '}
                                    <span className="text-muted-foreground">(facultatif)</span>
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
                                    J'autorise la prise de photos avant/après des
                                    zones nettoyées, pour vérifier le travail
                                    effectué.
                                </Label>
                            </div>

                            {duplicateWarning && duplicateWarning.matches.length > 0 && (
                                <Alert className="border-warning/40 bg-warning/5">
                                    <TriangleAlert className="text-warning" />
                                    <AlertTitle>Doublon client potentiel</AlertTitle>
                                    <AlertDescription>
                                        <p>
                                            Un client existant partage le même e-mail ou numéro de téléphone :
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
                                            Créer quand même
                                        </Button>
                                    </AlertDescription>
                                </Alert>
                            )}

                            <div className="flex items-center gap-4">
                                <Button type="submit" disabled={form.processing}>
                                    {form.processing && <Spinner />}
                                    Créer le client
                                </Button>
                                <Button variant="ghost" type="button" asChild>
                                    <Link href={index()}>Annuler</Link>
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
        { title: 'Clients', href: index() },
        { title: 'Ajouter', href: '#' },
    ],
};
