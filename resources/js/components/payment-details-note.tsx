import { Wallet } from 'lucide-react';

export type PaymentDetails = {
    mobile_money_number: string | null;
    beneficiary_name: string | null;
    instructions: string | null;
};

/**
 * Retour terrain (2026-12-26) : partagé par 3 écrans client (offre de prix en attente, mission en
 * cours, facture impayée) — toujours le même bloc "comment payer" pour "pay directly", jamais une
 * variante par écran. N'affiche rien pour "cash to employee" : c'est à l'appelant de ne pas monter
 * ce composant dans ce cas (voir chaque page), jamais une logique de conditionnement ici.
 */
export function PaymentDetailsNote({
    details,
    title = "How you'll pay",
}: {
    details: PaymentDetails;
    title?: string;
}) {
    const hasDetails = Boolean(
        details.mobile_money_number ||
            details.beneficiary_name ||
            details.instructions,
    );

    return (
        <div className="rounded-lg bg-secondary/60 p-3 text-sm">
            <p className="flex items-center gap-1.5 font-medium text-foreground">
                <Wallet className="size-4" />
                {title}
            </p>
            {hasDetails ? (
                <div className="mt-1 space-y-0.5 text-muted-foreground">
                    {details.mobile_money_number && (
                        <p>
                            Mobile Money:{' '}
                            <span className="font-medium text-foreground">
                                {details.mobile_money_number}
                            </span>
                        </p>
                    )}
                    {details.beneficiary_name && (
                        <p>
                            Beneficiary:{' '}
                            <span className="font-medium text-foreground">
                                {details.beneficiary_name}
                            </span>
                        </p>
                    )}
                    {details.instructions && (
                        <p className="mt-1">{details.instructions}</p>
                    )}
                </div>
            ) : (
                <p className="mt-1 text-muted-foreground">
                    Please contact us to arrange payment.
                </p>
            )}
        </div>
    );
}
