import { router } from '@inertiajs/react';
import { Camera } from 'lucide-react';
import { useMemo, useState } from 'react';
import InputError from '@/components/input-error';
import type { PaymentDetails } from '@/components/payment-details-note';
import { Spinner } from '@/components/ui/spinner';
import { buttonVariants } from '@/components/ui/button';
import { useAppLanguage } from '@/lib/app-i18n';
import { cn } from '@/lib/utils';
import type { PaymentMethodValue } from '@/types';

const ALL_METHODS: PaymentMethodValue[] = [
    'cash',
    'mobile_money',
    'bank_transfer',
    'card',
    'cheque',
    'other',
];

function configuredMethods(details: PaymentDetails): PaymentMethodValue[] {
    const methods: PaymentMethodValue[] = [];

    if (details.cash_accepted) {
        methods.push('cash');
    }

    if (details.mobile_money_number) {
        methods.push('mobile_money');
    }

    if (details.bank_name) {
        methods.push('bank_transfer');
    }

    if (details.card_link) {
        methods.push('card');
    }

    return methods;
}

/**
 * Flux de paiement complet (2026-12-27) : "un clic, caméra ou galerie, sans formulaire
 * compliqué" — un simple `<input type="file" accept="image/*">` (jamais `capture`, qui
 * forcerait la caméra et retirerait le choix de la galerie côté mobile) poste la preuve dès
 * que la photo est choisie. Le sélecteur de méthode disparaît entièrement quand l'organisation
 * n'a configuré qu'un seul moyen de paiement — il n'y a alors rien à choisir.
 */
export function PaymentProofOneTap({
    details,
    action,
    onSuccess,
    buttonLabel,
}: {
    details: PaymentDetails;
    action: string;
    onSuccess?: () => void;
    buttonLabel?: string;
}) {
    const { strings } = useAppLanguage();
    const t = strings.paymentOneTap;
    const resolvedButtonLabel = buttonLabel ?? t.iPaidSendProof;
    const methodLabels: Record<PaymentMethodValue, string> = {
        cash: t.cash,
        mobile_money: t.mobileMoney,
        bank_transfer: t.bankTransfer,
        cheque: t.cheque,
        card: t.card,
        other: t.other,
    };

    const pickerMethods = useMemo(() => {
        const methods = configuredMethods(details);

        return methods.length > 0 ? methods : ALL_METHODS;
    }, [details]);

    const [method, setMethod] = useState<PaymentMethodValue | ''>(
        pickerMethods.length === 1 ? pickerMethods[0] : '',
    );
    const [processing, setProcessing] = useState(false);
    const [error, setError] = useState<string | null>(null);

    function submitPhoto(file: File) {
        if (method === '') {
            setError(t.choosePaymentMethod);
            return;
        }

        setError(null);
        setProcessing(true);

        const formData = new FormData();
        formData.append('payment_method', method);
        formData.append('photo', file);

        router.post(action, formData, {
            forceFormData: true,
            preserveScroll: true,
            onSuccess: () => onSuccess?.(),
            onError: (errors) =>
                setError(Object.values(errors)[0] ?? t.somethingWentWrong),
            onFinish: () => setProcessing(false),
        });
    }

    return (
        <div className="space-y-3">
            {pickerMethods.length > 1 && (
                <div className="flex flex-wrap gap-2">
                    {pickerMethods.map((value) => (
                        <button
                            key={value}
                            type="button"
                            onClick={() => setMethod(value)}
                            className={cn(
                                'rounded-full border px-3 py-1.5 text-sm font-medium',
                                method === value
                                    ? 'border-primary bg-primary/10 text-primary'
                                    : 'border-border bg-card text-muted-foreground',
                            )}
                        >
                            {methodLabels[value]}
                        </button>
                    ))}
                </div>
            )}

            <InputError message={error ?? undefined} />

            <label
                className={cn(
                    buttonVariants({ variant: 'default' }),
                    'w-full cursor-pointer',
                    (processing || method === '') &&
                        'pointer-events-none opacity-50',
                )}
            >
                {processing ? <Spinner /> : <Camera />}
                {resolvedButtonLabel}
                <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    disabled={processing || method === ''}
                    onChange={(event) => {
                        const file = event.target.files?.[0] ?? null;
                        event.target.value = '';

                        if (file) {
                            submitPhoto(file);
                        }
                    }}
                />
            </label>
        </div>
    );
}
