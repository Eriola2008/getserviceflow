import { Head, Link, useForm } from '@inertiajs/react';
import {
    ArrowLeft,
    Banknote,
    Calendar,
    Camera,
    Check,
    Clock,
    Image as ImageIcon,
    Minus,
    Plus,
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
import {
    OTHER_ICON_KEY,
    serviceIcon,
    type ServiceIconKey,
    UNIVERSAL_CLEANING_CATALOG,
} from '@/lib/service-catalog';
import { index } from '@/routes/client/appointments';
import { store } from '@/routes/client/appointment-requests';
import type { PaymentCollectionMethodValue, PaymentTimingValue } from '@/types';

type Props = {
    customerAddress: string | null;
    organizationPaymentCollectionMethod: PaymentCollectionMethodValue | null;
};

type SelectedItem = {
    icon: ServiceIconKey | null;
    label: string;
    quantity: number;
    is_custom: boolean;
};

const MAX_PHOTOS = 5;
const MAX_QUANTITY = 50;

const STEPS = ['service', 'schedule', 'payment', 'extras', 'review'] as const;

type Step = (typeof STEPS)[number];

export default function ClientAppointmentRequestCreate({
    organizationPaymentCollectionMethod,
}: Props) {
    const [stepIndex, setStepIndex] = useState(0);
    const step: Step = STEPS[stepIndex];
    const [catalogQuery, setCatalogQuery] = useState('');
    const [asap, setAsap] = useState(true);

    // Catalog picks keyed by icon (icons are unique per catalog entry), plus a single
    // free-text "Other" entry — matches the explicit ask (one "Other, not in the list" tile
    // with free text), not an open-ended list of custom entries.
    const [selectedByIcon, setSelectedByIcon] = useState<
        Record<string, { label: string; quantity: number }>
    >({});
    const [otherEnabled, setOtherEnabled] = useState(false);
    const [otherLabel, setOtherLabel] = useState('');
    const [otherQuantity, setOtherQuantity] = useState(1);

    const form = useForm<{
        items: SelectedItem[];
        requested_start_at: string;
        notes: string;
        payment_collection_method: PaymentCollectionMethodValue | '';
        payment_timing: PaymentTimingValue | '';
        photos: File[];
        voice: File | null;
        voice_duration_seconds: number | null;
    }>({
        items: [],
        requested_start_at: '',
        notes: '',
        payment_collection_method: '',
        payment_timing: '',
        photos: [],
        voice: null,
        voice_duration_seconds: null,
    });

    const selectedCount =
        Object.keys(selectedByIcon).length +
        (otherEnabled && otherLabel.trim() !== '' ? 1 : 0);

    const filteredCatalog = useMemo(() => {
        const needle = catalogQuery.trim().toLowerCase();

        if (needle === '') {
            return UNIVERSAL_CLEANING_CATALOG;
        }

        return UNIVERSAL_CLEANING_CATALOG.map((category) => ({
            ...category,
            items: category.items.filter((item) =>
                item.label.toLowerCase().includes(needle),
            ),
        })).filter((category) => category.items.length > 0);
    }, [catalogQuery]);

    function toggleCatalogItem(icon: ServiceIconKey, label: string) {
        setSelectedByIcon((current) => {
            const next = { ...current };

            if (next[icon]) {
                delete next[icon];
            } else {
                next[icon] = { label, quantity: 1 };
            }

            return next;
        });
    }

    function changeCatalogQuantity(icon: string, delta: number) {
        setSelectedByIcon((current) => {
            const existing = current[icon];

            if (!existing) {
                return current;
            }

            const quantity = Math.min(
                MAX_QUANTITY,
                Math.max(1, existing.quantity + delta),
            );

            return { ...current, [icon]: { ...existing, quantity } };
        });
    }

    function removeCatalogItem(icon: string) {
        setSelectedByIcon((current) => {
            const next = { ...current };
            delete next[icon];

            return next;
        });
    }

    function buildItemsPayload(): SelectedItem[] {
        const catalogItems: SelectedItem[] = Object.entries(selectedByIcon).map(
            ([icon, { label, quantity }]) => ({
                icon: icon as ServiceIconKey,
                label,
                quantity,
                is_custom: false,
            }),
        );

        if (otherEnabled && otherLabel.trim() !== '') {
            catalogItems.push({
                icon: null,
                label: otherLabel.trim(),
                quantity: otherQuantity,
                is_custom: true,
            });
        }

        return catalogItems;
    }

    function goNext() {
        setStepIndex((index) => Math.min(index + 1, STEPS.length - 1));
    }

    function goBack() {
        setStepIndex((index) => Math.max(index - 1, 0));
    }

    function canAdvanceFrom(current: Step): boolean {
        if (current === 'service') {
            return selectedCount > 0;
        }

        if (current === 'payment') {
            const methodOk =
                organizationPaymentCollectionMethod !== null ||
                form.data.payment_collection_method !== '';

            return methodOk && form.data.payment_timing !== '';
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
        form.transform((data) => ({
            ...data,
            items: buildItemsPayload(),
        }));
        form.post(store().url, { forceFormData: true, preserveScroll: true });
    }

    const stepLabels: Record<Step, string> = {
        service: 'What do you need cleaned?',
        schedule: 'When?',
        payment: 'How will you pay?',
        extras: 'Photo, voice note & details',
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
                    <div className="space-y-4">
                        <div className="relative">
                            <Search className="absolute top-1/2 left-2.5 size-4 -translate-y-1/2 text-muted-foreground" />
                            <Input
                                value={catalogQuery}
                                onChange={(event) =>
                                    setCatalogQuery(event.target.value)
                                }
                                placeholder="Search (sofa, carpet, car...)"
                                className="pl-8"
                            />
                        </div>

                        {selectedCount > 0 && (
                            <div className="space-y-2 rounded-xl border border-border bg-secondary/30 p-3">
                                <p className="text-sm font-medium text-foreground">
                                    Selected ({selectedCount})
                                </p>
                                <ul className="space-y-2">
                                    {Object.entries(selectedByIcon).map(
                                        ([icon, { label, quantity }]) => (
                                            <li
                                                key={icon}
                                                className="flex items-center justify-between gap-2"
                                                data-test={`selected-item-${icon}`}
                                            >
                                                <span className="text-sm">
                                                    {label}
                                                </span>
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            changeCatalogQuantity(
                                                                icon,
                                                                -1,
                                                            )
                                                        }
                                                        className="flex size-7 items-center justify-center rounded-full border border-border"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="w-5 text-center text-sm font-medium">
                                                        {quantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            changeCatalogQuantity(
                                                                icon,
                                                                1,
                                                            )
                                                        }
                                                        className="flex size-7 items-center justify-center rounded-full border border-border"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            removeCatalogItem(
                                                                icon,
                                                            )
                                                        }
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        <X className="size-4" />
                                                    </button>
                                                </div>
                                            </li>
                                        ),
                                    )}
                                    {otherEnabled && (
                                        <li className="flex items-center justify-between gap-2">
                                            <span className="text-sm">
                                                {otherLabel.trim() ||
                                                    'Other (describe below)'}
                                            </span>
                                            {otherLabel.trim() !== '' && (
                                                <div className="flex items-center gap-2">
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setOtherQuantity(
                                                                (q) =>
                                                                    Math.max(
                                                                        1,
                                                                        q - 1,
                                                                    ),
                                                            )
                                                        }
                                                        className="flex size-7 items-center justify-center rounded-full border border-border"
                                                    >
                                                        <Minus className="size-3.5" />
                                                    </button>
                                                    <span className="w-5 text-center text-sm font-medium">
                                                        {otherQuantity}
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setOtherQuantity(
                                                                (q) =>
                                                                    Math.min(
                                                                        MAX_QUANTITY,
                                                                        q + 1,
                                                                    ),
                                                            )
                                                        }
                                                        className="flex size-7 items-center justify-center rounded-full border border-border"
                                                    >
                                                        <Plus className="size-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setOtherEnabled(
                                                                false,
                                                            );
                                                            setOtherLabel('');
                                                        }}
                                                        className="text-muted-foreground hover:text-foreground"
                                                    >
                                                        <X className="size-4" />
                                                    </button>
                                                </div>
                                            )}
                                        </li>
                                    )}
                                </ul>
                            </div>
                        )}

                        <div className="space-y-5">
                            {filteredCatalog.map((category) => (
                                <div key={category.name} className="space-y-2">
                                    <p className="text-sm font-medium text-muted-foreground">
                                        {category.name}
                                    </p>
                                    <div className="grid grid-cols-3 gap-2">
                                        {category.items.map((item) => {
                                            const Icon = serviceIcon(item.icon);
                                            const selected =
                                                !!selectedByIcon[item.icon];

                                            return (
                                                <button
                                                    key={item.icon}
                                                    type="button"
                                                    onClick={() =>
                                                        toggleCatalogItem(
                                                            item.icon,
                                                            item.label,
                                                        )
                                                    }
                                                    className={`flex flex-col items-center gap-1.5 rounded-xl border p-3 text-center text-xs ${selected ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                                                    data-test={`catalog-item-${item.icon}`}
                                                >
                                                    <Icon className="size-6 text-primary" />
                                                    <span className="line-clamp-2 leading-tight">
                                                        {item.label}
                                                    </span>
                                                    {selected && (
                                                        <Check className="size-3.5 text-primary" />
                                                    )}
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))}

                            {catalogQuery.trim() === '' && (
                                <div className="space-y-2">
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setOtherEnabled((v) => !v)
                                        }
                                        className={`flex w-full flex-col items-center gap-1.5 rounded-xl border border-dashed p-3 text-center text-xs ${otherEnabled ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                                        data-test="catalog-other"
                                    >
                                        {(() => {
                                            const OtherIcon =
                                                serviceIcon(OTHER_ICON_KEY);

                                            return (
                                                <OtherIcon className="size-6 text-primary" />
                                            );
                                        })()}
                                        <span className="leading-tight font-medium">
                                            Other, not in the list
                                        </span>
                                    </button>

                                    {otherEnabled && (
                                        <Input
                                            autoFocus
                                            maxLength={150}
                                            placeholder="Describe what you need cleaned..."
                                            value={otherLabel}
                                            onChange={(event) =>
                                                setOtherLabel(
                                                    event.target.value,
                                                )
                                            }
                                            data-test="catalog-other-label"
                                        />
                                    )}
                                </div>
                            )}
                        </div>

                        <p className="text-center text-sm text-muted-foreground">
                            Pick as many as you need. If the company doesn't
                            offer something you picked, they'll reply in chat
                            with a price or decline it.
                        </p>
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
                    <div className="space-y-6">
                        {organizationPaymentCollectionMethod === null && (
                            <div className="space-y-3">
                                <p className="text-sm font-medium text-muted-foreground">
                                    Who do you pay?
                                </p>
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
                                    message={
                                        form.errors.payment_collection_method
                                    }
                                />
                            </div>
                        )}

                        <div className="space-y-3">
                            <p className="text-sm font-medium text-muted-foreground">
                                When do you want to pay?
                            </p>
                            <button
                                type="button"
                                onClick={() =>
                                    form.setData(
                                        'payment_timing',
                                        'before_work',
                                    )
                                }
                                className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${form.data.payment_timing === 'before_work' ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                            >
                                <Wallet className="size-5 text-primary" />
                                <div>
                                    <p className="font-medium">
                                        Pay before the work starts
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Once the price is set, pay first and
                                        send proof. The job is scheduled as soon
                                        as we confirm your payment.
                                    </p>
                                </div>
                                {form.data.payment_timing === 'before_work' && (
                                    <Check className="ml-auto size-5 text-primary" />
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() =>
                                    form.setData(
                                        'payment_timing',
                                        'after_validation',
                                    )
                                }
                                className={`flex w-full items-center gap-3 rounded-xl border p-4 text-left ${form.data.payment_timing === 'after_validation' ? 'border-primary bg-primary/10' : 'border-border bg-card'}`}
                            >
                                <Banknote className="size-5 text-primary" />
                                <div>
                                    <p className="font-medium">
                                        Pay after the work is validated
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        The job is scheduled right away. Pay
                                        once the company reviews and validates
                                        the finished work.
                                    </p>
                                </div>
                                {form.data.payment_timing ===
                                    'after_validation' && (
                                    <Check className="ml-auto size-5 text-primary" />
                                )}
                            </button>
                            <InputError message={form.errors.payment_timing} />
                        </div>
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

                        <div className="grid gap-2">
                            <Label htmlFor="notes">
                                Anything else to add?{' '}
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

                {step === 'review' && (
                    <div className="space-y-4">
                        <Card className="rounded-2xl border-border shadow-sm">
                            <CardContent className="space-y-3 p-4 text-sm">
                                <div>
                                    <p className="text-muted-foreground">
                                        Request
                                    </p>
                                    <ul className="space-y-1">
                                        {buildItemsPayload().map((item, i) => (
                                            <li
                                                key={`${item.label}-${i}`}
                                                className="flex items-center gap-2 font-medium"
                                            >
                                                {(() => {
                                                    const Icon = serviceIcon(
                                                        item.icon ??
                                                            OTHER_ICON_KEY,
                                                    );

                                                    return (
                                                        <Icon className="size-4 text-primary" />
                                                    );
                                                })()}
                                                {item.quantity}x {item.label}
                                            </li>
                                        ))}
                                    </ul>
                                    {form.data.notes && (
                                        <p className="mt-2 text-muted-foreground">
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
                                        {(form.data.payment_collection_method ||
                                            organizationPaymentCollectionMethod) ===
                                        'cash_to_employee'
                                            ? 'Cash to the team member'
                                            : 'Pay the company directly'}
                                        {' · '}
                                        {form.data.payment_timing ===
                                        'before_work'
                                            ? 'before the work starts'
                                            : 'after validation'}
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

                        <InputError message={form.errors.items} />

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
