import { Form, Head, Link } from '@inertiajs/react';
import { Users } from 'lucide-react';
import { useState } from 'react';
import OrganizationController from '@/actions/App/Http/Controllers/OrganizationController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { ALL_CURRENCY_CODES, COUNTRIES, findCountry } from '@/data/countries';
import { listIanaTimezones } from '@/lib/timezones';
import { useAppLanguage } from '@/lib/app-i18n';
import { collaborators, edit } from '@/routes/organization';
import type { Organization } from '@/types';

type Props = {
    organizationDetails: Organization;
    canManage: boolean;
};

const FALLBACK_TIMEZONES = listIanaTimezones();

const STATUS_VARIANTS: Record<
    Organization['status'],
    'success' | 'destructive' | 'outline'
> = {
    active: 'success',
    suspended: 'destructive',
    archived: 'outline',
};

function countryName(code: string): string {
    return COUNTRIES.find((country) => country.code === code)?.name ?? code;
}

function Field({
    label,
    value,
}: {
    label: string;
    value: string | null | undefined;
}) {
    return (
        <div className="grid gap-0.5">
            <dt className="text-muted-foreground">{label}</dt>
            <dd className="font-medium">{value || '—'}</dd>
        </div>
    );
}

export default function OrganizationEdit({
    organizationDetails,
    canManage,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.organizationEdit;
    const STATUS_LABELS: Record<Organization['status'], string> = {
        active: t.statusActive,
        suspended: t.statusSuspended,
        archived: t.statusArchived,
    };
    const [countryCode, setCountryCode] = useState(
        organizationDetails.country_code ?? '',
    );
    const [timezone, setTimezone] = useState(organizationDetails.timezone);
    const [currency, setCurrency] = useState(organizationDetails.currency);

    const selectedCountry = countryCode ? findCountry(countryCode) : undefined;
    const timezoneOptions =
        selectedCountry && selectedCountry.timezones.length > 0
            ? selectedCountry.timezones.map((tz) => ({
                  value: tz.name,
                  label: `${tz.name} — ${tz.mainCities.slice(0, 3).join(', ')}`,
              }))
            : FALLBACK_TIMEZONES.map((tz) => ({ value: tz, label: tz }));

    // Changer de pays suggère un nouveau fuseau/devise par défaut, mais ne les impose jamais
    // silencieusement : le patron reste libre d'ajuster les deux juste en dessous avant
    // d'enregistrer (retour terrain d'Abiola, Partie 6).
    function handleCountryChange(code: string) {
        setCountryCode(code);

        const country = findCountry(code);

        if (!country) {
            return;
        }

        if (country.timezones[0]) {
            setTimezone(country.timezones[0].name);
        }

        if (country.currency) {
            setCurrency(country.currency);
        }
    }

    return (
        <>
            <Head title={t.headTitle} />

            <div className="space-y-6">
                <div className="flex flex-wrap items-start justify-between gap-4">
                    <Heading
                        title={strings.organization.heading}
                        description={strings.organization.description}
                    />
                    <Button variant="outline" asChild>
                        <Link href={collaborators()}>
                            <Users />
                            {strings.organization.viewTeamMembers}
                        </Link>
                    </Button>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                    <Badge
                        variant={STATUS_VARIANTS[organizationDetails.status]}
                    >
                        {STATUS_LABELS[organizationDetails.status]}
                    </Badge>
                    <Badge variant="outline">
                        {organizationDetails.currency}
                    </Badge>
                    <Badge variant="outline">
                        {organizationDetails.timezone}
                    </Badge>
                    {organizationDetails.country_code && (
                        <Badge variant="outline">
                            {countryName(organizationDetails.country_code)}
                        </Badge>
                    )}
                </div>

                <Card className="max-w-xl">
                    <CardContent>
                        {canManage ? (
                            <Form
                                {...OrganizationController.update.form()}
                                options={{ preserveScroll: true }}
                                className="space-y-6"
                            >
                                {({ processing, errors }) => (
                                    <>
                                        <div className="grid gap-2">
                                            <Label htmlFor="name">
                                                {t.businessName}
                                            </Label>
                                            <Input
                                                id="name"
                                                name="name"
                                                required
                                                defaultValue={
                                                    organizationDetails.name
                                                }
                                            />
                                            <InputError message={errors.name} />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="legal_name">
                                                {t.legalName}
                                            </Label>
                                            <Input
                                                id="legal_name"
                                                name="legal_name"
                                                defaultValue={
                                                    organizationDetails.legal_name ??
                                                    ''
                                                }
                                            />
                                            <InputError
                                                message={errors.legal_name}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="email">
                                                {t.email}
                                            </Label>
                                            <Input
                                                id="email"
                                                type="email"
                                                name="email"
                                                required
                                                defaultValue={
                                                    organizationDetails.email
                                                }
                                            />
                                            <InputError
                                                message={errors.email}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="phone">
                                                {t.phone}
                                            </Label>
                                            <Input
                                                id="phone"
                                                name="phone"
                                                defaultValue={
                                                    organizationDetails.phone ??
                                                    ''
                                                }
                                            />
                                            <InputError
                                                message={errors.phone}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="address">
                                                {t.address}
                                            </Label>
                                            <Input
                                                id="address"
                                                name="address"
                                                defaultValue={
                                                    organizationDetails.address ??
                                                    ''
                                                }
                                            />
                                            <InputError
                                                message={errors.address}
                                            />
                                        </div>

                                        <div className="grid grid-cols-2 gap-4">
                                            <div className="grid gap-2">
                                                <Label htmlFor="country_code">
                                                    {t.country}
                                                </Label>
                                                <NativeSelect
                                                    id="country_code"
                                                    name="country_code"
                                                    required
                                                    value={countryCode}
                                                    onChange={(event) =>
                                                        handleCountryChange(
                                                            event.target.value,
                                                        )
                                                    }
                                                >
                                                    <option value="" disabled>
                                                        {t.selectACountry}
                                                    </option>
                                                    {COUNTRIES.map(
                                                        (country) => (
                                                            <option
                                                                key={
                                                                    country.code
                                                                }
                                                                value={
                                                                    country.code
                                                                }
                                                            >
                                                                {country.flag}{' '}
                                                                {country.name}
                                                            </option>
                                                        ),
                                                    )}
                                                </NativeSelect>
                                                <InputError
                                                    message={
                                                        errors.country_code
                                                    }
                                                />
                                            </div>
                                            <div className="grid gap-2">
                                                <Label htmlFor="city">
                                                    {t.city}
                                                </Label>
                                                <Input
                                                    id="city"
                                                    name="city"
                                                    required
                                                    defaultValue={
                                                        organizationDetails.city ??
                                                        ''
                                                    }
                                                />
                                                <InputError
                                                    message={errors.city}
                                                />
                                            </div>
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="timezone">
                                                {t.timeZone}
                                            </Label>
                                            <NativeSelect
                                                id="timezone"
                                                name="timezone"
                                                required
                                                value={timezone}
                                                onChange={(event) =>
                                                    setTimezone(
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                {timezoneOptions.map(
                                                    (option) => (
                                                        <option
                                                            key={option.value}
                                                            value={option.value}
                                                        >
                                                            {option.label}
                                                        </option>
                                                    ),
                                                )}
                                            </NativeSelect>
                                            <p className="text-sm text-muted-foreground">
                                                {t.timezoneNotice}
                                                {selectedCountry &&
                                                    selectedCountry.timezones
                                                        .length > 1 &&
                                                    t.timezoneMultiZoneNotice}
                                            </p>
                                            <InputError
                                                message={errors.timezone}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="currency">
                                                {t.currency}
                                            </Label>
                                            <NativeSelect
                                                id="currency"
                                                name="currency"
                                                required
                                                value={currency}
                                                onChange={(event) =>
                                                    setCurrency(
                                                        event.target.value,
                                                    )
                                                }
                                            >
                                                {ALL_CURRENCY_CODES.map(
                                                    (code) => (
                                                        <option
                                                            key={code}
                                                            value={code}
                                                        >
                                                            {code}
                                                        </option>
                                                    ),
                                                )}
                                            </NativeSelect>
                                            <p className="text-sm text-muted-foreground">
                                                {t.currencyNotice}
                                            </p>
                                            <InputError
                                                message={errors.currency}
                                            />
                                        </div>

                                        <div className="grid gap-2">
                                            <Label htmlFor="postal_code">
                                                {t.postalCode}
                                            </Label>
                                            <Input
                                                id="postal_code"
                                                name="postal_code"
                                                defaultValue={
                                                    organizationDetails.postal_code ??
                                                    ''
                                                }
                                            />
                                            <InputError
                                                message={errors.postal_code}
                                            />
                                        </div>

                                        <div className="space-y-4 border-t pt-6">
                                            <div>
                                                <h3 className="font-medium">
                                                    {t.paymentDetailsTitle}
                                                </h3>
                                                <p className="text-sm text-muted-foreground">
                                                    {
                                                        t.paymentDetailsDescription
                                                    }
                                                </p>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="payment_collection_method">
                                                    {t.whoGetsPaid}{' '}
                                                    <span className="text-muted-foreground">
                                                        ({t.optionalDefault})
                                                    </span>
                                                </Label>
                                                <NativeSelect
                                                    id="payment_collection_method"
                                                    name="payment_collection_method"
                                                    defaultValue={
                                                        organizationDetails.payment_collection_method ??
                                                        ''
                                                    }
                                                >
                                                    <option value="">
                                                        {t.letClientChoose}
                                                    </option>
                                                    <option value="pay_directly">
                                                        {t.companyOption}
                                                    </option>
                                                    <option value="cash_to_employee">
                                                        {t.teamMemberCashOption}
                                                    </option>
                                                </NativeSelect>
                                                <p className="text-xs text-muted-foreground">
                                                    {t.whoGetsPaidHint}
                                                </p>
                                                <InputError
                                                    message={
                                                        errors.payment_collection_method
                                                    }
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="payment_mobile_money_network">
                                                        {t.mobileMoneyNetwork}{' '}
                                                        <span className="text-muted-foreground">
                                                            (
                                                            {
                                                                strings.common
                                                                    .optional
                                                            }
                                                            )
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="payment_mobile_money_network"
                                                        name="payment_mobile_money_network"
                                                        placeholder={
                                                            t.mobileMoneyNetworkPlaceholder
                                                        }
                                                        defaultValue={
                                                            organizationDetails.payment_mobile_money_network ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.payment_mobile_money_network
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="payment_mobile_money_number">
                                                        {t.mobileMoneyNumber}{' '}
                                                        <span className="text-muted-foreground">
                                                            (
                                                            {
                                                                strings.common
                                                                    .optional
                                                            }
                                                            )
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="payment_mobile_money_number"
                                                        name="payment_mobile_money_number"
                                                        defaultValue={
                                                            organizationDetails.payment_mobile_money_number ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.payment_mobile_money_number
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="payment_beneficiary_name">
                                                    {t.mobileMoneyAccountName}{' '}
                                                    <span className="text-muted-foreground">
                                                        (
                                                        {
                                                            strings.common
                                                                .optional
                                                        }
                                                        )
                                                    </span>
                                                </Label>
                                                <Input
                                                    id="payment_beneficiary_name"
                                                    name="payment_beneficiary_name"
                                                    defaultValue={
                                                        organizationDetails.payment_beneficiary_name ??
                                                        ''
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        errors.payment_beneficiary_name
                                                    }
                                                />
                                            </div>

                                            <div className="grid grid-cols-2 gap-4">
                                                <div className="grid gap-2">
                                                    <Label htmlFor="payment_bank_name">
                                                        {t.bankName}{' '}
                                                        <span className="text-muted-foreground">
                                                            (
                                                            {
                                                                strings.common
                                                                    .optional
                                                            }
                                                            )
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="payment_bank_name"
                                                        name="payment_bank_name"
                                                        defaultValue={
                                                            organizationDetails.payment_bank_name ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.payment_bank_name
                                                        }
                                                    />
                                                </div>

                                                <div className="grid gap-2">
                                                    <Label htmlFor="payment_bank_account_name">
                                                        {t.bankAccountName}{' '}
                                                        <span className="text-muted-foreground">
                                                            (
                                                            {
                                                                strings.common
                                                                    .optional
                                                            }
                                                            )
                                                        </span>
                                                    </Label>
                                                    <Input
                                                        id="payment_bank_account_name"
                                                        name="payment_bank_account_name"
                                                        defaultValue={
                                                            organizationDetails.payment_bank_account_name ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors.payment_bank_account_name
                                                        }
                                                    />
                                                </div>
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="payment_bank_account_number">
                                                    {t.bankAccountNumber}{' '}
                                                    <span className="text-muted-foreground">
                                                        (
                                                        {
                                                            strings.common
                                                                .optional
                                                        }
                                                        )
                                                    </span>
                                                </Label>
                                                <Input
                                                    id="payment_bank_account_number"
                                                    name="payment_bank_account_number"
                                                    defaultValue={
                                                        organizationDetails.payment_bank_account_number ??
                                                        ''
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        errors.payment_bank_account_number
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="payment_card_link">
                                                    {t.cardPaymentLink}{' '}
                                                    <span className="text-muted-foreground">
                                                        (
                                                        {
                                                            strings.common
                                                                .optional
                                                        }
                                                        )
                                                    </span>
                                                </Label>
                                                <Input
                                                    id="payment_card_link"
                                                    name="payment_card_link"
                                                    type="url"
                                                    placeholder="https://..."
                                                    defaultValue={
                                                        organizationDetails.payment_card_link ??
                                                        ''
                                                    }
                                                />
                                                <p className="text-xs text-muted-foreground">
                                                    {t.cardPaymentLinkHint}
                                                </p>
                                                <InputError
                                                    message={
                                                        errors.payment_card_link
                                                    }
                                                />
                                            </div>

                                            <div className="flex items-center gap-2">
                                                {/* Un input checkbox décoché n'est jamais inclus
                                                    dans FormData — ce champ caché "0" soumis
                                                    AVANT garantit qu'une décoche soit bien
                                                    envoyée (dernière valeur du même nom qui
                                                    gagne), jamais une valeur simplement absente
                                                    et donc ignorée par `$request->validated()`. */}
                                                <input
                                                    type="hidden"
                                                    name="payment_cash_accepted"
                                                    value="0"
                                                />
                                                <input
                                                    id="payment_cash_accepted"
                                                    name="payment_cash_accepted"
                                                    type="checkbox"
                                                    value="1"
                                                    defaultChecked={
                                                        organizationDetails.payment_cash_accepted
                                                    }
                                                    className="size-4 rounded border-input"
                                                />
                                                <Label
                                                    htmlFor="payment_cash_accepted"
                                                    className="font-normal"
                                                >
                                                    {t.cashAccepted}
                                                </Label>
                                                <InputError
                                                    message={
                                                        errors.payment_cash_accepted
                                                    }
                                                />
                                            </div>

                                            <div className="grid gap-2">
                                                <Label htmlFor="payment_instructions">
                                                    {t.paymentInstructions}{' '}
                                                    <span className="text-muted-foreground">
                                                        (
                                                        {
                                                            strings.common
                                                                .optional
                                                        }
                                                        )
                                                    </span>
                                                </Label>
                                                <textarea
                                                    id="payment_instructions"
                                                    name="payment_instructions"
                                                    defaultValue={
                                                        organizationDetails.payment_instructions ??
                                                        ''
                                                    }
                                                    rows={3}
                                                    className="flex w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
                                                    placeholder={
                                                        t.paymentInstructionsPlaceholder
                                                    }
                                                />
                                                <InputError
                                                    message={
                                                        errors.payment_instructions
                                                    }
                                                />
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-4">
                                            <Button
                                                disabled={processing}
                                                data-test="update-organization-button"
                                            >
                                                {processing && <Spinner />}
                                                {t.save}
                                            </Button>
                                        </div>
                                    </>
                                )}
                            </Form>
                        ) : (
                            <dl className="space-y-4 text-sm">
                                <Field
                                    label={t.businessName}
                                    value={organizationDetails.name}
                                />
                                <Field
                                    label={t.legalName}
                                    value={organizationDetails.legal_name}
                                />
                                <Field
                                    label={t.email}
                                    value={organizationDetails.email}
                                />
                                <Field
                                    label={t.phone}
                                    value={organizationDetails.phone}
                                />
                                <Field
                                    label={t.address}
                                    value={[
                                        organizationDetails.address,
                                        organizationDetails.city,
                                        organizationDetails.postal_code,
                                    ]
                                        .filter(Boolean)
                                        .join(', ')}
                                />
                                <Field
                                    label={t.country}
                                    value={
                                        organizationDetails.country_code
                                            ? countryName(
                                                  organizationDetails.country_code,
                                              )
                                            : null
                                    }
                                />
                                <Field
                                    label={t.timeZone}
                                    value={organizationDetails.timezone}
                                />
                                <Field
                                    label={t.mobileMoneyNumber}
                                    value={
                                        organizationDetails.payment_mobile_money_number
                                    }
                                />
                                <Field
                                    label={t.beneficiaryName}
                                    value={
                                        organizationDetails.payment_beneficiary_name
                                    }
                                />
                                <Field
                                    label={t.paymentInstructions}
                                    value={
                                        organizationDetails.payment_instructions
                                    }
                                />
                                <p className="text-muted-foreground">
                                    {t.readOnlyNotice}
                                </p>
                            </dl>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

OrganizationEdit.layout = {
    breadcrumbs: [{ title: 'Organization', href: edit() }],
};
