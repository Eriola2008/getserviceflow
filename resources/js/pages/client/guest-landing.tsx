import { Head, Link, router } from '@inertiajs/react';
import { Building2, Check, Search } from 'lucide-react';
import { FormEventHandler, useState } from 'react';
import InputError from '@/components/input-error';
import PasswordInput from '@/components/password-input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { useAppLanguage } from '@/lib/app-i18n';
import { serviceIcon } from '@/lib/service-catalog';
import { login } from '@/routes';
import { store } from '@/routes/client/register';
import type { Errors } from '@inertiajs/core';

type OrganizationOption = {
    id: number;
    name: string;
    city: string | null;
    country_code: string | null;
    services: { name: string; icon: string | null }[];
};

type Props = {
    organizations: OrganizationOption[];
    search: string;
};

const STEPS = ['account', 'company'] as const;
type Step = (typeof STEPS)[number];

export default function ClientGuestLanding({
    organizations,
    search: initialSearch,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.clientGuestLanding;
    const [step, setStep] = useState<Step>('account');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [passwordConfirmation, setPasswordConfirmation] = useState('');
    const [search, setSearch] = useState(initialSearch);
    const [selectedOrganizationId, setSelectedOrganizationId] = useState<
        number | null
    >(null);
    const [processing, setProcessing] = useState(false);
    const [errors, setErrors] = useState<Errors>({});

    const continueToCompanyStep: FormEventHandler = (event) => {
        event.preventDefault();
        setStep('company');
    };

    const runSearch = (value: string) => {
        setSearch(value);
        router.get(
            '/client',
            { q: value },
            {
                preserveState: true,
                preserveScroll: true,
                only: ['organizations', 'search'],
            },
        );
    };

    const submit = () => {
        if (selectedOrganizationId === null) {
            return;
        }

        setProcessing(true);
        setErrors({});

        router.post(
            store().url,
            {
                name,
                email,
                password,
                password_confirmation: passwordConfirmation,
                organization_id: selectedOrganizationId,
            },
            {
                preserveScroll: true,
                onError: (requestErrors) => {
                    setErrors(requestErrors);
                    setProcessing(false);
                    if (requestErrors.email && !requestErrors.organization_id) {
                        setStep('account');
                    }
                },
                onFinish: () => setProcessing(false),
            },
        );
    };

    return (
        <>
            <Head title={t.headTitle} />

            {step === 'account' && (
                <form
                    onSubmit={continueToCompanyStep}
                    className="flex flex-col gap-6"
                >
                    <p className="text-center text-sm text-muted-foreground">
                        {t.accountStepIntro}
                    </p>

                    <div className="grid gap-2">
                        <Label htmlFor="name">{t.fullName}</Label>
                        <Input
                            id="name"
                            required
                            autoFocus
                            value={name}
                            onChange={(event) => setName(event.target.value)}
                            placeholder={t.fullNamePlaceholder}
                        />
                        <InputError message={errors.name} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="email">{t.emailAddress}</Label>
                        <Input
                            id="email"
                            type="email"
                            required
                            value={email}
                            onChange={(event) => setEmail(event.target.value)}
                            placeholder={t.emailPlaceholder}
                        />
                        <InputError message={errors.email} />
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="password">{t.password}</Label>
                        <PasswordInput
                            id="password"
                            required
                            value={password}
                            onChange={(event) =>
                                setPassword(event.target.value)
                            }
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
                            required
                            value={passwordConfirmation}
                            onChange={(event) =>
                                setPasswordConfirmation(event.target.value)
                            }
                            placeholder={t.confirmPasswordPlaceholder}
                        />
                    </div>

                    <Button type="submit" className="w-full">
                        {t.continueButton}
                    </Button>

                    <div className="text-center text-sm text-muted-foreground">
                        {t.alreadyHaveAccountPrefix}
                        <Link href={login()} className="underline">
                            {t.logIn}
                        </Link>
                    </div>
                </form>
            )}

            {step === 'company' && (
                <div className="flex flex-col gap-6">
                    <p className="text-center text-sm text-muted-foreground">
                        {t.companyStepIntro}
                    </p>

                    <div className="relative">
                        <Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
                        <Input
                            value={search}
                            onChange={(event) => runSearch(event.target.value)}
                            placeholder={t.searchPlaceholder}
                            className="pl-9"
                        />
                    </div>

                    <InputError message={errors.organization_id} />

                    <div className="flex flex-col gap-3">
                        {organizations.length === 0 && (
                            <p className="py-8 text-center text-sm text-muted-foreground">
                                {t.noCompaniesFound}
                            </p>
                        )}

                        {organizations.map((organization) => {
                            const isSelected =
                                selectedOrganizationId === organization.id;

                            return (
                                <Card
                                    key={organization.id}
                                    role="button"
                                    tabIndex={0}
                                    onClick={() =>
                                        setSelectedOrganizationId(
                                            organization.id,
                                        )
                                    }
                                    className={
                                        isSelected
                                            ? 'cursor-pointer border-primary ring-2 ring-primary'
                                            : 'cursor-pointer border-border/70 hover:border-primary/50'
                                    }
                                >
                                    <CardContent className="flex items-start gap-3 p-4">
                                        <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                            <Building2 className="size-5" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="flex items-center justify-between gap-2">
                                                <p className="font-semibold text-foreground">
                                                    {organization.name}
                                                </p>
                                                {isSelected && (
                                                    <Check className="size-5 shrink-0 text-primary" />
                                                )}
                                            </div>
                                            {organization.city && (
                                                <p className="text-sm text-muted-foreground">
                                                    {organization.city}
                                                </p>
                                            )}
                                            {organization.services.length >
                                                0 && (
                                                <div className="mt-2 flex flex-wrap gap-2">
                                                    {organization.services
                                                        .slice(0, 4)
                                                        .map((service) => {
                                                            const Icon =
                                                                serviceIcon(
                                                                    service.icon,
                                                                );

                                                            return (
                                                                <span
                                                                    key={
                                                                        service.name
                                                                    }
                                                                    className="inline-flex items-center gap-1 rounded-full bg-secondary px-2 py-1 text-xs text-secondary-foreground"
                                                                >
                                                                    <Icon className="size-3" />
                                                                    {
                                                                        service.name
                                                                    }
                                                                </span>
                                                            );
                                                        })}
                                                </div>
                                            )}
                                        </div>
                                    </CardContent>
                                </Card>
                            );
                        })}
                    </div>

                    <div className="flex flex-col gap-2">
                        <Button
                            type="button"
                            className="w-full"
                            disabled={
                                processing || selectedOrganizationId === null
                            }
                            onClick={submit}
                        >
                            {processing && <Spinner />}
                            {t.sendRequest}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            className="w-full"
                            onClick={() => setStep('account')}
                        >
                            {strings.common.back}
                        </Button>
                    </div>
                </div>
            )}
        </>
    );
}

ClientGuestLanding.layout = {
    title: 'Client portal',
    description: 'Create your account and find your cleaning company',
};
