import { Form, Head } from '@inertiajs/react';
import OrganizationCreationController from '@/actions/App/Http/Controllers/OrganizationCreationController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';

export default function CreateOrganization() {
    return (
        <>
            <Head title="Créer votre organisation" />

            <Form
                {...OrganizationCreationController.store.form()}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nom commercial</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                autoFocus
                                placeholder="Nettoyage Pro"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">E-mail professionnel</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                placeholder="contact@nettoyage-pro.com"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone">
                                Téléphone{' '}
                                <span className="text-muted-foreground">
                                    (optionnel)
                                </span>
                            </Label>
                            <Input id="phone" name="phone" />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">
                                Adresse{' '}
                                <span className="text-muted-foreground">
                                    (optionnel)
                                </span>
                            </Label>
                            <Input id="address" name="address" />
                            <InputError message={errors.address} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="city">Ville</Label>
                                <Input id="city" name="city" />
                                <InputError message={errors.city} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="postal_code">Code postal</Label>
                                <Input id="postal_code" name="postal_code" />
                                <InputError message={errors.postal_code} />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="create-organization-button"
                        >
                            {processing && <Spinner />}
                            Créer mon organisation
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

CreateOrganization.layout = {
    title: 'Créez votre organisation',
    description:
        'Vous deviendrez automatiquement propriétaire de cette organisation',
};
