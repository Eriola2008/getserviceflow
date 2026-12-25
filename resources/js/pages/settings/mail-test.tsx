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
            <Head title="Email test" />

            <h1 className="sr-only">Email test</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Email test"
                    description="Send a real test email to confirm outgoing mail actually works"
                />

                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                        Active mailer:
                    </span>
                    <Badge
                        variant={isLogMailer ? 'destructive' : 'success'}
                        data-test="active-mailer-badge"
                    >
                        {mailer}
                        {host ? ` (${host})` : ''}
                    </Badge>
                    <span className="text-muted-foreground">From:</span>
                    <Badge variant="outline">{fromAddress}</Badge>
                </div>

                {isLogMailer && (
                    <p className="rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                        The <code>log</code> mailer only writes emails to the
                        server log — nothing is ever actually sent. Set{' '}
                        <code>MAIL_MAILER=smtp</code> in your production{' '}
                        <code>.env</code> with a real provider (Brevo, Resend,
                        Gmail...) before relying on password resets,
                        invitations, job confirmations or invoice emails
                        reaching anyone.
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
                                <Label htmlFor="email">
                                    Send test email to
                                </Label>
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
                                    Send test email
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <p className="text-sm text-muted-foreground">
                    A successful result here only means the mailer accepted the
                    message for delivery — always check the destination inbox
                    (and its spam folder) to confirm it really arrived.
                </p>
            </div>
        </>
    );
}

MailTest.layout = {
    breadcrumbs: [
        {
            title: 'Email test',
            href: editMailTest(),
        },
    ],
};
