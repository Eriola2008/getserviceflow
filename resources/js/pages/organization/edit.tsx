import { Form, Head, Link } from '@inertiajs/react';
import { Plus, Trash2, TriangleAlert, Users } from 'lucide-react';
import { useRef, useState } from 'react';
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

type MobileMoneyRowState = {
    key: number;
    label: string;
    account_number: string;
    account_name: string;
    is_active: boolean;
};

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

    const bankTransferMethod = organizationDetails.payment_methods.find(
        (method) => method.type === 'bank_transfer',
    );
    const paypalMethod = organizationDetails.payment_methods.find(
        (method) => method.type === 'paypal',
    );

    const [mobileMoneyRows, setMobileMoneyRows] = useState<
        MobileMoneyRowState[]
    >(() =>
        organizationDetails.payment_methods
            .filter((method) => method.type === 'mobile_money')
            .map((method, index) => ({
                key: index,
                label: method.label ?? '',
                account_number: method.account_number ?? '',
                account_name: method.account_name ?? '',
                is_active: method.is_active,
            })),
    );
    const nextMobileMoneyKey = useRef(mobileMoneyRows.length);

    function addMobileMoneyRow() {
        setMobileMoneyRows((rows) => [
            ...rows,
            {
                key: nextMobileMoneyKey.current++,
                label: '',
                account_number: '',
                account_name: '',
                is_active: true,
            },
        ]);
    }

    function removeMobileMoneyRow(key: number) {
        setMobileMoneyRows((rows) => rows.filter((row) => row.key !== key));
    }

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

                                            {!organizationDetails.has_active_payment_method && (
                                                <div className="flex items-start gap-2 rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive">
                                                    <TriangleAlert className="mt-0.5 size-4 shrink-0" />
                                                    {
                                                        t.noActivePaymentMethodBanner
                                                    }
                                                </div>
                                            )}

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

                                            <div className="space-y-3 rounded-md border p-3">
                                                <div className="flex items-center justify-between">
                                                    <h4 className="text-sm font-medium">
                                                        {
                                                            t.mobileMoneyAccountsTitle
                                                        }
                                                    </h4>
                                                    <Button
                                                        type="button"
                                                        variant="outline"
                                                        size="sm"
                                                        onClick={
                                                            addMobileMoneyRow
                                                        }
                                                    >
                                                        <Plus />
                                                        {
                                                            t.addMobileMoneyAccount
                                                        }
                                                    </Button>
                                                </div>

                                                {mobileMoneyRows.map(
                                                    (row, rowIndex) => (
                                                        <div
                                                            key={row.key}
                                                            className="space-y-2 rounded-md border p-3"
                                                        >
                                                            <input
                                                                type="hidden"
                                                                name={`payment_methods[${row.key}][type]`}
                                                                value="mobile_money"
                                                            />
                                                            <div className="grid grid-cols-2 gap-3">
                                                                <div className="grid gap-1.5">
                                                                    <Label
                                                                        htmlFor={`mobile_money_label_${row.key}`}
                                                                    >
                                                                        {
                                                                            t.mobileMoneyNetwork
                                                                        }
                                                                    </Label>
                                                                    <Input
                                                                        id={`mobile_money_label_${row.key}`}
                                                                        name={`payment_methods[${row.key}][label]`}
                                                                        placeholder={
                                                                            t.mobileMoneyNetworkPlaceholder
                                                                        }
                                                                        defaultValue={
                                                                            row.label
                                                                        }
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors[
                                                                                `payment_methods.${rowIndex}.label`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                                <div className="grid gap-1.5">
                                                                    <Label
                                                                        htmlFor={`mobile_money_number_${row.key}`}
                                                                    >
                                                                        {
                                                                            t.mobileMoneyNumber
                                                                        }
                                                                    </Label>
                                                                    <Input
                                                                        id={`mobile_money_number_${row.key}`}
                                                                        name={`payment_methods[${row.key}][account_number]`}
                                                                        defaultValue={
                                                                            row.account_number
                                                                        }
                                                                    />
                                                                    <InputError
                                                                        message={
                                                                            errors[
                                                                                `payment_methods.${rowIndex}.account_number`
                                                                            ]
                                                                        }
                                                                    />
                                                                </div>
                                                            </div>
                                                            <div className="grid gap-1.5">
                                                                <Label
                                                                    htmlFor={`mobile_money_account_name_${row.key}`}
                                                                >
                                                                    {
                                                                        t.mobileMoneyAccountName
                                                                    }
                                                                </Label>
                                                                <Input
                                                                    id={`mobile_money_account_name_${row.key}`}
                                                                    name={`payment_methods[${row.key}][account_name]`}
                                                                    defaultValue={
                                                                        row.account_name
                                                                    }
                                                                />
                                                            </div>
                                                            <div className="flex items-center justify-between">
                                                                <label className="flex items-center gap-2 text-sm">
                                                                    <input
                                                                        type="hidden"
                                                                        name={`payment_methods[${row.key}][is_active]`}
                                                                        value="0"
                                                                    />
                                                                    <input
                                                                        type="checkbox"
                                                                        name={`payment_methods[${row.key}][is_active]`}
                                                                        value="1"
                                                                        defaultChecked={
                                                                            row.is_active
                                                                        }
                                                                        className="size-4 rounded border-input"
                                                                    />
                                                                    {
                                                                        t.activeToggle
                                                                    }
                                                                </label>
                                                                <Button
                                                                    type="button"
                                                                    variant="ghost"
                                                                    size="sm"
                                                                    onClick={() =>
                                                                        removeMobileMoneyRow(
                                                                            row.key,
                                                                        )
                                                                    }
                                                                >
                                                                    <Trash2 />
                                                                    {
                                                                        t.removeAccount
                                                                    }
                                                                </Button>
                                                            </div>
                                                        </div>
                                                    ),
                                                )}
                                            </div>

                                            <div className="space-y-3 rounded-md border p-3">
                                                <h4 className="text-sm font-medium">
                                                    {t.bankTransferTitle}
                                                </h4>
                                                <input
                                                    type="hidden"
                                                    name="payment_methods[bank][type]"
                                                    value="bank_transfer"
                                                />
                                                <div className="grid grid-cols-2 gap-3">
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="bank_label">
                                                            {t.bankName}
                                                        </Label>
                                                        <Input
                                                            id="bank_label"
                                                            name="payment_methods[bank][label]"
                                                            defaultValue={
                                                                bankTransferMethod?.label ??
                                                                ''
                                                            }
                                                        />
                                                    </div>
                                                    <div className="grid gap-1.5">
                                                        <Label htmlFor="bank_account_name">
                                                            {t.bankAccountName}
                                                        </Label>
                                                        <Input
                                                            id="bank_account_name"
                                                            name="payment_methods[bank][account_name]"
                                                            defaultValue={
                                                                bankTransferMethod?.account_name ??
                                                                ''
                                                            }
                                                        />
                                                    </div>
                                                </div>
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="bank_account_number">
                                                        {t.bankAccountNumber}
                                                    </Label>
                                                    <Input
                                                        id="bank_account_number"
                                                        name="payment_methods[bank][account_number]"
                                                        defaultValue={
                                                            bankTransferMethod?.account_number ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors[
                                                                'payment_methods.bank.account_number'
                                                            ]
                                                        }
                                                    />
                                                </div>
                                                <label className="flex items-center gap-2 text-sm">
                                                    <input
                                                        type="hidden"
                                                        name="payment_methods[bank][is_active]"
                                                        value="0"
                                                    />
                                                    <input
                                                        type="checkbox"
                                                        name="payment_methods[bank][is_active]"
                                                        value="1"
                                                        defaultChecked={
                                                            bankTransferMethod?.is_active ??
                                                            true
                                                        }
                                                        className="size-4 rounded border-input"
                                                    />
                                                    {t.activeToggle}
                                                </label>
                                            </div>

                                            <div className="space-y-3 rounded-md border p-3">
                                                <h4 className="text-sm font-medium">
                                                    {t.paypalTitle}
                                                </h4>
                                                <input
                                                    type="hidden"
                                                    name="payment_methods[paypal][type]"
                                                    value="paypal"
                                                />
                                                <div className="grid gap-1.5">
                                                    <Label htmlFor="paypal_link_or_email">
                                                        {t.paypalLinkOrEmail}
                                                    </Label>
                                                    <Input
                                                        id="paypal_link_or_email"
                                                        name="payment_methods[paypal][link_or_email]"
                                                        placeholder={
                                                            t.paypalPlaceholder
                                                        }
                                                        defaultValue={
                                                            paypalMethod?.link_or_email ??
                                                            ''
                                                        }
                                                    />
                                                    <InputError
                                                        message={
                                                            errors[
                                                                'payment_methods.paypal.link_or_email'
                                                            ]
                                                        }
                                                    />
                                                </div>
                                                <label className="flex items-center gap-2 text-sm">
                                                    <input
                                                        type="hidden"
                                                        name="payment_methods[paypal][is_active]"
                                                        value="0"
                                                    />
                                                    <input
                                                        type="checkbox"
                                                        name="payment_methods[paypal][is_active]"
                                                        value="1"
                                                        defaultChecked={
                                                            paypalMethod?.is_active ??
                                                            true
                                                        }
                                                        className="size-4 rounded border-input"
                                                    />
                                                    {t.activeToggle}
                                                </label>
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
                                <div className="grid gap-0.5">
                                    <dt className="text-muted-foreground">
                                        {t.paymentDetailsTitle}
                                    </dt>
                                    <dd>
                                        {organizationDetails.has_active_payment_method ? (
                                            <ul className="space-y-1">
                                                {organizationDetails.payment_cash_accepted && (
                                                    <li>{t.cashAccepted}</li>
                                                )}
                                                {organizationDetails.payment_methods
                                                    .filter(
                                                        (method) =>
                                                            method.is_active,
                                                    )
                                                    .map(
                                                        (
                                                            method,
                                                            methodIndex,
                                                        ) => (
                                                            <li
                                                                key={
                                                                    methodIndex
                                                                }
                                                                className="font-medium"
                                                            >
                                                                {method.type ===
                                                                    'mobile_money' &&
                                                                    `${t.mobileMoneyNetwork}${method.label ? ` (${method.label})` : ''}: ${method.account_number}`}
                                                                {method.type ===
                                                                    'bank_transfer' &&
                                                                    `${t.bankTransferTitle}: ${method.account_number}`}
                                                                {method.type ===
                                                                    'paypal' &&
                                                                    `${t.paypalTitle}: ${method.link_or_email}`}
                                                            </li>
                                                        ),
                                                    )}
                                            </ul>
                                        ) : (
                                            <span className="text-muted-foreground">
                                                {t.noActivePaymentMethodSummary}
                                            </span>
                                        )}
                                    </dd>
                                </div>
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
