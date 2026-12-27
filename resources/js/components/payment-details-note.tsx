import { Wallet } from 'lucide-react';

export type PaymentDetails = {
    mobile_money_number: string | null;
    mobile_money_network: string | null;
    beneficiary_name: string | null;
    bank_name: string | null;
    bank_account_name: string | null;
    bank_account_number: string | null;
    card_link: string | null;
    cash_accepted: boolean;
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
        details.bank_name ||
        details.bank_account_number ||
        details.card_link ||
        details.cash_accepted ||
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
                            Mobile Money
                            {details.mobile_money_network
                                ? ` (${details.mobile_money_network})`
                                : ''}
                            :{' '}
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
                    {details.bank_name && (
                        <p>
                            Bank transfer:{' '}
                            <span className="font-medium text-foreground">
                                {details.bank_name}
                            </span>
                            {details.bank_account_name &&
                                ` — ${details.bank_account_name}`}
                        </p>
                    )}
                    {details.bank_account_number && (
                        <p>
                            Account / IBAN:{' '}
                            <span className="font-medium text-foreground">
                                {details.bank_account_number}
                            </span>
                        </p>
                    )}
                    {details.card_link && (
                        <p>
                            Pay by card:{' '}
                            <a
                                href={details.card_link}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="font-medium text-foreground underline"
                            >
                                Open payment link
                            </a>
                        </p>
                    )}
                    {details.cash_accepted && <p>Cash is accepted.</p>}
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
