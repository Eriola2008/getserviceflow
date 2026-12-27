import { Head, Link, useForm } from '@inertiajs/react';
import AppointmentController from '@/actions/App/Http/Controllers/AppointmentController';
import Heading from '@/components/heading';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { useAppLanguage } from '@/lib/app-i18n';
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/appointments';
import type {
    AppointmentContractOption,
    AppointmentCustomerOption,
    AppointmentMemberOption,
    AppointmentServiceOption,
} from '@/types';

type Props = {
    customers: AppointmentCustomerOption[];
    services: AppointmentServiceOption[];
    members: AppointmentMemberOption[];
    contracts: AppointmentContractOption[];
};

function initialDateTime(): string {
    const params = new URLSearchParams(window.location.search);
    const fromQuery = params.get('date');

    if (fromQuery) {
        return fromQuery.length === 16 ? fromQuery : `${fromQuery}T09:00`;
    }

    return '';
}

export default function AppointmentsCreate({
    customers,
    services,
    members,
    contracts,
}: Props) {
    const { strings } = useAppLanguage();
    const t = strings.appointmentForm;
    const form = useForm<{
        customer_id: string;
        service_id: string;
        contract_id: string;
        title: string;
        description: string;
        address: string;
        scheduled_start_at: string;
        organization_member_ids: number[];
    }>({
        customer_id: '',
        service_id: '',
        contract_id: '',
        title: '',
        description: '',
        address: '',
        scheduled_start_at: initialDateTime(),
        organization_member_ids: [],
    });

    const selectedService = services.find(
        (service) => String(service.id) === form.data.service_id,
    );

    const estimatedEnd = (() => {
        if (!form.data.scheduled_start_at || !selectedService) {
            return null;
        }

        const start = new Date(form.data.scheduled_start_at);

        if (Number.isNaN(start.getTime())) {
            return null;
        }

        return new Date(
            start.getTime() +
                selectedService.estimated_duration_minutes * 60000,
        );
    })();

    function selectContract(contractId: string) {
        const contract = contracts.find(
            (candidate) => String(candidate.id) === contractId,
        );

        form.setData((data) => ({
            ...data,
            contract_id: contractId,
            customer_id: contract
                ? String(contract.customer_id)
                : data.customer_id,
            service_id: contract
                ? String(contract.service_id)
                : data.service_id,
        }));
    }

    // Pre-fills from the customer's address on file, never overwrites an address the owner has
    // already typed (the job can happen somewhere other than the customer's main address).
    function selectCustomer(customerId: string) {
        const customer = customers.find(
            (candidate) => String(candidate.id) === customerId,
        );

        form.setData((data) => ({
            ...data,
            customer_id: customerId,
            address:
                data.address === '' ? (customer?.address ?? '') : data.address,
        }));
    }

    // MVP (retour terrain d'Abiola) : une seule employée par mission à la création, jamais toute
    // l'équipe — `organization_member_ids` reste un tableau côté serveur (schéma many-to-many
    // inchangé, un manager peut toujours affecter d'autres collaborateurs après coup via
    // `appointments.assign`), mais ce formulaire ne soumet jamais plus d'un identifiant.
    function selectSingleMember(memberId: string) {
        form.setData(
            'organization_member_ids',
            memberId === '' ? [] : [Number(memberId)],
        );
    }

    function submit() {
        form.post(AppointmentController.store.url(), { preserveScroll: true });
    }

    return (
        <>
            <Head title={t.addJobTitle} />

            <div className="space-y-6">
                <Heading
                    title={t.addJobTitle}
                    description={t.addJobDescription}
                />

                <form
                    onSubmit={(event) => {
                        event.preventDefault();
                        submit();
                    }}
                    className="max-w-2xl space-y-6"
                >
                    <Card>
                        <CardHeader>
                            <CardTitle>{t.customerAndService}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {contracts.length > 0 && (
                                <div className="grid gap-2">
                                    <Label htmlFor="contract_id">
                                        {t.linkedContract}{' '}
                                        <span className="text-muted-foreground">
                                            {t.optional}
                                        </span>
                                    </Label>
                                    <Select
                                        value={form.data.contract_id}
                                        onValueChange={selectContract}
                                    >
                                        <SelectTrigger id="contract_id">
                                            <SelectValue
                                                placeholder={t.noContractOneOff}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {contracts.map((contract) => (
                                                <SelectItem
                                                    key={contract.id}
                                                    value={String(contract.id)}
                                                >
                                                    {contract.title} —{' '}
                                                    {contract.customer?.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.contract_id}
                                    />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="customer_id">
                                    {t.customer}
                                </Label>
                                <Select
                                    value={form.data.customer_id}
                                    onValueChange={selectCustomer}
                                    disabled={form.data.contract_id !== ''}
                                >
                                    <SelectTrigger id="customer_id">
                                        <SelectValue
                                            placeholder={t.selectCustomer}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {customers.map((customer) => (
                                            <SelectItem
                                                key={customer.id}
                                                value={String(customer.id)}
                                            >
                                                {customer.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.customer_id} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="service_id">{t.service}</Label>
                                <Select
                                    value={form.data.service_id}
                                    onValueChange={(value) =>
                                        form.setData('service_id', value)
                                    }
                                    disabled={form.data.contract_id !== ''}
                                >
                                    <SelectTrigger id="service_id">
                                        <SelectValue
                                            placeholder={t.selectActiveService}
                                        />
                                    </SelectTrigger>
                                    <SelectContent>
                                        {services.map((service) => (
                                            <SelectItem
                                                key={service.id}
                                                value={String(service.id)}
                                            >
                                                {service.name}
                                            </SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <InputError message={form.errors.service_id} />
                                {selectedService && (
                                    <p className="text-sm text-muted-foreground">
                                        {selectedService.default_price
                                            ? `${formatMoney(selectedService.default_price, selectedService.currency)} — `
                                            : t.noDefaultPrice}
                                        {
                                            selectedService.estimated_duration_minutes
                                        }{' '}
                                        {t.minSuffix}
                                    </p>
                                )}
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="title">{t.title}</Label>
                                <Input
                                    id="title"
                                    required
                                    value={form.data.title}
                                    onChange={(event) =>
                                        form.setData(
                                            'title',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.title} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t.scheduling}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="scheduled_start_at">
                                    {t.startDateTime}
                                </Label>
                                <Input
                                    id="scheduled_start_at"
                                    type="datetime-local"
                                    required
                                    value={form.data.scheduled_start_at}
                                    onChange={(event) =>
                                        form.setData(
                                            'scheduled_start_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError
                                    message={form.errors.scheduled_start_at}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label>{t.estimatedEndTime}</Label>
                                <p className="text-sm text-muted-foreground">
                                    {estimatedEnd
                                        ? estimatedEnd.toLocaleString('en-US', {
                                              month: 'short',
                                              day: 'numeric',
                                              year: 'numeric',
                                              hour: '2-digit',
                                              minute: '2-digit',
                                              hour12: false,
                                          })
                                        : t.selectServiceAndDate}
                                </p>
                            </div>

                            {members.length > 0 && (
                                <div className="grid gap-2">
                                    <Label htmlFor="organization_member_id">
                                        {t.teamMember}{' '}
                                        <span className="text-muted-foreground">
                                            {t.optional}
                                        </span>
                                    </Label>
                                    <Select
                                        value={
                                            form.data.organization_member_ids[0]
                                                ? String(
                                                      form.data
                                                          .organization_member_ids[0],
                                                  )
                                                : ''
                                        }
                                        onValueChange={selectSingleMember}
                                    >
                                        <SelectTrigger id="organization_member_id">
                                            <SelectValue
                                                placeholder={t.notAssignedYet}
                                            />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {members.map((member) => (
                                                <SelectItem
                                                    key={member.id}
                                                    value={String(member.id)}
                                                >
                                                    {member.user.name}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <p className="text-sm text-muted-foreground">
                                        {t.oneTeamMemberHint}
                                    </p>
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="address">
                                    {t.address}{' '}
                                    <span className="text-muted-foreground">
                                        {t.optional}
                                    </span>
                                </Label>
                                <Input
                                    id="address"
                                    value={form.data.address}
                                    onChange={(event) =>
                                        form.setData(
                                            'address',
                                            event.target.value,
                                        )
                                    }
                                    placeholder={t.whereJobTakesPlace}
                                />
                                <InputError message={form.errors.address} />
                            </div>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle>{t.additionalInfo}</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid gap-2">
                                <Label htmlFor="description">
                                    {t.notes}{' '}
                                    <span className="text-muted-foreground">
                                        {t.optional}
                                    </span>
                                </Label>
                                <Textarea
                                    id="description"
                                    value={form.data.description}
                                    onChange={(event) =>
                                        form.setData(
                                            'description',
                                            event.target.value,
                                        )
                                    }
                                />
                                <InputError message={form.errors.description} />
                            </div>
                        </CardContent>
                    </Card>

                    <div className="flex items-center gap-4">
                        <Button type="submit" disabled={form.processing}>
                            {form.processing && <Spinner />}
                            {t.createJob}
                        </Button>
                        <Button variant="ghost" type="button" asChild>
                            <Link href={index()}>{t.cancel}</Link>
                        </Button>
                    </div>
                </form>
            </div>
        </>
    );
}

AppointmentsCreate.layout = {
    breadcrumbs: [
        { title: 'Jobs', href: index() },
        { title: 'Add', href: '#' },
    ],
};
