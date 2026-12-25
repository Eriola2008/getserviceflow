import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function RefundPolicy() {
    return (
        <LegalPageLayout title="Refund Policy" lastUpdated="December 22, 2026">
            <p>
                We offer a 14-day money-back guarantee on every ServiceFlow
                plan. If you're not satisfied for any reason, contact us within
                14 days of your payment and we'll issue a full refund. No
                questions asked.
            </p>

            <h2>How to request a refund</h2>
            <p>
                Email{' '}
                <a href="mailto:romdoneeriola007@gmail.com">
                    romdoneeriola007@gmail.com
                </a>{' '}
                with the email address you used to sign up. We'll process your
                refund through Paddle, our payment provider, to your original
                payment method.
            </p>

            <h2>Subscription cancellation</h2>
            <p>
                Outside the 14-day refund window, you can cancel your
                subscription anytime from the Billing page in your account to
                stop future renewals. See our{' '}
                <a href="/terms">Terms of Service</a> for details.
            </p>
        </LegalPageLayout>
    );
}
