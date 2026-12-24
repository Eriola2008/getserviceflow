import { Form, Head } from '@inertiajs/react';
import MailTestController from '@/actions/App/Http/Controllers/Settings/MailTestController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { edit as editMailTest } from '@/routes/settings/mail-test';

type Props = {
    mailer: string;
    host: string | null;
    fromAddress: string;
    defaultTestEmail: string;
};

export default function MailTest({
    mailer,
    host,
    fromAddress,
    defaultTestEmail,
}: Props) {
    const isLogMailer = mailer === 'log';

    return (
        <>
            <Head title="Test e-mail" />

            <h1 className="sr-only">Test e-mail</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Test e-mail"
                    description="Envoyez un véritable e-mail de test pour confirmer que l'envoi fonctionne réellement"
                />

                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">Expéditeur actif :</span>
                    <Badge variant={isLogMailer ? 'destructive' : 'success'} data-test="active-mailer-badge">
                        {mailer}
                        {host ? ` (${host})` : ''}
                    </Badge>
                    <span className="text-muted-foreground">De :</span>
                    <Badge variant="outline">{fromAddress}</Badge>
                </div>

                {isLogMailer && (
                    <p className="rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                        L'expéditeur <code>log</code> se contente d'écrire les e-mails dans le
                        journal du serveur — rien n'est jamais réellement envoyé. Définissez{' '}
                        <code>MAIL_MAILER=smtp</code> dans votre <code>.env</code> de production
                        avec un vrai fournisseur (Brevo, Resend, Gmail...) avant de compter sur les
                        réinitialisations de mot de passe, invitations, confirmations de mission ou
                        e-mails de facture pour atteindre qui que ce soit.
                    </p>
                )}

                <Form
                    {...MailTestController.send.form()}
                    resetOnSuccess={false}
                    className="flex flex-col gap-4"
                >
                    {({ processing, errors }) => (
                        <>
                            <div className="grid max-w-sm gap-2">
                                <Label htmlFor="email">Envoyer l'e-mail de test à</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    required
                                    defaultValue={defaultTestEmail}
                                    autoComplete="email"
                                    data-test="mail-test-email-input"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div>
                                <Button
                                    type="submit"
                                    disabled={processing}
                                    data-test="send-test-email-button"
                                >
                                    {processing && <Spinner />}
                                    Envoyer l'e-mail de test
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <p className="text-sm text-muted-foreground">
                    Un résultat réussi ici signifie seulement que l'expéditeur a accepté le
                    message pour envoi — vérifiez toujours la boîte de réception de destination
                    (et son dossier spam) pour confirmer qu'il est bien arrivé.
                </p>
            </div>
        </>
    );
}

MailTest.layout = {
    breadcrumbs: [
        {
            title: 'Test e-mail',
            href: editMailTest(),
        },
    ],
};
