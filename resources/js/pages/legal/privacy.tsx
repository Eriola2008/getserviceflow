import LegalPageLayout from '@/components/legal/legal-page-layout';

export default function PrivacyPolicy() {
    return (
        <LegalPageLayout title="Politique de confidentialité" lastUpdated="24 décembre 2026">
            <p>
                ServiceFlow (« nous », « notre ») propose un logiciel qui aide les entreprises de
                nettoyage professionnel à gérer leurs clients, leur équipe et leurs opérations
                quotidiennes. Cette politique explique quelles informations nous collectons,
                pourquoi, et comment elles sont traitées.
            </p>

            <h2>Informations que nous collectons</h2>
            <ul>
                <li>
                    <strong>Informations de compte</strong> que vous fournissez lors de votre
                    inscription : votre nom, votre adresse e-mail et votre mot de passe.
                </li>
                <li>
                    <strong>Informations sur l'organisation</strong> : le nom de votre entreprise,
                    ses coordonnées et son pays/ville, utilisés pour faire fonctionner votre compte.
                </li>
                <li>
                    <strong>Données professionnelles que vous saisissez</strong> : vos propres
                    clients, missions, checklists, factures et paiements. Ces données vous
                    appartiennent, à vous et à votre organisation — nous ne les traitons que pour
                    fournir le service, jamais pour contacter vos clients en notre nom propre ou à
                    des fins qui nous seraient propres.
                </li>
                <li>
                    <strong>Informations de paiement</strong> : nous ne voyons ni ne stockons
                    jamais les coordonnées de votre carte bancaire. Les paiements d'abonnement sont
                    entièrement gérés par Paddle.com, notre prestataire de paiement et revendeur
                    officiel, selon sa propre politique de confidentialité.
                </li>
            </ul>

            <h2>Comment nous utilisons vos informations</h2>
            <p>
                Pour fournir et exploiter le service ServiceFlow, pour vous envoyer des e-mails
                transactionnels (réinitialisation de mot de passe, confirmations de rendez-vous,
                factures, rappels d'essai/de renouvellement), et pour assurer le support client.
                Nous ne vendons vos informations personnelles à personne.
            </p>

            <h2>Stockage et sécurité des données</h2>
            <p>
                Vos données sont stockées sur une base de données gérée, séparée de notre code
                applicatif, avec un accès restreint à l'équipe ServiceFlow et protégé en transit par
                des connexions chiffrées (HTTPS/TLS). Les données de chaque organisation sont
                isolées de celles de toute autre organisation utilisant ServiceFlow.
            </p>

            <h2>Cookies</h2>
            <p>
                Nous n'utilisons que les cookies strictement nécessaires pour vous maintenir
                connecté(e) et protéger votre compte (cookies de session et de sécurité). Nous
                n'utilisons aucun cookie publicitaire ou de suivi tiers.
            </p>

            <h2>Vos droits</h2>
            <p>
                Vous pouvez accéder à vos données de compte, les corriger, les exporter ou les
                supprimer à tout moment depuis les paramètres de votre compte, ou en nous
                contactant. Si vous supprimez votre organisation, ses données sont supprimées
                définitivement, sauf lorsque nous sommes tenus de conserver certains documents
                (par exemple, des registres de facturation) à des fins légales ou comptables.
            </p>

            <h2>Modifications de cette politique</h2>
            <p>
                Nous pouvons mettre à jour cette politique de temps à autre. Nous actualiserons
                alors la date en haut de cette page.
            </p>

            <h2>Nous contacter</h2>
            <p>
                Des questions sur cette politique ou sur vos données ? Écrivez-nous à{' '}
                <a href="mailto:support@getserviceflow.shop">support@getserviceflow.shop</a>.
            </p>
        </LegalPageLayout>
    );
}
