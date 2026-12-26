import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Banknote,
    Calendar,
    Camera,
    Check,
    Clock,
    Image as ImageIcon,
    Search,
    Wallet,
    X,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Spinner } from '@/components/ui/spinner';
import { Textarea } from '@/components/ui/textarea';
import { VoiceRecorder } from '@/components/voice-recorder';
import { OTHER_ICON_KEY, serviceIcon } from '@/lib/service-catalog';
import { index } from '@/routes/client/appointments';
import { store } from '@/routes/client/appointment-requests';
import type { PaymentCollectionMethodValue } from '@/types';

type ServiceOption = {
    id: number;
    name: string;
    description: string | null;
    estimated_duration_minutes: number;
    icon: string | null;
};

type Props = {
    services: ServiceOption[];
    search: string;
    preselectedServiceId: number | null;
    customerAddress: string | null;
};

const MAX_PHOTOS = 5;

const STEPS = [
    'service',
    'describe',
    'schedule',
    'payment',
    'extras',
    'review',
] as const;

type Step = (typeof STEPS)[number];

export default function ClientAppointmentRequestCreate({
    services,
    preselectedServiceId,
}: Props) {
    const [stepIndex, setStepIndex] = useState(0);
    const step: Step = STEPS[stepIndex];
    const [serviceQuery, setServiceQuery] = useState('');
    const [asap, setAsap] = useState(true);

    const form = useForm<{
        title: string;
        service_id: string;
        requested_start_at: string;
        notes: string;
        payment_collection_method: PaymentCollectionMethodValue | '';
        photos: File[];
        voice: File | null;
        voice_duration_seconds: number | null;
    }>({
        title: preselectedServiceId
            ? (services.find((s) => s.id === preselectedServiceId)?.name ?? '')
            : '',
        service_id: preselectedServiceId ? String(preselectedServiceId) : '',
        requested_start_at: '',
        notes: '',
        payment_collection_method: '',
        photos: [],
        voice: null,
        voice_duration_seconds: null,
    });

    const [otherService, setOtherService] = useState(false);

    const filteredServices = useMemo(() => {
        const needle = serviceQuery.trim().toLowerCase();

        if (needle === '') {
            return services;
        }

        return services.filter((service) =>
            service.name.toLowerCase().includes(needle),
        );
    }, [services, serviceQuery]);

    function selectService(service: ServiceOption) {
        setOtherService(false);
        form.setData((data) => ({
            ...data,
            service_id: String(service.id),
            title: service.name,
        }));
        goNext();
    }

    function selectOtherService() {
        setOtherService(true);
        form.setData((data) => ({ ...data, service_id: '', title: '' }));
        goNext();
    }

    function goNext() {
        setStepIndex((index) => Math.min(index + 1, STEPS.length - 1));
    }

    function goBack() {
        setStepIndex((index) => Math.max(index - 1, 0));
    }

    function canAdvanceFrom(current: Step): boolean {
        if (current === 'describe') {
            return form.data.title.trim() !== '';
        }

        if (current === 'payment') {
            return form.data.payment_collection_method !== '';
        }

        return true;
    }

    function addPhotos(files: FileList | null) {
        if (!files) return;

        const next = [...form.data.photos, ...Array.from(files)].slice(
            0,
            MAX_PHOTOS,
        );
        form.setData('photos', next);
    }

    function removePhoto(photoIndex: number) {
        form.setData(
            'photos',
            form.data.photos.filter((_, i) => i !== photoIndex),
        );
    }

    function handleVoiceChange(
        next: { file: File; durationSeconds: number } | null,
    ) {
        form.setData('voice', next?.file ?? null);
        form.setData('voice_duration_seconds', next?.durationSeconds ?? null);
    }

    function submit() {
        form.post(store().url, { forceFormData: true, preserveScroll: true });
    }

    const stepLabels: Record<Step, string> = {
        service: 'What do you need?',
        describe: 'Tell us more',
        schedule: 'When?',
        payment: 'How will you pay?',
        extras: 'Photo & voice note',
        review: 'Review & send',
    };

    return (
        <>
            <Head title="New service request" />

            <div className="mx-auto max-w-lg space-y-4">
                <div className="flex items-center justify-between gap-3">
                    {stepIndex > 0 ? (
                        <Button variant="ghost" size="sm" onClick={goBack}>
                            <ArrowLeft className="size-4" />
                            Back
                        </Button>
                    ) : (
                        <span />
                    )}
                    <Link
                        href={index()}
                        className="text-sm text-muted-foreground underline"
                    >
                        Cancel
                    </Link>
                </div>

                <div className="flex items-center gap-1.5">
                    {STEPS.map((candidate, i) => (
                        <span
                            key={candidate}
                            className={`h-1.5 flex-1 rounded-full ${i <= stepIndex ? 'bg-primary' : 'bg-muted'}`}
                        />
                    ))}
                </div>

                <h1 className="text-xl font-bold text-foreground sm:text-2xl">
                    {stepLabels[step]}
                </h1>

                {step === 'service' && (
                    <div className="space-y-3">
                        {services.length > 3 && (
                            <div className="relative">
                                <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                                <Input
                                    value={serviceQuery}
                                    onChange={(event) =>
                                        setServiceQuery(event.target.value)
                                    }
                                    placeholder="Search a service..."
                                    className="pl-8"
                                />
                            </div>
                        )}

                        <div className="grid grid-cols-3 gap-2">
                            {filteredServices.map((service) => {
                                const Icon = serviceIcon(service.icon);
                                const selected =
                                    !otherService &&
                                    form.data.service_id === String(service.id);

                                return (
                                    <button
                                        key={service.id}
                                        type="button"
                                        onClick={() => selectService(service)}
                                        className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center text-xs ${selected ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                                    >
                                        <Icon className="size-6 text-primary" />
                                        <span className="line-clamp-2 leading-tight">
                                            {service.name}
                                        </span>
                                    </button>
                                );
                            })}

                            <button
                                type="button"
                                onClick={selectOtherService}
                                className={`flex flex-col items-center gap-1.5 rounded-xl border border-dashed p-3 text-center text-xs ${otherService ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                                data-test="service-other"
                            >
                                {(() => {
                                    const OtherIcon =
                                        serviceIcon(OTHER_ICON_KEY);

                                    return (
                                        <OtherIcon className="size-6 text-primary" />
                                    );
                                })()}
                                <span className="leading-tight font-medium">
                                    Other service
                                </span>
                            </button>
                        </div>

                        <p className="text-center text-sm text-muted-foreground">
                            Don't see it? Tap "Other service" — nothing is
                            blocked, you can describe anything.
                        </p>
                    </div>
                )}

                {step === 'describe' && (
                    <div className="space-y-4">
                        {otherService ? (
                            <div className="grid gap-2">
                                <Label htmlFor="title">
                                    What do you want cleaned or washed?
                                </Label>
                                <Input
                                    id="title"
                                    required
                                    autoFocus
                                    maxLength={150}
                                    placeholder="e.g. Wash my bike, clean my living room curtains..."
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
                        ) : (
                            <div className="grid gap-2">
                                <Label htmlFor="title">Title</Label>
                                <Input
                                    id="title"
                                    required
                                    maxLength={150}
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
                        )}

                        <div className="grid gap-2">
                            <Label htmlFor="notes">
                                Add details{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <Textarea
                                id="notes"
                                rows={4}
                                value={form.data.notes}
                                onChange={(event) =>
                                    form.setData('notes', event.target.value)
                                }
                                placeholder="Anything we should know?"
                            />
                            <InputError message={form.errors.notes} />
                        </div>
                    </div>
                )}

                {step === 'schedule' && (
                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={() => {
                                setAsap(true);
                                form.setData('requested_start_at', '');
                            }}
                            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${asap ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                        >
                            <Clock className="size-5 text-primary" />
                            <div>
                                <p className="font-medium">
                                    As soon as possible
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    The team picks a time and confirms with you.
                                </p>
                            </div>
                            {asap && (
                                <Check className="ml-auto size-5 text-primary" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() => setAsap(false)}
                            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${!asap ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                        >
                            <Calendar className="size-5 text-primary" />
                            <div>
                                <p className="font-medium">
                                    Pick a date and time
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Tell us when you'd prefer.
                                </p>
                            </div>
                            {!asap && (
                                <Check className="ml-auto size-5 text-primary" />
                            )}
                        </button>

                        {!asap && (
                            <div className="grid gap-2 pl-1">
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
                                <InputError
                                    message={form.errors.requested_start_at}
                                />
                            </div>
                        )}
                    </div>
                )}

                {step === 'payment' && (
                    <div className="space-y-3">
                        <button
                            type="button"
                            onClick={() =>
                                form.setData(
                                    'payment_collection_method',
                                    'cash_to_employee',
                                )
                            }
                            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${form.data.payment_collection_method === 'cash_to_employee' ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                        >
                            <Banknote className="size-5 text-primary" />
                            <div>
                                <p className="font-medium">
                                    Cash to the team member
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    Pay on site, once the job is done.
                                </p>
                            </div>
                            {form.data.payment_collection_method ===
                                'cash_to_employee' && (
                                <Check className="ml-auto size-5 text-primary" />
                            )}
                        </button>

                        <button
                            type="button"
                            onClick={() =>
                                form.setData(
                                    'payment_collection_method',
                                    'pay_directly',
                                )
                            }
                            className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${form.data.payment_collection_method === 'pay_directly' ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                        >
                            <Wallet className="size-5 text-primary" />
                            <div>
                                <p className="font-medium">
                                    Pay the company directly
                                </p>
                                <p className="text-sm text-muted-foreground">
                                    The team will tell you how.
                                </p>
                            </div>
                            {form.data.payment_collection_method ===
                                'pay_directly' && (
                                <Check className="ml-auto size-5 text-primary" />
                            )}
                        </button>
                        <InputError
                            message={form.errors.payment_collection_method}
                        />
                    </div>
                )}

                {step === 'extras' && (
                    <div className="space-y-6">
                        <div className="grid gap-2">
                            <Label>
                                Voice note{' '}
                                <span className="text-muted-foreground">
                                    (optional)
                                </span>
                            </Label>
                            <VoiceRecorder
                                value={
                                    form.data.voice
                                        ? {
                                              file: form.data.voice,
                                              durationSeconds:
                                                  form.data
                                                      .voice_duration_seconds ??
                                                  0,
                                          }
                                        : null
                                }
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
                            <label
                                htmlFor="photos"
                                className="flex items-center justify-center gap-2 rounded-xl border border-dashed p-4 text-sm text-muted-foreground"
                            >
                                <Camera className="size-5" />
                                Add photos
                            </label>
                            <Input
                                id="photos"
                                type="file"
                                accept="image/*"
                                multiple
                                className="hidden"
                                disabled={form.data.photos.length >= MAX_PHOTOS}
                                onChange={(event) => {
                                    addPhotos(event.target.files);
                                    event.target.value = '';
                                }}
                            />
                            {form.data.photos.length > 0 && (
                                <ul className="flex flex-wrap gap-2">
                                    {form.data.photos.map((photo, i) => (
                                        <li
                                            key={`${photo.name}-${i}`}
                                            className="flex items-center gap-1 rounded-md border border-border bg-secondary/40 px-2 py-1 text-xs"
                                        >
                                            <ImageIcon className="size-3" />
                                            <span className="max-w-[10rem] truncate">
                                                {photo.name}
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => removePhoto(i)}
                                                className="text-muted-foreground hover:text-foreground"
                                            >
                                                <X className="size-3" />
                                            </button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <InputError message={form.errors.photos} />
                        </div>
                    </div>
                )}

                {step === 'review' && (
                    <div className="space-y-4">
                        <Card className="rounded-2xl border-border shadow-sm">
                            <CardContent className="space-y-3 p-4 text-sm">
                                <div>
                                    <p className="text-muted-foreground">
                                        Request
                                    </p>
                                    <p className="font-medium">
                                        {form.data.title}
                                    </p>
                                    {form.data.notes && (
                                        <p className="text-muted-foreground">
                                            {form.data.notes}
                                        </p>
                                    )}
                                </div>
                                <div>
                                    <p className="text-muted-foreground">
                                        When
                                    </p>
                                    <p className="font-medium">
                                        {asap || !form.data.requested_start_at
                                            ? 'As soon as possible'
                                            : new Date(
                                                  form.data.requested_start_at,
                                              ).toLocaleString()}
                                    </p>
                                </div>
                                <div>
                                    <p className="text-muted-foreground">
                                        Payment
                                    </p>
                                    <p className="font-medium">
                                        {form.data.payment_collection_method ===
                                        'cash_to_employee'
                                            ? 'Cash to the team member'
                                            : 'Pay the company directly'}
                                    </p>
                                </div>
                                {(form.data.photos.length > 0 ||
                                    form.data.voice) && (
                                    <div>
                                        <p className="text-muted-foreground">
                                            Attached
                                        </p>
                                        <p className="font-medium">
                                            {[
                                                form.data.photos.length > 0
                                                    ? `${form.data.photos.length} photo(s)`
                                                    : null,
                                                form.data.voice
                                                    ? 'a voice note'
                                                    : null,
                                            ]
                                                .filter(Boolean)
                                                .join(' and ')}
                                        </p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        <p className="text-center text-sm text-muted-foreground">
                            Send your request to the team. They'll reply with a
                            firm price. Nothing is confirmed until you accept
                            it.
                        </p>

                        <div className="space-y-2">
                            <Button
                                type="button"
                                size="lg"
                                className="h-14 w-full text-base"
                                disabled={form.processing}
                                onClick={submit}
                            >
                                {form.processing && <Spinner />}
                                Send request
                            </Button>
                            <Button
                                type="button"
                                variant="ghost"
                                size="lg"
                                className="h-14 w-full text-base"
                                asChild
                            >
                                <Link href={index()}>Cancel</Link>
                            </Button>
                        </div>
                    </div>
                )}

                {step !== 'review' && (
                    <Button
                        type="button"
                        size="lg"
                        className="h-14 w-full text-base"
                        disabled={!canAdvanceFrom(step)}
                        onClick={goNext}
                    >
                        Continue
                    </Button>
                )}
            </div>
        </>
    );
}
