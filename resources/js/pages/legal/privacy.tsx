import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function PrivacyPolicy() {
    return (
        <LegalPageLayout title="Privacy Policy" lastUpdated="December 22, 2026">
            <p>
                ServiceFlow ("we", "us", "our") provides software that helps
                professional cleaning companies manage their clients, team and
                day-to-day operations. This policy explains what information we
                collect, why, and how it's handled.
            </p>

            <h2>Information we collect</h2>
            <ul>
                <li>
                    <strong>Account information</strong> you provide when you
                    sign up: your name, email address, and password.
                </li>
                <li>
                    <strong>Organization information</strong>: your company's
                    name, contact details, and country/city, used to operate
                    your account.
                </li>
                <li>
                    <strong>Business data you enter</strong>: your own clients,
                    jobs, checklists, invoices and payments. This data belongs
                    to you and your organization — we process it only to provide
                    the service, never to contact your clients on our own behalf
                    or for any purpose of our own.
                </li>
                <li>
                    <strong>Payment information</strong>: we never see or store
                    your card details. Subscription payments are handled
                    entirely by Paddle.com, our payment provider and merchant of
                    record, under its own privacy policy.
                </li>
            </ul>

            <h2>How we use your information</h2>
            <p>
                To provide and operate the ServiceFlow service, to send you
                transactional emails (password resets, job confirmations,
                invoices, trial/renewal reminders), and to provide customer
                support. We do not sell your personal information to anyone.
            </p>

            <h2>Data storage and security</h2>
            <p>
                Your data is stored on a managed database separate from our
                application code, with access restricted to the ServiceFlow team
                and protected in transit by encrypted (HTTPS/TLS) connections.
                Each organization's data is isolated from every other
                organization using ServiceFlow.
            </p>

            <h2>Cookies</h2>
            <p>
                We use only the cookies strictly necessary to keep you signed in
                and to protect your account (session and security cookies). We
                do not use third-party advertising or tracking cookies.
            </p>

            <h2>Your rights</h2>
            <p>
                You can access, correct, export, or delete your account data at
                any time from your account settings, or by contacting us. If you
                delete your organization, its data is permanently removed,
                except where we're required to retain records (for example,
                billing records) for legal or accounting purposes.
            </p>

            <h2>Changes to this policy</h2>
            <p>
                We may update this policy from time to time. We'll update the
                date at the top of this page when we do.
            </p>

            <h2>Contact us</h2>
            <p>
                Questions about this policy or your data? Email us at{' '}
                <a href="mailto:romdoneeriola007@gmail.com">
                    romdoneeriola007@gmail.com
                </a>
                .
            </p>
        </LegalPageLayout>
    );
}
