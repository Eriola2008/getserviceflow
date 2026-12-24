import { Head, Link } from '@inertiajs/react';
import { CheckCircle2 } from 'lucide-react';
import Heading from '@/components/heading';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { index as billingIndex } from '@/routes/billing';

type Props = {
    verified: boolean;
    plan: string | null;
};

const PLAN_LABELS: Record<string, string> = {
    starter: 'Starter',
    growth: 'Growth',
    pro: 'Pro',
};

export default function BillingSuccess({ verified, plan }: Props) {
    const planLabel = plan ? (PLAN_LABELS[plan] ?? plan) : null;

    return (
        <>
            <Head title="Paiement reçu" />

            <div className="max-w-xl space-y-6">
                <Heading
                    title="Paiement reçu"
                    description="Merci pour votre paiement"
                />

                <Card>
                    <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                        <CheckCircle2 className="size-12 text-success" />
                        <div className="space-y-2">
                            {verified ? (
                                <p className="font-medium" data-test="billing-success-verified">
                                    Paiement confirmé par Paddle — votre offre
                                    {planLabel ? ` ${planLabel}` : ''} est
                                    désormais active.
                                </p>
                            ) : (
                                <>
                                    <p className="font-medium" data-test="billing-success-pending">
                                        Paiement reçu, activation en cours...
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Votre abonnement est prolongé dès que
                                        Paddle notifie notre serveur — cela se
                                        produit généralement en quelques
                                        secondes, mais peut parfois prendre un
                                        peu plus de temps. Consultez votre page
                                        de facturation pour le statut à jour.
                                    </p>
                                </>
                            )}
                        </div>
                        <Button asChild>
                            <Link href={billingIndex()}>Retour à la facturation</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

BillingSuccess.layout = {
    breadcrumbs: [{ title: 'Facturation', href: billingIndex() }],
};
