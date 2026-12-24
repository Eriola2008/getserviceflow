import { Head, Link, useForm } from '@inertiajs/react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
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
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/client/appointments';
import { store } from '@/routes/client/appointment-requests';

type ServiceOption = {
    id: number;
    name: string;
    description: string | null;
    estimated_duration_minutes: number;
    default_price: string | null;
    currency: string;
};

type Props = {
    services: ServiceOption[];
    search: string;
    preselectedServiceId: number | null;
};

export default function ClientAppointmentRequestCreate({ services, preselectedServiceId }: Props) {
    const form = useForm({
        service_id: preselectedServiceId ? String(preselectedServiceId) : '',
        requested_start_at: '',
        notes: '',
    });

    function submit() {
        form.post(store().url, { preserveScroll: true });
    }

    return (
        <>
            <Head title="New service request" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">New service request</h1>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="p-5">
                        {services.length === 0 ? (
                            <p className="py-6 text-center text-sm text-muted-foreground">
                                No services are available to request right now. Please contact us
                                directly.
                            </p>
                        ) : (
                            <form
                                onSubmit={(event) => {
                                    event.preventDefault();
                                    submit();
                                }}
                                className="space-y-4"
                            >
                                <div className="grid gap-2">
                                    <Label htmlFor="service_id">Service</Label>
                                    <Select
                                        value={form.data.service_id}
                                        onValueChange={(value) => form.setData('service_id', value)}
                                    >
                                        <SelectTrigger id="service_id">
                                            <SelectValue placeholder="Select a service" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {services.map((service) => (
                                                <SelectItem key={service.id} value={String(service.id)}>
                                                    {service.name}
                                                    {service.default_price
                                                        ? ` — from ${formatMoney(service.default_price, service.currency)}`
                                                        : ''}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError message={form.errors.service_id} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="requested_start_at">Preferred date and time</Label>
                                    <Input
                                        id="requested_start_at"
                                        type="datetime-local"
                                        required
                                        value={form.data.requested_start_at}
                                        onChange={(event) =>
                                            form.setData('requested_start_at', event.target.value)
                                        }
                                    />
                                    <InputError message={form.errors.requested_start_at} />
                                </div>

                                <div className="grid gap-2">
                                    <Label htmlFor="notes">
                                        Notes <span className="text-muted-foreground">(optional)</span>
                                    </Label>
                                    <Textarea
                                        id="notes"
                                        value={form.data.notes}
                                        onChange={(event) => form.setData('notes', event.target.value)}
                                        placeholder="Anything we should know?"
                                    />
                                    <InputError message={form.errors.notes} />
                                </div>

                                <p className="text-sm text-muted-foreground">
                                    This sends a request to the team — they'll confirm the exact
                                    date and time with you.
                                </p>

                                <div className="flex items-center gap-4">
                                    <Button
                                        type="submit"
                                        className="bg-amber-500 text-white hover:bg-amber-600"
                                        disabled={form.processing}
                                    >
                                        {form.processing && <Spinner />}
                                        Send request
                                    </Button>
                                    <Button variant="ghost" type="button" asChild>
                                        <Link href={index()}>Cancel</Link>
                                    </Button>
                                </div>
                            </form>
                        )}
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
