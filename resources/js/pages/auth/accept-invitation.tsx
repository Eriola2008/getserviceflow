import { Form, Head, Link } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import InvitationAcceptanceController from '@/actions/App/Http/Controllers/InvitationAcceptanceController';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { login, logout } from '@/routes';

type Props = {
    token: string;
    authenticated: boolean;
    authenticatedEmail: string | null;
    valid: boolean;
    organizationName: string | null;
    role: string | null;
    invitedEmail: string | null;
};

export default function AcceptInvitation({
    token,
    authenticated,
    authenticatedEmail,
    valid,
    organizationName,
    role,
    invitedEmail,
}: Props) {
    if (!valid) {
        return (
            <>
                <Head title="Invitation invalide" />

                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>Cette invitation n'est plus valide</AlertTitle>
                    <AlertDescription>
                        Elle a peut-être déjà été utilisée, annulée, ou son
                        délai a expiré. Demandez à la personne qui vous a
                        invité(e) de vous envoyer une nouvelle invitation.
                    </AlertDescription>
                </Alert>

                <Button variant="outline" asChild className="mt-6 w-full">
                    <Link href={login()}>Retour à la connexion</Link>
                </Button>
            </>
        );
    }

    const emailMismatch =
        authenticated &&
        authenticatedEmail !== null &&
        invitedEmail !== null &&
        authenticatedEmail.toLowerCase() !== invitedEmail.toLowerCase();

    return (
        <>
            <Head title="Rejoindre une organisation" />

            <div className="mb-2 text-center text-sm text-muted-foreground">
                Invitation à rejoindre{' '}
                <span className="font-medium text-foreground">
                    {organizationName}
                </span>{' '}
                avec le rôle{' '}
                <span className="font-medium text-foreground">{role}</span>.
            </div>

            {emailMismatch ? (
                <div className="space-y-4">
                    <Alert variant="destructive">
                        <AlertTriangle />
                        <AlertTitle>Adresse e-mail différente</AlertTitle>
                        <AlertDescription>
                            Cette invitation a été envoyée à{' '}
                            <strong>{invitedEmail}</strong>, mais vous êtes
                            connecté(e) en tant que{' '}
                            <strong>{authenticatedEmail}</strong>.
                            Déconnectez-vous puis rouvrez ce lien.
                        </AlertDescription>
                    </Alert>

                    <Link href={logout()} as="button" className="block w-full">
                        <Button variant="outline" className="w-full">
                            Se déconnecter
                        </Button>
                    </Link>
                </div>
            ) : authenticated ? (
                <Form
                    {...InvitationAcceptanceController.accept.form(token)}
                    className="flex flex-col gap-6"
                >
                    {({ processing, errors }) => (
                        <>
                            <InputError message={errors.token} />

                            <Button
                                type="submit"
                                disabled={processing}
                                data-test="accept-invitation-button"
                            >
                                {processing && <Spinner />}
                                Accepter l'invitation
                            </Button>
                        </>
                    )}
                </Form>
            ) : (
                <div className="space-y-6">
                    <Form
                        {...InvitationAcceptanceController.accept.form(token)}
                        resetOnError
                        className="flex flex-col gap-6"
                    >
                        {({ processing, errors }) => (
                            <>
                                <div className="grid gap-2">
                                    <Label htmlFor="invited-email">
                                        Adresse e-mail
                                    </Label>
                                    <Input
                                        id="invited-email"
                                        value={invitedEmail ?? ''}
                                        disabled
                                        readOnly
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="name">Nom complet</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        required
                                        autoFocus
                                        autoComplete="name"
                                        placeholder="Votre nom complet"
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password">
                                        Mot de passe
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Mot de passe"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password_confirmation">
                                        Confirmer le mot de passe
                                    </Label>
                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Confirmer le mot de passe"
                                    />
                                    <InputError
                                        message={errors.password_confirmation}
                                    />
                                </div>

                                <InputError message={errors.token} />

                                <Button
                                    type="submit"
                                    disabled={processing}
                                    data-test="create-account-accept-button"
                                >
                                    {processing && <Spinner />}
                                    Créer mon compte et rejoindre
                                </Button>
                            </>
                        )}
                    </Form>

                    <p className="text-center text-sm text-muted-foreground">
                        Vous avez déjà un compte ?{' '}
                        <Link
                            href={login()}
                            className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                        >
                            Connectez-vous
                        </Link>
                        , puis revenez sur ce lien pour l'accepter.
                    </p>
                </div>
            )}
        </>
    );
}

AcceptInvitation.layout = {
    title: 'Rejoindre une organisation',
    description: 'Acceptez une invitation pour accéder à votre organisation',
};
