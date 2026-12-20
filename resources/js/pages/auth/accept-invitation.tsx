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
                <Head title="Invalid invitation" />

                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>This invitation is no longer valid</AlertTitle>
                    <AlertDescription>
                        It may have already been used, revoked, or expired.
                        Ask whoever invited you to send a new invitation.
                    </AlertDescription>
                </Alert>

                <Button variant="outline" asChild className="mt-6 w-full">
                    <Link href={login()}>Back to login</Link>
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
            <Head title="Join an organization" />

            <div className="mb-2 text-center text-sm text-muted-foreground">
                Invitation to join{' '}
                <span className="font-medium text-foreground">
                    {organizationName}
                </span>{' '}
                as{' '}
                <span className="font-medium text-foreground">{role}</span>.
            </div>

            {emailMismatch ? (
                <div className="space-y-4">
                    <Alert variant="destructive">
                        <AlertTriangle />
                        <AlertTitle>Different email address</AlertTitle>
                        <AlertDescription>
                            This invitation was sent to{' '}
                            <strong>{invitedEmail}</strong>, but you're
                            signed in as{' '}
                            <strong>{authenticatedEmail}</strong>.
                            Sign out, then reopen this link.
                        </AlertDescription>
                    </Alert>

                    <Link href={logout()} as="button" className="block w-full">
                        <Button variant="outline" className="w-full">
                            Sign out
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
                                Accept invitation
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
                                        Email address
                                    </Label>
                                    <Input
                                        id="invited-email"
                                        value={invitedEmail ?? ''}
                                        disabled
                                        readOnly
                                    />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="name">Full name</Label>
                                    <Input
                                        id="name"
                                        name="name"
                                        required
                                        autoFocus
                                        autoComplete="name"
                                        placeholder="Your full name"
                                    />
                                    <InputError message={errors.name} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password">
                                        Password
                                    </Label>
                                    <PasswordInput
                                        id="password"
                                        name="password"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Password"
                                    />
                                    <InputError message={errors.password} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="password_confirmation">
                                        Confirm password
                                    </Label>
                                    <PasswordInput
                                        id="password_confirmation"
                                        name="password_confirmation"
                                        required
                                        autoComplete="new-password"
                                        placeholder="Confirm password"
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
                                    Create my account and join
                                </Button>
                            </>
                        )}
                    </Form>

                    <p className="text-center text-sm text-muted-foreground">
                        Already have an account?{' '}
                        <Link
                            href={login()}
                            className="text-foreground underline decoration-neutral-300 underline-offset-4 transition-colors duration-300 ease-out hover:decoration-current! dark:decoration-neutral-500"
                        >
                            Sign in
                        </Link>
                        , then come back to this link to accept it.
                    </p>
                </div>
            )}
        </>
    );
}

AcceptInvitation.layout = {
    title: 'Join an organization',
    description: 'Accept an invitation to access your organization',
};
