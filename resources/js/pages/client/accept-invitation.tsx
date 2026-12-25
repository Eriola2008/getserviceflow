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

export default function AcceptCustomerInvitation({
    token,
    valid,
    customerName,
}: Props) {
    if (!valid) {
        return (
            <>
                <Head title="Invalid invitation" />

                <Alert variant="destructive">
                    <AlertTriangle />
                    <AlertTitle>
                        This invitation link is no longer valid
                    </AlertTitle>
                    <AlertDescription>
                        It may have already been used or expired. Ask the
                        company that invited you to resend the invitation from
                        your customer record.
                    </AlertDescription>
                </Alert>

                <Button variant="outline" asChild className="mt-6 w-full">
                    <Link href={clientLogin()}>Back to client sign in</Link>
                </Button>
            </>
        );
    }

    return (
        <>
            <Head title="Set up your client portal access" />

            {customerName && (
                <div className="mb-2 text-center text-sm text-muted-foreground">
                    Welcome,{' '}
                    <span className="font-medium text-foreground">
                        {customerName}
                    </span>
                    . Choose a password to finish setting up your account.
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
                            <Label htmlFor="password">Password</Label>
                            <PasswordInput
                                id="password"
                                name="password"
                                required
                                autoFocus
                                autoComplete="new-password"
                                placeholder="At least 8 characters"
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
                                placeholder="Repeat your password"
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
                            Activate my account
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
