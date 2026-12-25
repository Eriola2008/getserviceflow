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

            <h2>No automatic renewal</h2>
            <p>
                Each payment is a one-time charge that extends your access by
                the period you chose (1, 3, or 6 months) — there's no
                recurring billing and nothing to cancel. Outside the 14-day
                refund window, simply don't pay again if you want your access
                to end at the close of your current period. See our{' '}
                <a href="/terms">Terms of Service</a> for details.
            </p>
        </LegalPageLayout>
    );
}
