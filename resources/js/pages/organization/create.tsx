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
import { listIanaTimezones } from '@/lib/timezones';

const FALLBACK_TIMEZONES = listIanaTimezones();

export default function CreateOrganization() {
    const [countryCode, setCountryCode] = useState('');
    const [timezone, setTimezone] = useState('');
    const [currency, setCurrency] = useState('');

    const selectedCountry = countryCode ? findCountry(countryCode) : undefined;
    // Pays à plusieurs fuseaux (ex. États-Unis, Canada) : la liste se limite aux fuseaux réels de
    // CE pays, avec ses villes principales — le patron confirme/ajuste lui-même plutôt que de
    // deviner dans une liste mondiale de 400+ entrées (retour terrain d'Abiola, Partie 6).
    const timezoneOptions = selectedCountry && selectedCountry.timezones.length > 0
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
            <Head title="Create your organization" />

            <Form
                {...OrganizationCreationController.store.form()}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Business name</Label>
                            <Input
                                id="name"
                                name="name"
                                required
                                autoFocus
                                placeholder="Sparkle Cleaning Co"
                            />
                            <InputError message={errors.name} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="email">Business email</Label>
                            <Input
                                id="email"
                                type="email"
                                name="email"
                                required
                                placeholder="contact@sparkle-cleaning.com"
                            />
                            <InputError message={errors.email} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="phone">
                                Phone{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <Input id="phone" name="phone" />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">
                                Address{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <Input id="address" name="address" />
                            <InputError message={errors.address} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="country_code">Country</Label>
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
                                        Select a country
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
                                <Label htmlFor="city">City</Label>
                                <Input id="city" name="city" required />
                                <InputError message={errors.city} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="timezone">Time zone</Label>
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
                                    Select a time zone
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
                                All appointments for this organization are
                                displayed in this time zone, regardless of where
                                each team member is physically located.
                                {selectedCountry &&
                                    selectedCountry.timezones.length > 1 &&
                                    ' This country spans several time zones — pick the one matching your city.'}
                            </p>
                            <InputError message={errors.timezone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="currency">Currency</Label>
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
                                    Select a currency
                                </option>
                                {ALL_CURRENCY_CODES.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </NativeSelect>
                            <p className="text-sm text-muted-foreground">
                                Suggested from your country — change it any
                                time in your organization settings. This is
                                never the currency of your ServiceFlow
                                subscription itself, which is always billed in
                                USD through Paddle.
                            </p>
                            <InputError message={errors.currency} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="postal_code">
                                Postal code{' '}
                                <span className="text-muted-foreground">
                                    (optional)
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
                            Create my organization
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
