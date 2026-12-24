import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function RefundPolicy() {
    return (
        <LegalPageLayout title="Politique de remboursement" lastUpdated="24 décembre 2026">
            <p>
                Nous offrons une garantie de remboursement de 14 jours sur chaque offre
                ServiceFlow. Si vous n'êtes pas satisfait(e) pour quelque raison que ce soit,
                contactez-nous dans les 14 jours suivant votre paiement et nous vous rembourserons
                intégralement. Sans question.
            </p>

            <h2>Comment demander un remboursement</h2>
            <p>
                Écrivez à{' '}
                <a href="mailto:support@getserviceflow.shop">support@getserviceflow.shop</a>{' '}
                avec l'adresse e-mail que vous avez utilisée pour vous inscrire. Nous traiterons
                votre remboursement via Paddle, notre prestataire de paiement, sur votre moyen de
                paiement d'origine.
            </p>

            <h2>Annulation de l'abonnement</h2>
            <p>
                En dehors de la fenêtre de remboursement de 14 jours, vous pouvez annuler votre
                abonnement à tout moment depuis la page Facturation de votre compte pour arrêter
                les renouvellements futurs. Consultez nos{' '}
                <a href="/terms">conditions d'utilisation</a> pour plus de détails.
            </p>
        </LegalPageLayout>
    );
}
