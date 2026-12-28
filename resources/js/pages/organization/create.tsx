import { Form, Head } from '@inertiajs/react';
import { useState } from 'react';
import OrganizationCreationController from '@/actions/App/Http/Controllers/OrganizationCreationController';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { NativeSelect } from '@/components/ui/native-select';
import { Spinner } from '@/components/ui/spinner';
import { ALL_CURRENCY_CODES, COUNTRIES, findCountry } from '@/data/countries';
import { useAppLanguage } from '@/lib/app-i18n';
import { listIanaTimezones } from '@/lib/timezones';

const FALLBACK_TIMEZONES = listIanaTimezones();

export default function CreateOrganization() {
    const [countryCode, setCountryCode] = useState('');
    const [timezone, setTimezone] = useState('');
    const [currency, setCurrency] = useState('');
    const { strings } = useAppLanguage();
    const t = strings.organizationCreate;

    const selectedCountry = countryCode ? findCountry(countryCode) : undefined;
    // Pays à plusieurs fuseaux (ex. États-Unis, Canada) : la liste se limite aux fuseaux réels de
    // CE pays, avec ses villes principales — le patron confirme/ajuste lui-même plutôt que de
    // deviner dans une liste mondiale de 400+ entrées (retour terrain d'Abiola, Partie 6).
    const timezoneOptions =
        selectedCountry && selectedCountry.timezones.length > 0
            ? selectedCountry.timezones.map((tz) => ({
                  value: tz.name,
                  label: `${tz.name} — ${tz.mainCities.slice(0, 3).join(', ')}`,
              }))
            : FALLBACK_TIMEZONES.map((tz) => ({ value: tz, label: tz }));

    function handleCountryChange(code: string) {
        setCountryCode(code);

        const country = findCountry(code);

        if (!country) {
            return;
        }

        setTimezone(country.timezones[0]?.name ?? '');
        setCurrency(country.currency ?? '');
    }

    return (
        <>
            <Head title={t.headTitle} />

            <Form
                {...OrganizationCreationController.store.form()}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name">{t.businessName}</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                autoFocus
                                placeholder={t.businessNamePlaceholder}
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">{t.businessEmail}</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                placeholder={t.businessEmailPlaceholder}
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone">
                                {t.phone}{' '}
                                <span className="text-muted-foreground">
                                    ({strings.common.optional})
                                </span>
                            </Label>
                            <Input id="phone" name="phone" />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">
                                {t.address}{' '}
                                <span className="text-muted-foreground">
                                    ({strings.common.optional})
                                </span>
                            </Label>
                            <Input id="address" name="address" />
                            <InputError message={errors.address} />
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
                                        handleCountryChange(event.target.value)
                                    }
                                >
                                    <option value="" disabled>
                                        {t.selectACountry}
                                    </option>
                                    {COUNTRIES.map((country) => (
                                        <option
                                            key={country.code}
                                            value={country.code}
                                        >
                                            {country.flag} {country.name}
                                        </option>
                                    ))}
                                </NativeSelect>
                                <InputError message={errors.country_code} />
                            </div>
                            <div className="grid gap-2">
                                <Label htmlFor="city">{t.city}</Label>
                                <Input id="city" name="city" required />
                                <InputError message={errors.city} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="timezone">{t.timeZone}</Label>
                            <NativeSelect
                                id="timezone"
                                name="timezone"
                                required
                                value={timezone}
                                onChange={(event) =>
                                    setTimezone(event.target.value)
                                }
                            >
                                <option value="" disabled>
                                    {t.selectATimeZone}
                                </option>
                                {timezoneOptions.map((option) => (
                                    <option
                                        key={option.value}
                                        value={option.value}
                                    >
                                        {option.label}
                                    </option>
                                ))}
                            </NativeSelect>
                            <p className="text-sm text-muted-foreground">
                                {t.timezoneNotice}
                                {selectedCountry &&
                                    selectedCountry.timezones.length > 1 &&
                                    t.timezoneMultiZoneNotice}
                            </p>
                            <InputError message={errors.timezone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="currency">{t.currency}</Label>
                            <NativeSelect
                                id="currency"
                                name="currency"
                                required
                                value={currency}
                                onChange={(event) =>
                                    setCurrency(event.target.value)
                                }
                            >
                                <option value="" disabled>
                                    {t.selectACurrency}
                                </option>
                                {ALL_CURRENCY_CODES.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </NativeSelect>
                            <p className="text-sm text-muted-foreground">
                                {t.currencyNotice}
                            </p>
                            <InputError message={errors.currency} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="postal_code">
                                {t.postalCode}{' '}
                                <span className="text-muted-foreground">
                                    ({strings.common.optional})
                                </span>
                            </Label>
                            <Input id="postal_code" name="postal_code" />
                            <InputError message={errors.postal_code} />
                        </div>

                        <Button
                            type="submit"
                            className="w-full"
                            disabled={processing}
                            data-test="create-organization-button"
                        >
                            {processing && <Spinner />}
                            {t.createMyOrganization}
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

CreateOrganization.layout = {
    title: 'Create your organization',
    description: "You'll automatically become the owner of this organization",
};
