import { Head, router } from '@inertiajs/react';
import { FormEventHandler, useState } from 'react';
import InputError from '@/components/input-error';
import PasskeyVerify from '@/components/passkey-verify';
import PasswordInput from '@/components/password-input';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { register } from '@/routes';
import { store as storeOrgLogin } from '@/routes/login';
import { store as storeClientLogin } from '@/routes/client/login';
import { request } from '@/routes/password';
import type { Errors } from '@inertiajs/core';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

// Le message exact que renvoient `AuthenticatedSessionController` (Fortify) ET
// `ClientAuthController` quand les identifiants ne correspondent à aucun compte — identique des
// deux côtés par construction, jamais une coïncidence (voir les deux contrôleurs). C'est ce qui
// rend ce "réessai silencieux" possible sans jamais afficher une erreur intermédiaire trompeuse.
const CREDENTIALS_MISMATCH_MESSAGE = 'These credentials do not match our records.';

/**
 * Lien de connexion unique (retour terrain, 2026-12-26) : un seul "/login" pour owner/manager/
 * employé ET client — jamais un lien séparé à retenir ou à communiquer. On essaie toujours
 * d'abord le guard `web` (Fortify, avec 2FA/passkeys inchangés) ; seulement si cet essai échoue
 * avec EXACTEMENT le message "identifiants invalides" (jamais un throttle ou une autre erreur),
 * on retente en silence sur le guard `customer`. Un succès sur l'un ou l'autre redirige
 * normalement (Fortify gère lui-même la redirection 2FA le cas échéant) ; un double échec affiche
 * la même erreur qu'avant, donc aucune fuite d'information sur l'existence d'un compte.
 */
export default function Login({ status, canResetPassword }: Props) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [remember, setRemember] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Errors>({});

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setProcessing(true);
        setErrors({});

        router.post(
            storeOrgLogin().url,
            { email, password, remember },
            {
                preserveScroll: true,
                onError: (orgErrors) => {
                    if (orgErrors.email !== CREDENTIALS_MISMATCH_MESSAGE) {
                        setErrors(orgErrors);
                        setProcessing(false);

                        return;
                    }

                    router.post(
                        storeClientLogin().url,
                        { email, password, remember },
                        {
                            preserveScroll: true,
                            onError: (clientErrors) => {
                                setErrors(clientErrors);
                                setProcessing(false);
                            },
                            onSuccess: () => setProcessing(false),
                        },
                    );
                },
                onSuccess: () => setProcessing(false),
            },
        );
    };

    return (
        <>
            <Head title="Sign in" />

            <PasskeyVerify
                label="Sign in with a passkey"
                loadingLabel="Authenticating..."
                separator="Or continue with email"
            />

            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email address</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password">Password</Label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="ml-auto text-sm"
                                    tabIndex={5}
                                >
                                    Forgot password?
                                </TextLink>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            placeholder="Password"
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
                        />
                        <InputError message={errors.password} />
                    </div>

                    <div className="flex items-center space-x-3">
                        <Checkbox
                            id="remember"
                            tabIndex={3}
                            checked={remember}
                            onCheckedChange={(checked) =>
                                setRemember(checked === true)
                            }
                        />
                        <Label htmlFor="remember">Remember me</Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-4 w-full"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing && <Spinner />}
                        Sign in
                    </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    Don't have an account?{' '}
                    <TextLink href={register()} tabIndex={5}>
                        Create an account
                    </TextLink>
                </div>
            </form>

            {status && (
                <div className="mb-4 text-center text-sm font-medium text-success">
                    {status}
                </div>
            )}
        </>
    );
}

Login.layout = {
    title: 'Sign in to your account',
    description: 'Enter your email and password to continue',
};
