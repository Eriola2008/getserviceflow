import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function TermsOfService() {
    return (
        <LegalPageLayout
            title="Terms of Service"
            lastUpdated="December 22, 2026"
        >
            <p>
                These Terms of Service ("Terms") govern your use of ServiceFlow,
                operated by ERIOLA ABIOLA ("we", "us", "our"), based in
                Porto-Novo, Benin. By creating an account, you agree to these
                Terms.
            </p>

            <h2>The service</h2>
            <p>
                ServiceFlow is a software platform that helps professional
                cleaning companies organize their clients, team, jobs,
                checklists, invoices and payments in one place.
            </p>

            <h2>Your account</h2>
            <p>
                You're responsible for the accuracy of the information you
                provide and for keeping your login credentials secure. You're
                responsible for the data you and your team enter into
                ServiceFlow about your own clients and business.
            </p>

            <h2>Subscription, billing and auto-renewal</h2>
            <ul>
                <li>
                    New organizations get a 14-day free trial of their chosen
                    plan, available once per person.
                </li>
                <li>
                    Paid plans (Starter, Growth, Pro) are billed in US Dollars
                    by Paddle.com, our payment provider and merchant of record,
                    for a 1, 3, or 6-month period that you choose.
                </li>
                <li>
                    Your subscription renews automatically at the end of each
                    period, at the price shown for that plan and duration at the
                    time, until you cancel.
                </li>
                <li>
                    You can cancel anytime from the Billing page in your
                    account. Cancelling stops future renewals; you keep access
                    for the period you've already paid for.
                </li>
            </ul>
            <p>
                See our <a href="/refund-policy">Refund Policy</a> for how
                refunds work.
            </p>

            <h2>Acceptable use</h2>
            <p>
                You agree to use ServiceFlow only for lawful business purposes,
                and not to misuse, attempt to disrupt, or gain unauthorized
                access to the service or other accounts.
            </p>

            <h2>Your data</h2>
            <p>
                You own the business data you enter into ServiceFlow. We process
                it only to provide the service to you, as described in our{' '}
                <a href="/privacy">Privacy Policy</a>.
            </p>

            <h2>Service availability</h2>
            <p>
                We aim to keep ServiceFlow available at all times, but we don't
                guarantee uninterrupted access and aren't liable for losses
                caused by temporary unavailability, to the fullest extent
                permitted by law.
            </p>

            <h2>Changes to these Terms</h2>
            <p>
                We may update these Terms from time to time. We'll update the
                date at the top of this page when we do, and continued use of
                ServiceFlow after a change means you accept the updated Terms.
            </p>

            <h2>Contact us</h2>
            <p>
                Questions about these Terms? Email us at{' '}
                <a href="mailto:romdoneeriola007@gmail.com">
                    romdoneeriola007@gmail.com
                </a>
                .
            </p>
        </LegalPageLayout>
    );
}
