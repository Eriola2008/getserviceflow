import { Form, Head, Link } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import ClientInvitationController from '@/actions/App/Http/Controllers/Client/ClientInvitationController';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { login as clientLogin } from '@/routes/client';

type Props = {
    token: string;
    valid: boolean;
    customerName: string | null;
};

export default function AcceptCustomerInvitation({ token, valid, customerName }: Props) {
    if (!valid) {
        return (
            <>
                <Head title="Invitation invalide" />

                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>Ce lien d'invitation n'est plus valable</AlertTitle>
                    <AlertDescription>
                        Il a peut-être déjà été utilisé ou a expiré. Demandez à l'entreprise qui
                        vous a invité de renvoyer l'invitation depuis votre fiche client.
                    </AlertDescription>
                </Alert>

                <Button variant="outline" asChild className="mt-6 w-full">
                    <Link href={clientLogin()}>Retour à la connexion client</Link>
                </Button>
            </>
        );
    }

    return (
        <>
            <Head title="Configurez votre accès à l'espace client" />

            {customerName && (
                <div className="mb-2 text-center text-sm text-muted-foreground">
                    Bienvenue, <span className="font-medium text-foreground">{customerName}</span>.
                    Choisissez un mot de passe pour terminer la configuration de votre compte.
                </div>
            )}

            <Form
                {...ClientInvitationController.accept.form(token)}
                resetOnSuccess={['password', 'password_confirmation']}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <InputError message={errors.token} />

                        <div className="grid gap-2">
                            <Label htmlFor="password">Mot de passe</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoFocus
                                autoComplete="new-password"
                                placeholder="Au moins 8 caractères"
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">Confirmer le mot de passe</Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                placeholder="Répétez votre mot de passe"
                            />
                            <InputError message={errors.password_confirmation} />
                        </div>

                        <Button type="submit" className="w-full" disabled={processing} data-test="accept-customer-invitation-button">
                            {processing && <Spinner />}
                            Activer mon compte
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

AcceptCustomerInvitation.layout = {
    title: 'Espace client',
    description: 'Configurez votre mot de passe pour accéder à votre espace client',
};
