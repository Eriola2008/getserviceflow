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
            <Head title="Créez votre organisation" />

            <Form
                {...OrganizationCreationController.store.form()}
                className="flex flex-col gap-6"
            >
                {({ processing, errors }) => (
                    <>
                        <div className="grid gap-2">
                            <Label htmlFor="name">Nom de l'entreprise</Label>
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
                            <Label htmlFor="email">E-mail de l'entreprise</Label>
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
                                Téléphone{' '}
                                <span className="text-muted-foreground">
                                    (facultatif)
                                </span>
                            </Label>
                            <Input id="phone" name="phone" />
                            <InputError message={errors.phone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="address">
                                Adresse{' '}
                                <span className="text-muted-foreground">
                                    (facultatif)
                                </span>
                            </Label>
                            <Input id="address" name="address" />
                            <InputError message={errors.address} />
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                            <div className="grid gap-2">
                                <Label htmlFor="country_code">Pays</Label>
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
                                        Sélectionnez un pays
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
                                <Label htmlFor="city">Ville</Label>
                                <Input id="city" name="city" required />
                                <InputError message={errors.city} />
                            </div>
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="timezone">Fuseau horaire</Label>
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
                                    Sélectionnez un fuseau horaire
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
                                Tous les rendez-vous de cette organisation sont
                                affichés dans ce fuseau horaire, quel que soit
                                l'emplacement physique de chaque membre de l'équipe.
                                {selectedCountry &&
                                    selectedCountry.timezones.length > 1 &&
                                    ' Ce pays s’étend sur plusieurs fuseaux horaires — choisissez celui qui correspond à votre ville.'}
                            </p>
                            <InputError message={errors.timezone} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="currency">Devise</Label>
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
                                    Sélectionnez une devise
                                </option>
                                {ALL_CURRENCY_CODES.map((code) => (
                                    <option key={code} value={code}>
                                        {code}
                                    </option>
                                ))}
                            </NativeSelect>
                            <p className="text-sm text-muted-foreground">
                                Suggérée à partir de votre pays — modifiable à
                                tout moment dans les paramètres de votre
                                organisation. Ce n'est jamais la devise de votre
                                abonnement ServiceFlow lui-même, toujours
                                facturé en USD via Paddle.
                            </p>
                            <InputError message={errors.currency} />
                        </div>

                        <div className="grid gap-2">
                            <Label htmlFor="postal_code">
                                Code postal{' '}
                                <span className="text-muted-foreground">
                                    (facultatif)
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
                            Créer mon organisation
                        </Button>
                    </>
                )}
            </Form>
        </>
    );
}

CreateOrganization.layout = {
    title: 'Créez votre organisation',
    description: 'Vous en deviendrez automatiquement le propriétaire',
};
