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
            <Head title="Payment received" />

            <div className="max-w-xl space-y-6">
                <Heading
                    title="Payment received"
                    description="Thank you for your payment"
                />

                <Card>
                    <CardContent className="flex flex-col items-center gap-4 py-10 text-center">
                        <CheckCircle2 className="size-12 text-success" />
                        <div className="space-y-2">
                            {verified ? (
                                <p
                                    className="font-medium"
                                    data-test="billing-success-verified"
                                >
                                    Payment confirmed with Paddle — your
                                    {planLabel ? ` ${planLabel}` : ''} plan is
                                    now active.
                                </p>
                            ) : (
                                <>
                                    <p
                                        className="font-medium"
                                        data-test="billing-success-pending"
                                    >
                                        Payment received, activation in
                                        progress...
                                    </p>
                                    <p className="text-sm text-muted-foreground">
                                        Your subscription is extended as soon as
                                        Paddle notifies our server — this
                                        usually happens within a few seconds,
                                        but can occasionally take a little
                                        longer. Check your billing page for the
                                        up-to-date status.
                                    </p>
                                </>
                            )}
                        </div>
                        <Button asChild>
                            <Link href={billingIndex()}>Back to Billing</Link>
                        </Button>
                    </CardContent>
                </Card>
            </div>
        </>
    );
}

BillingSuccess.layout = {
    breadcrumbs: [{ title: 'Billing', href: billingIndex() }],
};
