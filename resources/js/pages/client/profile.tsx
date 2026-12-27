import { Head, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import PasswordInput from '@/components/password-input';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';
import { update, password as passwordRoute } from '@/routes/client/profile';

type Props = {
    customer: {
        name: string;
        email: string | null;
        phone: string | null;
        address: string | null;
    };
};

export default function ClientProfile({ customer }: Props) {
    const { strings } = useAppLanguage();
    const t = strings.clientProfile;
    const profileForm = useForm({
        name: customer.name,
        email: customer.email ?? '',
        phone: customer.phone ?? '',
        address: customer.address ?? '',
    });

    const passwordForm = useForm({
        current_password: '',
        password: '',
        password_confirmation: '',
    });

    function submitProfile() {
        profileForm.patch(update().url, { preserveScroll: true });
    }

    function submitPassword() {
        passwordForm.put(passwordRoute().url, {
            preserveScroll: true,
            onSuccess: () => passwordForm.reset(),
        });
    }

    return (
        <>
            <Head title={t.title} />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    {t.title}
                </h1>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">
                            {t.yourDetails}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submitProfile();
                            }}
                            className="space-y-4"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="name">{t.name}</Label>
                                <Input
                                    id="name"
                                    required
                                    value={profileForm.data.name}
                                    onChange={(event) =>
                                        profileForm.setData(
                                            'name',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={profileForm.errors.name} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="email">{t.email}</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    required
                                    value={profileForm.data.email}
                                    onChange={(event) =>
                                        profileForm.setData(
                                            'email',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={profileForm.errors.email}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="phone">
                                    {t.phone}{' '}
                                    <span className="text-muted-foreground">
                                        {t.optional}
                                    </span>
                                </Label>
                                <Input
                                    id="phone"
                                    value={profileForm.data.phone}
                                    onChange={(event) =>
                                        profileForm.setData(
                                            'phone',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={profileForm.errors.phone}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="address">
                                    {t.address}{' '}
                                    <span className="text-muted-foreground">
                                        {t.optional}
                                    </span>
                                </Label>
                                <Input
                                    id="address"
                                    value={profileForm.data.address}
                                    onChange={(event) =>
                                        profileForm.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={profileForm.errors.address}
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={profileForm.processing}
                            >
                                {profileForm.processing && <Spinner />}
                                {t.save}
                            </Button>
                        </form>
                    </CardContent>
                </Card>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardHeader>
                        <CardTitle className="text-base">
                            {t.password}
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submitPassword();
                            }}
                            className="space-y-4"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="current_password">
                                    {t.currentPassword}
                                </Label>
                                <PasswordInput
                                    id="current_password"
                                    name="current_password"
                                    value={passwordForm.data.current_password}
                                    onChange={(event) =>
                                        passwordForm.setData(
                                            'current_password',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={
                                        passwordForm.errors.current_password
                                    }
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password">
                                    {t.newPassword}
                                </Label>
                                <PasswordInput
                                    id="password"
                                    name="password"
                                    value={passwordForm.data.password}
                                    onChange={(event) =>
                                        passwordForm.setData(
                                            'password',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={passwordForm.errors.password}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="password_confirmation">
                                    {t.confirmNewPassword}
                                </Label>
                                <PasswordInput
                                    id="password_confirmation"
                                    name="password_confirmation"
                                    value={
                                        passwordForm.data.password_confirmation
                                    }
                                    onChange={(event) =>
                                        passwordForm.setData(
                                            'password_confirmation',
                                            event.target.value,
                                        )
                                    }
                                />
                            </div>

                            <Button
                                type="submit"
                                disabled={passwordForm.processing}
                            >
                                {passwordForm.processing && <Spinner />}
                                {t.updatePassword}
                            </Button>
                        </form>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
