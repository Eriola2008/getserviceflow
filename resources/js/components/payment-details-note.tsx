import { Check, Copy, Wallet } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { useAppLanguage } from '@/lib/app-i18n';

export type PaymentDetailsMethod = {
    type: 'mobile_money' | 'bank_transfer' | 'paypal';
    label: string | null;
    accountName: string | null;
    accountNumber: string | null;
    linkOrEmail: string | null;
};

export type PaymentDetails = {
    hasActiveMethod: boolean;
    cashAccepted: boolean;
    instructions: string | null;
    methods: PaymentDetailsMethod[];
};

/**
 * Refonte des moyens de réception (2026-12-28) : remplace les 9 champs à plat par la sortie de
 * `PaymentDetailsPresenter` (déjà filtrée aux moyens ACTIFS côté backend) — plusieurs comptes
 * Mobile Money possibles désormais, chacun avec son propre bouton Copier sur la valeur à
 * transférer (jamais sur le nom du titulaire, qui n'est qu'un repère pour le client). Partagé
 * par 3 écrans client (offre de prix en attente, mission en cours, facture impayée) — toujours
 * le même bloc, jamais une variante par écran. N'affiche rien pour "cash to employee" : c'est à
 * l'appelant de ne pas monter ce composant dans ce cas (voir chaque page), jamais une logique de
 * conditionnement ici.
 */
export function PaymentDetailsNote({
    details,
    title,
}: {
    details: PaymentDetails;
    title?: string;
}) {
    const { strings } = useAppLanguage();
    const t = strings.paymentDetails;
    const resolvedTitle = title ?? t.title;
    const [copiedKey, setCopiedKey] = useState<string | null>(null);

    function copy(key: string, value: string) {
        void navigator.clipboard.writeText(value);
        setCopiedKey(key);
        setTimeout(
            () => setCopiedKey((current) => (current === key ? null : current)),
            1500,
        );
    }

    const hasAnythingToShow =
        details.methods.length > 0 ||
        details.cashAccepted ||
        details.instructions;

    return (
        <div className="rounded-lg bg-secondary/60 p-3 text-sm">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Wallet className="size-4" />
                {resolvedTitle}
            </p>
            {hasAnythingToShow ? (
                <div className="mt-1 space-y-2 text-muted-foreground">
                    {details.methods.map((method, index) => {
                        const key = `method-${index}`;
                        const value =
                            method.type === 'paypal'
                                ? (method.linkOrEmail ?? '')
                                : (method.accountNumber ?? '');
                        const typeLabel =
                            method.type === 'mobile_money'
                                ? t.mobileMoney
                                : method.type === 'bank_transfer'
                                  ? t.bankTransfer
                                  : t.paypal;

                        return (
                            <div
                                key={key}
                                className="flex items-center justify-between gap-2"
                            >
                                <p>
                                    {typeLabel}
                                    {method.label
                                        ? ` (${method.label})`
                                        : ''}:{' '}
                                    <span className="font-medium text-foreground">
                                        {value}
                                    </span>
                                    {method.accountName
                                        ? ` — ${method.accountName}`
                                        : ''}
                                </p>
                                <Button
                                    type="button"
                                    variant="outline"
                                    size="sm"
                                    onClick={() => copy(key, value)}
                                >
                                    {copiedKey === key ? <Check /> : <Copy />}
                                    {copiedKey === key
                                        ? t.copiedFeedback
                                        : t.copyButton}
                                </Button>
                            </div>
                        );
                    })}
                    {details.cashAccepted && <p>{t.cashAccepted}</p>}
                    {details.instructions && (
                        <p className="mt-1">{details.instructions}</p>
                    )}
                </div>
            ) : (
                <p className="mt-1 text-muted-foreground">
                    {t.contactToArrange}
                </p>
            )}
        </div>
    );
}
