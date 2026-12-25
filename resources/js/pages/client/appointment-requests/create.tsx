import { Head, Link, useForm } from '@inertiajs/react';
import { Image as ImageIcon, X } from 'lucide-react';
import { useState } from 'react';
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
import { VoiceRecorder } from '@/components/voice-recorder';
import { formatMoney } from '@/lib/currency';
import { index } from '@/routes/client/appointments';
import { store } from '@/routes/client/appointment-requests';
import type { PaymentCollectionMethodValue } from '@/types';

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
    customerAddress: string | null;
};

const MAX_PHOTOS = 5;

export default function ClientAppointmentRequestCreate({
    services,
    preselectedServiceId,
}: Props) {
    const form = useForm<{
        title: string;
        service_id: string;
        requested_start_at: string;
        notes: string;
        proposed_price: string;
        payment_collection_method: PaymentCollectionMethodValue | '';
        photos: File[];
        voice: File | null;
        voice_duration_seconds: number | null;
    }>({
        title: '',
        service_id: preselectedServiceId ? String(preselectedServiceId) : '',
        requested_start_at: '',
        notes: '',
        proposed_price: '',
        payment_collection_method: '',
        photos: [],
        voice: null,
        voice_duration_seconds: null,
    });

    function addPhotos(files: FileList | null) {
        if (!files) return;

        const next = [...form.data.photos, ...Array.from(files)].slice(
            0,
            MAX_PHOTOS,
        );
        form.setData('photos', next);
    }

    function removePhoto(index: number) {
        form.setData(
            'photos',
            form.data.photos.filter((_, i) => i !== index),
        );
    }

    const [voice, setVoice] = useState<{
        file: File;
        durationSeconds: number;
    } | null>(null);

    function handleVoiceChange(
        next: { file: File; durationSeconds: number } | null,
    ) {
        setVoice(next);
        form.setData('voice', next?.file ?? null);
        form.setData('voice_duration_seconds', next?.durationSeconds ?? null);
    }

    function submit() {
        form.post(store().url, { forceFormData: true, preserveScroll: true });
    }

    return (
        <>
            <Head title="New service request" />

            <div className="space-y-6">
                <h1 className="text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                    New service request
                </h1>

                <Card className="rounded-2xl border-border shadow-sm">
                    <CardContent className="p-5">
                        <form
                            onSubmit={(event) => {
                                event.preventDefault();
                                submit();
                            }}
                            className="space-y-4"
                        >
                            <div className="grid gap-2">
                                <Label htmlFor="title">
                                    What do you need done?
                                </Label>
                                <Input
                                    id="title"
                                    required
                                    maxLength={150}
                                    placeholder="e.g. Fix a leaking kitchen faucet"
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

                            {services.length > 0 && (
                                <div className="grid gap-2">
                                    <Label htmlFor="service_id">
                                        Closest match in our catalog{' '}
                                        <span className="text-muted-foreground">
                                            (optional)
                                        </span>
                                    </Label>
                                    <Select
                                        value={form.data.service_id}
                                        onValueChange={(value) =>
                                            form.setData('service_id', value)
                                        }
                                    >
                                        <SelectTrigger id="service_id">
                                            <SelectValue placeholder="No specific match — describe it above" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            {services.map((service) => (
                                                <SelectItem
                                                    key={service.id}
                                                    value={String(service.id)}
                                                >
                                                    {service.name}
                                                    {service.default_price
                                                        ? ` — from ${formatMoney(service.default_price, service.currency)}`
                                                        : ''}
                                                </SelectItem>
                                            ))}
                                        </SelectContent>
                                    </Select>
                                    <InputError
                                        message={form.errors.service_id}
                                    />
                                </div>
                            )}

                            <div className="grid gap-2">
                                <Label htmlFor="requested_start_at">
                                    Preferred date and time{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Input
                                    id="requested_start_at"
                                    type="datetime-local"
                                    value={form.data.requested_start_at}
                                    onChange={(event) =>
                                        form.setData(
                                            'requested_start_at',
                                            event.target.value,
                                        )
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    Leave blank for as soon as possible.
                                </p>
                                <InputError
                                    message={form.errors.requested_start_at}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="proposed_price">
                                    Your price offer{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Input
                                    id="proposed_price"
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="How much are you willing to pay?"
                                    value={form.data.proposed_price}
                                    onChange={(event) =>
                                        form.setData(
                                            'proposed_price',
                                            event.target.value,
                                        )
                                    }
                                />
                                <p className="text-xs text-muted-foreground">
                                    The team will reply with a firm price —
                                    nothing is confirmed until you accept it.
                                </p>
                                <InputError
                                    message={form.errors.proposed_price}
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="payment_collection_method">
                                    How will you pay?
                                </Label>
                                <Select
                                    value={form.data.payment_collection_method}
                                    onValueChange={(value) =>
                                        form.setData(
                                            'payment_collection_method',
                                            value as PaymentCollectionMethodValue,
                                        )
                                    }
                                >
                                    <SelectTrigger id="payment_collection_method">
                                        <SelectValue placeholder="Select how you'll pay" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="cash_to_employee">
                                            Cash to the team member on site
                                        </SelectItem>
                                        <SelectItem value="pay_directly">
                                            Pay the company directly
                                        </SelectItem>
                                    </SelectContent>
                                </Select>
                                <InputError
                                    message={
                                        form.errors.payment_collection_method
                                    }
                                />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="notes">
                                    Notes{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <Textarea
                                    id="notes"
                                    value={form.data.notes}
                                    onChange={(event) =>
                                        form.setData(
                                            'notes',
                                            event.target.value,
                                        )
                                    }
                                    placeholder="Anything we should know?"
                                />
                                <InputError message={form.errors.notes} />
                            </div>

                            <div className="grid gap-2">
                                <Label>
                                    Voice note{' '}
                                    <span className="text-muted-foreground">
                                        (optional)
                                    </span>
                                </Label>
                                <VoiceRecorder
                                    value={voice}
                                    onChange={handleVoiceChange}
                                />
                                <InputError message={form.errors.voice} />
                            </div>

                            <div className="grid gap-2">
                                <Label htmlFor="photos">
                                    Photos{' '}
                                    <span className="text-muted-foreground">
                                        (optional, up to {MAX_PHOTOS})
                                    </span>
                                </Label>
                                <Input
                                    id="photos"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    disabled={
                                        form.data.photos.length >= MAX_PHOTOS
                                    }
                                    onChange={(event) => {
                                        addPhotos(event.target.files);
                                        event.target.value = '';
                                    }}
                                />
                                {form.data.photos.length > 0 && (
                                    <ul className="flex flex-wrap gap-2">
                                        {form.data.photos.map(
                                            (photo, index) => (
                                                <li
                                                    key={`${photo.name}-${index}`}
                                                    className="flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs"
                                                >
                                                    <ImageIcon className="size-3" />
                                                    <span className="max-w-[10rem] truncate">
                                                        {photo.name}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removePhoto(index)
                                                        }
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        <X className="size-3" />
                                                    </button>
                                                </li>
                                            ),
                                        )}
                                    </ul>
                                )}
                                <InputError message={form.errors.photos} />
                            </div>

                            <p className="text-sm text-muted-foreground">
                                This sends a request to the team — they'll come
                                back with a firm price and time for you to
                                accept.
                            </p>

                            <div className="flex items-center gap-4">
                                <Button
                                    type="submit"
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
                    </CardContent>
                </Card>
            </div>
        </>
    );
}
