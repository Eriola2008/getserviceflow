import { Form, Head } from '@inertiajs/react';
import MailTestController from '@/actions/App/Http/Controllers/Settings/MailTestController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';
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
    const { strings } = useAppLanguage();
    const t = strings.settingsMailTest;

    return (
        <>
            <Head title={t.title} />

            <h1 className="sr-only">{t.title}</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title={t.title}
                    description={t.description}
                />

                <div className="flex flex-wrap items-center gap-2 text-sm">
                    <span className="text-muted-foreground">
                        {t.activeMailer}
                    </span>
                    <Badge
                        variant={isLogMailer ? 'destructive' : 'success'}
                        data-test="active-mailer-badge"
                    >
                        {mailer}
                        {host ? ` (${host})` : ''}
                    </Badge>
                    <span className="text-muted-foreground">{t.from}</span>
                    <Badge variant="outline">{fromAddress}</Badge>
                </div>

                {isLogMailer && (
                    <p className="rounded-md border border-dashed border-destructive/30 bg-destructive/5 p-3 text-sm text-muted-foreground">
                        {t.logMailerWarningPrefix}
                        <code>log</code>
                        {t.logMailerWarningMiddle}
                        <code>MAIL_MAILER=smtp</code>
                        {t.logMailerWarningMiddle2}
                        <code>.env</code>
                        {t.logMailerWarningSuffix}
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
                                    {t.sendTestEmailTo}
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
                                    {t.sendTestEmail}
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <p className="text-sm text-muted-foreground">{t.successNote}</p>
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
