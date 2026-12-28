import { Form, Head, Link } from '@inertiajs/react';
import { AlertTriangle } from 'lucide-react';
import ClientInvitationController from '@/actions/App/Http/Controllers/Client/ClientInvitationController';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { useAppLanguage } from '@/lib/app-i18n';
import { login as clientLogin } from '@/routes/client';

type Props = {
    token: string;
    valid: boolean;
    customerName: string | null;
};

export default function AcceptCustomerInvitation({
    token,
    valid,
    customerName,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.clientAcceptInvitation;

    if (!valid) {
        return (
            <>
                <Head title={t.invalidHeadTitle} />

                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>{t.invalidTitle}</AlertTitle>
                    <AlertDescription>{t.invalidDescription}</AlertDescription>
                </Alert>

                <Button variant="outline" asChild className="mt-6 w-full">
                    <Link href={clientLogin()}>{t.backToSignIn}</Link>
                </Button>
            </>
        );
    }

    return (
        <>
            <Head title={t.setupHeadTitle} />

            {customerName && (
                <div className="mb-2 text-center text-sm text-muted-foreground">
                    {t.welcomePrefix}
                    <span className="font-medium text-foreground">
                        {customerName}
                    </span>
                    {t.welcomeSuffix}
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
                            <Label htmlFor="password">{t.password}</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoFocus
                                autoComplete="new-password"
                                placeholder={t.passwordPlaceholder}
                            />
                            <InputError message={errors.password} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="password_confirmation">
                                {t.confirmPassword}
                            </Label>
                            <PasswordInput
                                id="password_confirmation"
                                name="password_confirmation"
                                required
                                autoComplete="new-password"
                                placeholder={t.confirmPasswordPlaceholder}
                            />
                            <InputError
                                message={errors.password_confirmation}
                            />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="accept-customer-invitation-button"
                        >
                            {processing && <Spinner />}
                            {t.activateButton}
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

AcceptCustomerInvitation.layout = {
    title: 'Client portal',
    description: 'Set up your password to access your client portal account',
};
