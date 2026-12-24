import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function TermsOfService() {
    return (
        <LegalPageLayout title="Conditions d'utilisation" lastUpdated="24 décembre 2026">
            <p>
                Les présentes conditions d'utilisation (« Conditions ») régissent votre utilisation
                de ServiceFlow, exploité par Abiola Romdone Eriola (« nous », « notre »), basé à
                Porto-Novo, Bénin. En créant un compte, vous acceptez ces Conditions.
            </p>

            <h2>Le service</h2>
            <p>
                ServiceFlow est une plateforme logicielle qui aide les entreprises de nettoyage
                professionnel à organiser leurs clients, leur équipe, leurs missions, leurs
                checklists, leurs factures et leurs paiements en un seul endroit.
            </p>

            <h2>Votre compte</h2>
            <p>
                Vous êtes responsable de l'exactitude des informations que vous fournissez et de la
                sécurité de vos identifiants de connexion. Vous êtes responsable des données que
                vous et votre équipe saisissez dans ServiceFlow concernant vos propres clients et
                votre activité.
            </p>

            <h2>Abonnement, facturation et renouvellement automatique</h2>
            <ul>
                <li>
                    Les nouvelles organisations bénéficient d'un essai gratuit de 14 jours de la
                    formule choisie, disponible une seule fois par personne.
                </li>
                <li>
                    Les offres payantes (Starter, Growth, Pro) sont facturées en dollars américains
                    par Paddle.com, notre prestataire de paiement et revendeur officiel, pour une
                    période de 1, 3 ou 6 mois que vous choisissez.
                </li>
                <li>
                    Votre abonnement se renouvelle automatiquement à la fin de chaque période, au
                    prix affiché pour cette offre et cette durée à ce moment-là, jusqu'à annulation.
                </li>
                <li>
                    Vous pouvez annuler à tout moment depuis la page Facturation de votre compte.
                    L'annulation arrête les renouvellements futurs ; vous conservez l'accès pour la
                    période déjà payée.
                </li>
            </ul>
            <p>
                Consultez notre <a href="/refund-policy">politique de remboursement</a> pour savoir
                comment fonctionnent les remboursements.
            </p>

            <h2>Utilisation acceptable</h2>
            <p>
                Vous vous engagez à n'utiliser ServiceFlow qu'à des fins professionnelles légales,
                et à ne pas détourner, tenter de perturber, ou accéder sans autorisation au service
                ou à d'autres comptes.
            </p>

            <h2>Vos données</h2>
            <p>
                Vous êtes propriétaire des données professionnelles que vous saisissez dans
                ServiceFlow. Nous ne les traitons que pour vous fournir le service, comme décrit
                dans notre <a href="/privacy">politique de confidentialité</a>.
            </p>

            <h2>Disponibilité du service</h2>
            <p>
                Nous nous efforçons de maintenir ServiceFlow disponible en permanence, mais nous ne
                garantissons pas un accès ininterrompu et ne sommes pas responsables des pertes
                causées par une indisponibilité temporaire, dans toute la mesure permise par la loi.
            </p>

            <h2>Modifications de ces Conditions</h2>
            <p>
                Nous pouvons mettre à jour ces Conditions de temps à autre. Nous actualiserons alors
                la date en haut de cette page, et la poursuite de l'utilisation de ServiceFlow après
                une modification signifie que vous acceptez les Conditions mises à jour.
            </p>

            <h2>Nous contacter</h2>
            <p>
                Des questions sur ces Conditions ? Écrivez-nous à{' '}
                <a href="mailto:support@getserviceflow.shop">support@getserviceflow.shop</a>.
            </p>
        </LegalPageLayout>
    );
}
