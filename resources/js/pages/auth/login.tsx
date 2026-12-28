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
import { useAppLanguage } from '@/lib/app-i18n';
import { register } from '@/routes';
import { store as storeOrgLogin } from '@/routes/login';
import { store as storeClientLogin } from '@/routes/client/login';
import { request } from '@/routes/password';
import type { Errors, HttpExceptionResponse } from '@inertiajs/core';

type Props = {
    status?: string;
    canResetPassword: boolean;
};

// Le message exact que renvoient `AuthenticatedSessionController` (Fortify) ET
// `ClientAuthController` quand les identifiants ne correspondent à aucun compte — identique des
// deux côtés par construction, jamais une coïncidence (voir les deux contrôleurs). C'est ce qui
// rend ce "réessai silencieux" possible sans jamais afficher une erreur intermédiaire trompeuse.
const CREDENTIALS_MISMATCH_MESSAGE =
    'These credentials do not match our records.';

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
    const { strings } = useAppLanguage();
    const t = strings.authLogin;

    // Retour terrain (2026-12-26) : un 429 brut (limiteur `throttle`, avant même que la requête
    // n'atteigne `HandleInertiaRequests`) n'a pas l'en-tête `x-inertia` — Inertia n'appelle alors
    // JAMAIS `onError`/`onSuccess` pour cette réponse (voir `handleNonInertiaResponse()` dans
    // `@inertiajs/core`), seulement `onHttpException`. Sans ce handler, le bouton tournait
    // indéfiniment sans aucun message (exactement le bug remonté). `onHttpException` affiche
    // désormais un message clair et, en renvoyant `false`, supprime la boîte de dialogue HTML
    // brute par défaut d'Inertia.
    const handleHttpException = (response: HttpExceptionResponse): boolean => {
        setErrors(
            response.status === 429
                ? { email: t.tooManyAttempts }
                : { email: t.genericError },
        );

        return false;
    };

    const submit: FormEventHandler = (event) => {
        event.preventDefault();
        setProcessing(true);
        setErrors({});

        // `chained` distingue le cas où l'essai `web` échoue avec le message "identifiants
        // invalides" et déclenche un second essai sur le guard `customer` : dans ce cas, c'est la
        // fin de CE second essai (pas du premier) qui doit relâcher le bouton. `onFinish` du
        // premier essai s'exécute toujours (succès, erreur Inertia normale, OU réponse HTTP brute
        // sans en-tête Inertia comme un 429) — c'est le seul hook fiable dans tous les cas, voir
        // la note au-dessus de `handleHttpException`.
        let chained = false;

        router.post(
            storeOrgLogin().url,
            { email, password, remember },
            {
                preserveScroll: true,
                onError: (orgErrors) => {
                    if (orgErrors.email !== CREDENTIALS_MISMATCH_MESSAGE) {
                        setErrors(orgErrors);

                        return;
                    }

                    chained = true;

                    router.post(
                        storeClientLogin().url,
                        { email, password, remember },
                        {
                            preserveScroll: true,
                            onError: (clientErrors) => setErrors(clientErrors),
                            onHttpException: handleHttpException,
                            onFinish: () => setProcessing(false),
                        },
                    );
                },
                onHttpException: handleHttpException,
                onFinish: () => {
                    if (!chained) {
                        setProcessing(false);
                    }
                },
            },
        );
    };

    return (
        <>
            <Head title={t.headTitle} />

            <PasskeyVerify
                label={strings.passkeyVerify.signInWithPasskey}
                loadingLabel={strings.passkeyVerify.authenticating}
                separator={strings.passkeyVerify.orContinueWithEmail}
            />

            <form onSubmit={submit} className="flex flex-col gap-6">
                <div className="grid gap-6">
                    <div className="grid gap-2">
                        <Label htmlFor="email">{t.emailAddress}</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            autoFocus
                            tabIndex={1}
                            autoComplete="email"
                            placeholder={t.emailPlaceholder}
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <div className="flex items-center">
                            <Label htmlFor="password">{t.password}</Label>
                            {canResetPassword && (
                                <TextLink
                                    href={request()}
                                    className="ml-auto text-sm"
                                    tabIndex={5}
                                >
                                    {t.forgotPassword}
                                </TextLink>
                            )}
                        </div>
                        <PasswordInput
                            id="password"
                            required
                            tabIndex={2}
                            autoComplete="current-password"
                            placeholder={t.passwordPlaceholder}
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
                        <Label htmlFor="remember">{t.rememberMe}</Label>
                    </div>

                    <Button
                        type="submit"
                        className="mt-4 w-full"
                        tabIndex={4}
                        disabled={processing}
                        data-test="login-button"
                    >
                        {processing && <Spinner />}
                        {t.signIn}
                    </Button>
                </div>

                <div className="text-center text-sm text-muted-foreground">
                    {t.noAccountPrefix}
                    <TextLink href={register()} tabIndex={5}>
                        {t.createAnAccount}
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
