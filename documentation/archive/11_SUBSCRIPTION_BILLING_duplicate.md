# 32 — SUBSCRIPTION_BILLING_AND_SAAS_MONETIZATION_SPECIFICATIONS

**Projet :** ServiceFlow  
**Document :** 32  
**Nom :** Subscription, Billing and SaaS Monetization Specifications  
**Catégorie :** SaaS Business Model, Subscription Management and Revenue Management  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Architecture :** Multi-tenant SaaS  
**Statut :** Spécifications fonctionnelles et techniques

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit intégralement le système d'abonnement, de facturation et de monétisation de ServiceFlow.

L'objectif est de permettre à ServiceFlow de fonctionner comme une véritable plateforme SaaS commerciale, dans laquelle les entreprises peuvent :

- Créer un compte.
- Choisir un abonnement.
- Bénéficier d'une période d'essai.
- Souscrire à une offre payante.
- Effectuer des paiements.
- Renouveler automatiquement leurs abonnements.
- Modifier leur formule.
- Annuler leur abonnement.
- Consulter leurs factures.
- Suivre leur consommation.
- Accéder aux fonctionnalités autorisées par leur formule.

Le système doit également permettre aux administrateurs de ServiceFlow de contrôler intégralement les offres commerciales, les abonnements, les paiements et les revenus générés par la plateforme.

# 2. ARCHITECTURE GLOBALE DU SYSTÈME

Le système de monétisation sera organisé autour de plusieurs composants indépendants.

### 2.1. Composants principaux

1. Subscription Management Engine.
2. Pricing Plans Management.
3. Billing Engine.
4. Payment Processing Engine.
5. Trial Management Engine.
6. Renewal Management Engine.
7. Subscription Entitlements Engine.
8. Resource Usage Management.
9. Invoice Management.
10. Discount and Coupon Management.
11. Revenue Analytics Engine.
12. Subscription Notification Engine.
13. SaaS Financial Administration Dashboard.

### 2.2. Principe de fonctionnement

Le fonctionnement général sera le suivant :

1. Une entreprise crée son espace ServiceFlow.
2. Elle sélectionne une formule d'abonnement.
3. Le système vérifie son éligibilité.
4. Le système initialise son abonnement.
5. Une période d'essai peut être activée.
6. À la fin de l'essai, l'entreprise peut souscrire à une formule payante.
7. Le système initialise la facturation.
8. Le paiement est transmis au prestataire de paiement.
9. Le système vérifie la confirmation du paiement.
10. Les fonctionnalités correspondantes sont activées.
11. Le système surveille les dates de renouvellement.
12. Les factures sont générées automatiquement.

**Règle fondamentale :** aucun paiement ne doit être considéré comme réussi uniquement parce que le frontend indique que l'opération a été effectuée. La confirmation doit être vérifiée côté serveur.

# 3. GESTION DES PLANS TARIFAIRES

Le système doit permettre de créer plusieurs formules commerciales.

### 3.1. Types de plans

ServiceFlow pourra proposer les formules suivantes :

**FREE PLAN**

- Accès gratuit.
- Fonctionnalités limitées.
- Nombre limité d'utilisateurs.
- Nombre limité de projets.
- Stockage limité.
- Support standard.

**STARTER PLAN**

- Destiné aux petites entreprises.
- Fonctionnalités essentielles.
- Nombre d'utilisateurs supérieur au plan gratuit.
- Gestion des projets et des tâches.
- Gestion des clients.
- Rapports standards.

**PROFESSIONAL PLAN**

- Destiné aux entreprises en croissance.
- Fonctionnalités avancées.
- Automatisations.
- Rapports avancés.
- Gestion avancée des équipes.
- Capacités de stockage supérieures.

**BUSINESS PLAN**

- Destiné aux entreprises structurées.
- Fonctionnalités professionnelles complètes.
- Gestion avancée des permissions.
- Automatisations avancées.
- Intégrations supplémentaires.
- Capacités étendues.

**ENTERPRISE PLAN**

- Destiné aux grandes organisations.
- Fonctionnalités personnalisables.
- Limites négociables.
- Gestion avancée des organisations.
- Support prioritaire.
- Conditions commerciales personnalisées.

Les noms et caractéristiques de ces formules doivent rester modifiables depuis l'administration.

### 3.2. Informations d'un plan

Chaque plan doit posséder :

- ID.
- Name.
- Slug.
- Description.
- Price.
- Currency.
- Billing Interval.
- Monthly Price.
- Annual Price.
- Trial Duration.
- Maximum Users.
- Maximum Projects.
- Maximum Clients.
- Maximum Storage.
- Maximum File Upload Size.
- Maximum Automations.
- Maximum API Requests.
- Available Features.
- Support Level.
- Display Order.
- Is Public.
- Is Active.
- Is Featured.
- Created At.
- Updated At.

### 3.3. Gestion des tarifs

Chaque plan peut posséder plusieurs tarifs :

- Monthly.
- Quarterly.
- Semi-Annual.
- Annual.
- Custom Billing.

Les tarifs doivent être indépendants des caractéristiques fonctionnelles des plans.

Cela permettra de modifier les prix sans devoir reconstruire les fonctionnalités associées.

### 3.4. Historique des prix

Toute modification tarifaire doit être enregistrée.

Les anciens abonnements ne doivent pas être automatiquement modifiés lorsqu'un administrateur change le prix d'un plan.

Les changements tarifaires doivent suivre une politique explicite :

- Applicable uniquement aux nouveaux abonnements.
- Applicable aux renouvellements futurs.
- Applicable après acceptation du client.

# 4. GESTION DES ABONNEMENTS

### 4.1. Création d'un abonnement

Un abonnement doit être associé à une entreprise.

Informations nécessaires :

- Subscription ID.
- Tenant ID.
- Plan ID.
- Price ID.
- Subscription Status.
- Start Date.
- Trial Start Date.
- Trial End Date.
- Current Period Start.
- Current Period End.
- Next Billing Date.
- Cancellation Date.
- Cancel At Period End.
- Payment Provider.
- External Subscription ID.
- Created At.
- Updated At.

### 4.2. Statuts des abonnements

Le système doit prendre en charge :

| Statut     | Description                        |
| ---------- | ---------------------------------- |
| Incomplete | Abonnement créé mais non finalisé  |
| Trialing   | Période d'essai active             |
| Active     | Abonnement actif                   |
| Past Due   | Paiement en retard                 |
| Unpaid     | Paiement non régularisé            |
| Paused     | Abonnement suspendu temporairement |
| Canceled   | Abonnement annulé                  |
| Expired    | Abonnement expiré                  |

### 4.3. Cycle de vie

Le cycle de vie d'un abonnement doit être entièrement automatisé.

Les transitions doivent être contrôlées côté backend.

Exemple :

Trialing → Active → Past Due → Active.

Autre possibilité :

Active → Cancellation Pending → Canceled.

Le système doit conserver l'historique complet de ces transitions.

# 5. GESTION DES ESSAIS GRATUITS

### 5.1. Objectif

Permettre aux entreprises de tester ServiceFlow avant de souscrire à un abonnement payant.

### 5.2. Configuration des essais

Les administrateurs doivent pouvoir définir :

- Durée de l'essai.
- Plan associé.
- Fonctionnalités accessibles.
- Limites de ressources.
- Activation automatique.
- Nécessité ou non d'un moyen de paiement.
- Possibilité de prolongation.

Exemple :

Une entreprise souscrit à un essai de 14 jours sur le plan Professional.

Elle bénéficie des fonctionnalités autorisées pendant cette période.

### 5.3. Gestion de la fin d'essai

Avant la fin de l'essai :

- Notification de bienvenue.
- Notification à J-7.
- Notification à J-3.
- Notification à J-1.
- Notification le dernier jour.

À expiration :

1. Vérifier si un abonnement payant existe.
2. Vérifier si un paiement est attendu.
3. Appliquer la politique de conversion définie.
4. Limiter les fonctionnalités si nécessaire.
5. Préserver les données de l'entreprise.

Les données ne doivent jamais être supprimées automatiquement simplement parce qu'un essai expire.

### 5.4. Prévention des abus

Le système doit pouvoir limiter :

- Les essais répétés.
- Les créations abusives de comptes.
- Les utilisations multiples d'une même entreprise pour contourner les limites.

Les contrôles doivent respecter les règles de confidentialité applicables.

# 6. GESTION DES PÉRIODES DE FACTURATION

Le système doit gérer :

- Monthly Billing.
- Quarterly Billing.
- Semi-Annual Billing.
- Annual Billing.
- Custom Billing.

Chaque abonnement possède une période de facturation clairement définie.

### 6.1. Calcul des périodes

Le système doit prendre en compte :

- Date de début.
- Date de renouvellement.
- Fuseau horaire.
- Années bissextiles.
- Mois comportant différents nombres de jours.
- Changements de formule.
- Annulations.

Les dates de facturation doivent être calculées côté serveur.

### 6.2. Proratisation

Lorsqu'un client change de formule au milieu d'une période, le système peut calculer automatiquement un ajustement proportionnel.

Exemple :

Un client passe d'un abonnement Starter à Professional en milieu de mois.

Le système calcule :

- La valeur restante de l'ancien abonnement.
- Le coût de la nouvelle formule.
- La différence éventuelle.
- Le montant à facturer.

La politique de proratisation doit être configurable.

# 7. PAIEMENTS DES ABONNEMENTS

### 7.1. Architecture des paiements

ServiceFlow doit utiliser une architecture indépendante des prestataires de paiement.

Le système doit pouvoir intégrer plusieurs fournisseurs.

Exemples de prestataires envisageables :

- Stripe.
- PayPal.
- Flutterwave.
- Paystack.
- Autres prestataires compatibles.

Le choix du prestataire doit dépendre des pays ciblés, des devises prises en charge et des capacités de paiement récurrent.

### 7.2. Méthodes de paiement

Selon les capacités du prestataire :

- Cartes bancaires.
- Paiements mobiles.
- Mobile Money.
- Portefeuilles électroniques.
- Autres moyens de paiement locaux.

### 7.3. Architecture technique

Créer une abstraction :

PaymentProviderInterface.

Chaque fournisseur devra implémenter :

- Create Customer.
- Create Payment.
- Confirm Payment.
- Create Subscription.
- Cancel Subscription.
- Refund Payment.
- Get Payment Status.
- Handle Webhooks.

### 7.4. Sécurité

Le système doit :

- Ne jamais stocker les numéros complets de cartes bancaires.
- Ne jamais stocker les codes CVV.
- Utiliser les mécanismes sécurisés des prestataires.
- Vérifier les signatures des webhooks.
- Prévenir les doubles paiements.
- Enregistrer les références des transactions.
- Utiliser des clés d'idempotence.
- Journaliser les opérations sensibles.

# 8. RENOUVELLEMENTS AUTOMATIQUES

### 8.1. Fonctionnement

À l'approche de la date de renouvellement :

1. Identifier les abonnements concernés.
2. Vérifier leur statut.
3. Calculer le montant à payer.
4. Créer une opération de facturation.
5. Demander le paiement au prestataire.
6. Vérifier la confirmation.
7. Mettre à jour l'abonnement.
8. Générer la facture.
9. Envoyer une notification.

### 8.2. Gestion des renouvellements

Le système doit prendre en charge :

- Renouvellement automatique.
- Renouvellement manuel.
- Renouvellement anticipé.
- Renouvellement après paiement tardif.

### 8.3. Idempotence

Un renouvellement ne doit jamais être facturé deux fois pour une même période.

Chaque opération doit disposer d'une référence unique.

# 9. GESTION DES ANNULATIONS

### 9.1. Types d'annulation

Deux modes doivent être disponibles :

**Annulation immédiate**

L'abonnement prend fin immédiatement, selon les conditions contractuelles applicables.

**Annulation à la fin de la période**

L'entreprise conserve ses fonctionnalités jusqu'à la fin de sa période déjà payée.

### 9.2. Processus

Lorsqu'une entreprise demande une annulation :

1. Enregistrer la demande.
2. Demander éventuellement un motif.
3. Afficher les conséquences.
4. Confirmer l'opération.
5. Mettre à jour le statut.
6. Programmer la fin de l'abonnement.
7. Envoyer une confirmation.

### 9.3. Réactivation

Un abonnement annulé mais encore dans sa période payée peut être réactivé si la politique commerciale le permet.

Le système doit conserver l'historique des annulations et réactivations.

# 10. MISE À NIVEAU ET RÉTROGRADATION

### 10.1. Upgrade

Lorsqu'une entreprise passe à une formule supérieure :

- Vérifier la disponibilité du plan.
- Calculer les éventuels ajustements.
- Mettre à jour les droits d'accès.
- Enregistrer la modification.
- Envoyer une confirmation.

### 10.2. Downgrade

Lorsqu'une entreprise passe à une formule inférieure :

- Vérifier les limites du nouveau plan.
- Identifier les ressources dépassant les nouvelles limites.
- Prévenir le client.
- Programmer éventuellement le changement à la fin de la période.
- Appliquer les nouvelles permissions.

Les données existantes ne doivent pas être supprimées automatiquement lors d'une rétrogradation.

Exemple :

Une entreprise possède 20 utilisateurs et passe à un plan limité à 10 utilisateurs.

Le système doit signaler le dépassement et empêcher, selon la politique définie, l'ajout de nouveaux utilisateurs.

Il ne doit pas supprimer arbitrairement les comptes existants.

# 11. GESTION DES FONCTIONNALITÉS PAR ABONNEMENT

### 11.1. Feature Entitlements Engine

Créer un moteur centralisé permettant de contrôler les fonctionnalités accessibles selon le plan.

Chaque fonctionnalité doit posséder :

- Feature ID.
- Name.
- Slug.
- Description.
- Module.
- Is Active.
- Configuration.

### 11.2. Exemples de fonctionnalités contrôlées

| Fonctionnalité       | Free    | Starter  | Professional | Business |
| -------------------- | ------- | -------- | ------------ | -------- |
| Gestion des clients  | Oui     | Oui      | Oui          | Oui      |
| Gestion des projets  | Limitée | Oui      | Oui          | Oui      |
| Gestion des tâches   | Oui     | Oui      | Oui          | Oui      |
| Automatisations      | Non     | Limitée  | Oui          | Avancée  |
| Rapports avancés     | Non     | Non      | Oui          | Oui      |
| API Access           | Non     | Limité   | Oui          | Oui      |
| Intégrations         | Non     | Limitées | Oui          | Avancées |
| Permissions avancées | Non     | Non      | Oui          | Oui      |

Cette matrice doit être entièrement configurable.

### 11.3. Contrôle des fonctionnalités

Le contrôle doit être réalisé :

- Dans le backend Laravel.
- Dans les API.
- Dans les interfaces PWA.
- Lors des opérations sensibles.

Masquer un bouton dans le frontend ne constitue jamais une protection suffisante.

# 12. LIMITATION DES RESSOURCES

Chaque plan doit définir des quotas.

### 12.1. Ressources concernées

- Nombre d'utilisateurs.
- Nombre de clients.
- Nombre de projets.
- Nombre de tâches.
- Espace de stockage.
- Nombre d'automatisations.
- Nombre d'intégrations.
- Nombre d'appels API.
- Nombre de fichiers.
- Volume de notifications.

### 12.2. Resource Usage Engine

Créer un moteur centralisé permettant de suivre la consommation.

Exemple :

Entreprise A :

- Plan : Starter.
- Utilisateurs autorisés : 5.
- Utilisateurs utilisés : 4.
- Stockage autorisé : 5 Go.
- Stockage utilisé : 3 Go.

### 12.3. Gestion des dépassements

Selon les ressources :

- Bloquer les nouvelles créations.
- Envoyer un avertissement.
- Proposer une mise à niveau.
- Autoriser un dépassement temporaire.
- Facturer un supplément si cette option existe.

Les limites doivent être contrôlées de manière atomique afin d'éviter les dépassements provoqués par des requêtes simultanées.

# 13. FACTURES SAAS

### 13.1. Génération des factures

Le système doit générer automatiquement une facture pour chaque opération facturable.

Informations :

- Invoice Number.
- Invoice ID.
- Company Name.
- Billing Address.
- Tax Information.
- Subscription Reference.
- Billing Period.
- Invoice Date.
- Due Date.
- Subtotal.
- Discount.
- Tax.
- Total.
- Currency.
- Payment Status.

### 13.2. Statuts des factures

- Draft.
- Open.
- Pending.
- Paid.
- Partially Paid.
- Overdue.
- Void.
- Uncollectible.

### 13.3. Documents

Les factures doivent pouvoir être :

- Consultées.
- Téléchargées en PDF.
- Envoyées par e-mail.
- Archivées.
- Retrouvées dans l'historique.

Les numéros de factures doivent être uniques.

Les factures finalisées ne doivent pas être modifiées silencieusement. Toute correction doit suivre un mécanisme de régularisation approprié.

# 14. GESTION DES PAIEMENTS ÉCHOUÉS

### 14.1. Causes possibles

- Solde insuffisant.
- Carte expirée.
- Paiement refusé.
- Erreur du prestataire.
- Moyen de paiement indisponible.
- Problème de réseau.

### 14.2. Gestion automatique

Lorsqu'un paiement échoue :

1. Enregistrer l'échec.
2. Identifier sa cause.
3. Notifier l'entreprise.
4. Programmer une nouvelle tentative si autorisée.
5. Mettre à jour le statut de facturation.
6. Surveiller la régularisation.

### 14.3. Historique

Chaque tentative doit être enregistrée avec :

- Transaction ID.
- Subscription ID.
- Payment Provider.
- Amount.
- Currency.
- Attempt Number.
- Failure Reason.
- Attempt Date.
- Status.

# 15. GESTION DES PÉRIODES DE GRÂCE

### 15.1. Objectif

Permettre à une entreprise de conserver temporairement l'accès à ServiceFlow après un problème de paiement.

### 15.2. Configuration

L'administrateur peut définir :

- Durée de grâce.
- Nombre de tentatives.
- Intervalle entre tentatives.
- Fonctionnalités conservées.
- Date de suspension.

### 15.3. Exemple

Un abonnement arrive à échéance.

Le paiement échoue.

Le système :

1. Passe l'abonnement en Past Due.
2. Envoie une notification.
3. Active une période de grâce de 7 jours si cette politique est configurée.
4. Autorise la régularisation.
5. Suspend éventuellement certaines fonctionnalités après expiration.

La période de grâce ne doit pas être confondue avec une période d'essai gratuite.

# 16. COUPONS ET RÉDUCTIONS

### 16.1. Gestion des coupons

Les administrateurs doivent pouvoir créer des coupons.

Informations :

- Coupon ID.
- Coupon Code.
- Discount Type.
- Discount Value.
- Currency.
- Start Date.
- Expiration Date.
- Usage Limit.
- Usage Per Customer.
- Applicable Plans.
- Minimum Purchase.
- Is Active.

### 16.2. Types de réductions

- Pourcentage.
- Montant fixe.
- Premier mois gratuit.
- Réduction annuelle.
- Réduction limitée dans le temps.

### 16.3. Conditions

Un coupon peut être :

- Valable pour tous les plans.
- Valable pour certains plans.
- Réservé aux nouveaux clients.
- Réservé aux clients existants.
- Limité à une seule utilisation.

### 16.4. Validation

Avant toute application, le système doit vérifier :

- La validité du code.
- La période de validité.
- Les limites d'utilisation.
- L'éligibilité du plan.
- Les conditions commerciales.

# 17. CODES PROMOTIONNELS

Les codes promotionnels doivent permettre de mener des campagnes commerciales.

Fonctionnalités :

- Création de campagnes.
- Génération de codes.
- Codes individuels.
- Codes publics.
- Codes partenaires.
- Codes affiliés.
- Suivi des utilisations.
- Suivi des conversions.
- Analyse des revenus générés.

Chaque utilisation doit être traçable.

# 18. GESTION DU MRR ET ARR

Le système doit intégrer des indicateurs de performance financière.

### 18.1. Monthly Recurring Revenue (MRR)

Le MRR représente les revenus récurrents mensuels normalisés des abonnements actifs.

Il doit être calculé à partir des abonnements récurrents, selon une méthodologie documentée.

### 18.2. Annual Recurring Revenue (ARR)

L'ARR représente la valeur annuelle normalisée des revenus récurrents.

Formule simplifiée :

ARR = MRR × 12.

### 18.3. Indicateurs complémentaires

- New MRR.
- Expansion MRR.
- Contraction MRR.
- Churned MRR.
- Net New MRR.
- Total Revenue.
- Average Revenue Per Account.
- Customer Lifetime Value.
- Customer Churn Rate.
- Revenue Churn Rate.

### 18.4. Historisation

Les indicateurs financiers doivent être historisés afin de permettre les comparaisons :

- Quotidiennes.
- Hebdomadaires.
- Mensuelles.
- Trimestrielles.
- Annuelles.

Les montants provenant de différentes devises doivent être convertis selon des taux de change historisés et une méthode de conversion documentée.

# 19. GESTION DES CONVERSIONS D'ESSAI

Le système doit suivre le parcours commercial des entreprises.

Indicateurs :

- Nombre d'essais commencés.
- Nombre d'essais actifs.
- Nombre d'essais expirés.
- Nombre d'essais convertis.
- Nombre d'essais non convertis.
- Taux de conversion.
- Durée moyenne avant conversion.
- Revenu généré par les conversions.

Formule :

Trial Conversion Rate = (Nombre d'essais convertis / Nombre d'essais terminés) × 100.

Le système doit permettre de filtrer les conversions par période et par plan.

# 20. GESTION DES COMPTES SUSPENDUS

### 20.1. Causes de suspension

- Paiement non régularisé.
- Abonnement expiré.
- Dépassement de certaines conditions contractuelles.
- Suspension administrative.
- Fraude confirmée.
- Demande du client.

### 20.2. Types de suspension

- Billing Suspension.
- Administrative Suspension.
- Temporary Suspension.
- Permanent Account Closure.

### 20.3. Conséquences

Lorsqu'une entreprise est suspendue :

- Bloquer les accès concernés.
- Conserver ses données.
- Afficher un message explicatif.
- Permettre la régularisation lorsque possible.
- Notifier les administrateurs concernés.

Une suspension financière ne doit pas entraîner une suppression automatique des données.

### 20.4. Réactivation

Après régularisation :

1. Vérifier le paiement.
2. Vérifier le statut de l'abonnement.
3. Réactiver les droits d'accès.
4. Restaurer les fonctionnalités autorisées.
5. Enregistrer l'opération.

# 21. TABLEAU DE BORD FINANCIER ADMINISTRATEUR

Créer un tableau de bord centralisé pour les administrateurs de ServiceFlow.

### 21.1. Indicateurs principaux

- Total Revenue.
- MRR.
- ARR.
- Active Subscriptions.
- Trial Subscriptions.
- Past Due Subscriptions.
- Canceled Subscriptions.
- Total Customers.
- Paying Customers.
- Trial Conversion Rate.
- Monthly Churn Rate.

### 21.2. Graphiques

- Évolution du MRR.
- Évolution de l'ARR.
- Revenus mensuels.
- Nouveaux abonnements.
- Annulations.
- Conversions des essais.
- Répartition des abonnements par plan.
- Répartition des revenus par devise.

### 21.3. Gestion financière

Les administrateurs doivent pouvoir :

- Consulter les transactions.
- Rechercher une entreprise.
- Consulter ses abonnements.
- Consulter ses factures.
- Identifier les paiements échoués.
- Examiner les remboursements.
- Exporter les rapports.
- Consulter les historiques financiers.

### 21.4. Permissions

L'accès au tableau de bord financier doit être réservé aux rôles autorisés.

Prévoir des permissions distinctes pour :

- Consulter les revenus.
- Gérer les plans.
- Modifier les tarifs.
- Consulter les paiements.
- Effectuer des remboursements.
- Gérer les coupons.
- Gérer les abonnements.

# 22. ESPACE ABONNEMENT DE L'ENTREPRISE

Chaque entreprise doit disposer d'un espace dédié à la gestion de son abonnement.

### 22.1. Page Overview

Afficher :

- Plan actuel.
- Statut.
- Date de renouvellement.
- Montant du prochain paiement.
- Nombre d'utilisateurs.
- Consommation du stockage.
- Fonctionnalités disponibles.

### 22.2. Page Plans & Pricing

Permettre de :

- Consulter les plans.
- Comparer les fonctionnalités.
- Changer de plan.
- Consulter les tarifs.
- Sélectionner une période de facturation.

### 22.3. Page Billing History

Afficher :

- Historique des paiements.
- Historique des factures.
- Transactions.
- Statuts des paiements.

### 22.4. Page Payment Methods

Permettre de :

- Consulter les moyens de paiement enregistrés auprès du prestataire.
- Ajouter un moyen de paiement.
- Modifier un moyen de paiement.
- Définir un moyen de paiement principal.
- Supprimer un moyen de paiement lorsque cela est autorisé.

### 22.5. Page Usage

Afficher la consommation :

- Utilisateurs.
- Projets.
- Clients.
- Stockage.
- Automatisations.
- Appels API.

# 23. NOTIFICATIONS DE FACTURATION

Le système doit intégrer les événements de notification suivants :

- Subscription Created.
- Trial Started.
- Trial Ending Soon.
- Trial Expired.
- Payment Successful.
- Payment Failed.
- Invoice Generated.
- Invoice Overdue.
- Subscription Renewed.
- Subscription Canceled.
- Subscription Upgraded.
- Subscription Downgraded.
- Usage Limit Approaching.
- Usage Limit Reached.
- Account Suspended.
- Account Reactivated.

Canaux :

- Notifications internes.
- E-mail.
- Notifications PWA lorsque disponibles.

Les notifications doivent être configurables.

# 24. ARCHITECTURE DE LA BASE DE DONNÉES

Les tables principales recommandées sont :

### Plans

`subscription_plans`

### Tarifs

`subscription_prices`

### Fonctionnalités

`subscription_features`

### Fonctionnalités des plans

`plan_features`

### Abonnements

`subscriptions`

### Historique des abonnements

`subscription_histories`

### Essais gratuits

`subscription_trials`

### Factures

`saas_invoices`

### Lignes de factures

`saas_invoice_items`

### Paiements

`saas_payments`

### Tentatives de paiement

`payment_attempts`

### Moyens de paiement

`payment_methods`

### Prestataires de paiement

`payment_providers`

### Transactions

`payment_transactions`

### Remboursements

`payment_refunds`

### Coupons

`coupons`

### Utilisation des coupons

`coupon_redemptions`

### Campagnes promotionnelles

`promotional_campaigns`

### Codes promotionnels

`promotional_codes`

### Utilisation des ressources

`subscription_usage`

### Historique des consommations

`subscription_usage_logs`

### Périodes de grâce

`subscription_grace_periods`

### Événements de facturation

`billing_events`

### Historique des revenus

`revenue_snapshots`

### Paramètres de facturation

`billing_settings`

### Taxes

`tax_rates`

### Adresses de facturation

`billing_addresses`

Les relations entre ces tables doivent respecter l'architecture multi-tenant de ServiceFlow.

Les données financières doivent être isolées et protégées.

# 25. ARCHITECTURE LARAVEL

Organiser le code selon des responsabilités distinctes.

### Models

- SubscriptionPlan.
- SubscriptionPrice.
- Subscription.
- SubscriptionFeature.
- SubscriptionTrial.
- SaasInvoice.
- SaasInvoiceItem.
- SaasPayment.
- PaymentAttempt.
- PaymentMethod.
- PaymentTransaction.
- PaymentRefund.
- Coupon.
- CouponRedemption.
- SubscriptionUsage.
- BillingEvent.
- RevenueSnapshot.

### Services

- SubscriptionService.
- SubscriptionPlanService.
- BillingService.
- PaymentService.
- PaymentProviderService.
- TrialService.
- RenewalService.
- InvoiceService.
- CouponService.
- SubscriptionUsageService.
- SubscriptionFeatureService.
- SubscriptionLimitService.
- RevenueAnalyticsService.
- SubscriptionCancellationService.

### Jobs

- ProcessSubscriptionRenewalsJob.
- ProcessTrialExpirationJob.
- ProcessFailedPaymentsJob.
- GenerateSubscriptionInvoicesJob.
- CheckSubscriptionUsageJob.
- ProcessSubscriptionSuspensionsJob.
- CalculateRevenueMetricsJob.
- SendBillingNotificationsJob.

### Events

- SubscriptionCreated.
- SubscriptionActivated.
- SubscriptionRenewed.
- SubscriptionCanceled.
- SubscriptionExpired.
- PaymentSucceeded.
- PaymentFailed.
- InvoiceCreated.
- TrialStarted.
- TrialExpired.
- SubscriptionUpgraded.
- SubscriptionDowngraded.

### Listeners

Chaque événement doit déclencher les traitements nécessaires sans mélanger les responsabilités métier.

### Middleware

Créer notamment :

- EnsureActiveSubscription.
- EnsureSubscriptionFeature.
- EnsureSubscriptionLimit.
- EnsureBillingAccess.

Le middleware ne doit pas remplacer les contrôles métier dans les services concernés.

# 26. API ENDPOINTS

Préfixe :

`/api/v1/`

### Plans

- GET `/subscription/plans`
- GET `/subscription/plans/{id}`
- GET `/subscription/pricing`

### Abonnements

- GET `/subscription`
- POST `/subscription/checkout`
- POST `/subscription/change-plan`
- POST `/subscription/cancel`
- POST `/subscription/reactivate`
- GET `/subscription/history`

### Essais

- GET `/subscription/trial`
- POST `/subscription/trial/start`

### Facturation

- GET `/billing/invoices`
- GET `/billing/invoices/{id}`
- GET `/billing/invoices/{id}/download`
- GET `/billing/history`

### Paiements

- POST `/billing/payment-intent`
- GET `/billing/payments`
- GET `/billing/payments/{id}`

### Coupons

- POST `/billing/coupons/validate`
- GET `/billing/coupons`

### Utilisation

- GET `/subscription/usage`
- GET `/subscription/limits`
- GET `/subscription/features`

### Webhooks

- POST `/webhooks/payments/{provider}`

Les routes sensibles doivent être protégées par authentification, autorisations, validation des données et vérification des signatures lorsque nécessaire.

# 27. AUTOMATISATIONS ET TÂCHES PLANIFIÉES

Utiliser Laravel Scheduler et Laravel Queues.

Automatisations recommandées :

| Tâche                              | Fréquence                         |
| ---------------------------------- | --------------------------------- |
| Vérification des renouvellements   | Quotidienne                       |
| Vérification des essais            | Quotidienne                       |
| Vérification des paiements échoués | Selon politique                   |
| Vérification des périodes de grâce | Quotidienne                       |
| Contrôle des limites               | Selon événement et périodiquement |
| Calcul du MRR                      | Quotidienne                       |
| Calcul de l'ARR                    | Quotidienne                       |
| Génération des rapports            | Quotidienne ou mensuelle          |
| Notifications de renouvellement    | Selon échéance                    |

Les traitements financiers doivent être idempotents et résistants aux interruptions.

# 28. SÉCURITÉ ET PROTECTION DES DONNÉES

Le système doit intégrer :

- Authentification sécurisée.
- Autorisations par rôle.
- Isolation multi-tenant.
- Validation serveur.
- Protection CSRF lorsque applicable.
- Vérification des webhooks.
- Journalisation des paiements.
- Protection contre les doubles transactions.
- Chiffrement des informations sensibles.
- Protection des clés API.
- Gestion sécurisée des secrets.
- Contrôle des accès administrateurs.

Les opérations de remboursement, de modification tarifaire et de gestion financière doivent être auditées.

# 29. GESTION DES DEVISES ET DES TAXES

ServiceFlow doit prévoir une architecture compatible avec plusieurs devises.

Chaque prix doit posséder une devise explicitement définie.

Exemples :

- USD.
- EUR.
- XOF.
- XAF.

Le système doit éviter les conversions implicites.

Les conversions doivent utiliser des taux de change historisés.

La gestion fiscale doit permettre de configurer :

- Pays.
- Région.
- Taux de taxation.
- Type de taxe.
- Numéro fiscal.
- Exonération.
- Règles applicables.

Les taxes doivent être calculées selon les règles applicables à l'entreprise et au marché concerné.

# 30. GESTION DES REMBOURSEMENTS

Le système doit permettre de gérer les demandes de remboursement.

Fonctionnalités :

- Demande de remboursement.
- Validation administrative.
- Refus motivé.
- Remboursement total.
- Remboursement partiel.
- Historique des remboursements.
- Notification au client.

Un remboursement ne doit pas être considéré comme effectué avant confirmation du prestataire de paiement.

Les remboursements doivent être associés à leurs transactions d'origine.

# 31. GESTION DES ÉCHECS TECHNIQUES

Le système doit anticiper :

- Indisponibilité du prestataire.
- Webhook reçu plusieurs fois.
- Webhook reçu en retard.
- Réponse réseau interrompue.
- Paiement confirmé mais réponse frontend perdue.
- Échec de génération d'une facture.
- Échec d'une tâche planifiée.
- Incohérence entre ServiceFlow et le prestataire.

Prévoir un mécanisme de réconciliation périodique.

Le système doit pouvoir retrouver l'état réel d'une transaction auprès du prestataire et corriger les incohérences sans générer de double facturation.

# 32. EXPÉRIENCE UTILISATEUR ET DESIGN PWA

L'interface doit être responsive.

Les pages principales doivent être :

1. Pricing Plans.
2. Plan Comparison.
3. Subscription Checkout.
4. Payment Processing.
5. Payment Success.
6. Payment Failed.
7. Subscription Overview.
8. Billing History.
9. Invoice Details.
10. Payment Methods.
11. Usage & Limits.
12. Upgrade Subscription.
13. Downgrade Subscription.
14. Cancel Subscription.

L'interface doit afficher clairement :

- Le prix.
- La devise.
- La périodicité.
- Les taxes applicables.
- Les réductions.
- Le montant final.
- La date du prochain paiement.
- Les conditions d'annulation.

Les états de chargement, d'erreur et de confirmation doivent être clairement identifiables.

# 33. TESTS ET VALIDATION

Prévoir des tests automatisés couvrant :

### Plans

- Création d'un plan.
- Modification d'un plan.
- Désactivation d'un plan.
- Modification des tarifs.

### Abonnements

- Création.
- Activation.
- Renouvellement.
- Annulation.
- Réactivation.
- Upgrade.
- Downgrade.

### Paiements

- Paiement réussi.
- Paiement échoué.
- Paiement dupliqué.
- Webhook invalide.
- Webhook reçu plusieurs fois.
- Remboursement.

### Essais

- Démarrage.
- Expiration.
- Conversion.
- Prolongation.

### Limites

- Dépassement du nombre d'utilisateurs.
- Dépassement du stockage.
- Dépassement des quotas.
- Blocage des fonctionnalités non autorisées.

### Sécurité

- Isolation des entreprises.
- Protection des factures.
- Contrôle des permissions.
- Protection des endpoints.
- Protection contre les doubles paiements.

# 34. EXIGENCES DE PERFORMANCE ET DE FIABILITÉ

Le système doit être capable de gérer une augmentation progressive du nombre d'entreprises et d'abonnements.

Exigences :

- Utilisation des index SQL appropriés.
- Mise en cache des informations tarifaires.
- Traitement asynchrone des opérations non immédiates.
- Pagination des historiques.
- Optimisation des calculs de consommation.
- Isolation des traitements financiers.
- Surveillance des tâches planifiées.
- Journalisation des erreurs.
- Sauvegarde des données financières.

Les informations critiques liées aux paiements doivent rester cohérentes même en cas d'indisponibilité temporaire du système.

# 35. CRITÈRES D'ACCEPTATION FINAUX

Le document sera considéré comme correctement implémenté lorsque :

1. Les administrateurs peuvent créer et gérer les plans.
2. Les entreprises peuvent choisir un abonnement.
3. Les essais gratuits fonctionnent.
4. Les abonnements sont correctement enregistrés.
5. Les paiements sont sécurisés.
6. Les renouvellements fonctionnent automatiquement.
7. Les annulations sont prises en charge.
8. Les changements de formule sont opérationnels.
9. Les fonctionnalités sont contrôlées selon les plans.
10. Les quotas sont correctement appliqués.
11. Les factures sont générées automatiquement.
12. Les paiements échoués sont traités.
13. Les périodes de grâce fonctionnent.
14. Les coupons sont opérationnels.
15. Les promotions sont traçables.
16. Le MRR et l'ARR sont calculés.
17. Les conversions d'essai sont suivies.
18. Les comptes suspendus peuvent être réactivés.
19. Le tableau de bord financier est opérationnel.
20. Les opérations financières sont auditables.
21. Les données sont isolées entre les entreprises.
22. Les webhooks sont sécurisés.
23. Les mécanismes de réconciliation fonctionnent.
24. Les factures sont téléchargeables.
25. Le système fonctionne correctement sur la PWA.

---

# 36. PRINCIPES ARCHITECTURAUX NON NÉGOCIABLES

Les principes suivants doivent être respectés durant tout le développement.

**1. Séparation des responsabilités**

La gestion des abonnements, la facturation et le traitement des paiements doivent être des composants distincts.

**2. Indépendance des prestataires**

ServiceFlow ne doit pas dépendre exclusivement d'un prestataire de paiement.

**3. Sécurité financière**

Aucune opération financière ne doit dépendre uniquement d'une confirmation frontend.

**4. Contrôle centralisé des fonctionnalités**

Toutes les permissions liées aux abonnements doivent passer par un moteur centralisé.

**5. Protection des données**

Une annulation ou une suspension ne doit pas entraîner une suppression automatique des données.

**6. Traçabilité**

Toutes les opérations financières importantes doivent être historisées.

**7. Évolutivité**

L'architecture doit permettre d'ajouter de nouveaux plans, devises, prestataires et fonctionnalités sans reconstruction majeure.

**8. Cohérence multi-tenant**

Chaque entreprise doit posséder ses propres informations d'abonnement, de facturation et de consommation.

**9. Fiabilité des transactions**

Les opérations de paiement et de renouvellement doivent être idempotentes et réconciliables.

**10. Flexibilité commerciale**

L'administration doit pouvoir faire évoluer les prix, les plans, les réductions et les politiques d'abonnement sans intervention technique systématique.

---

# FIN DU DOCUMENT 32

**SUBSCRIPTION_BILLING_AND_SAAS_MONETIZATION_SPECIFICATIONS**

Ce document constitue la référence fonctionnelle et technique du système de monétisation de ServiceFlow.

---

## Décisions stratégiques importantes pour ServiceFlow

Je recommande de retenir cinq décisions pour éviter des problèmes architecturaux lors du développement :

| Élément                      | Décision recommandée                 |
| ---------------------------- | ------------------------------------ |
| Architecture de paiement     | Multi-provider                       |
| Gestion des abonnements      | Centralisée dans Laravel             |
| Contrôle des fonctionnalités | Feature Entitlements Engine          |
| Gestion des quotas           | Resource Usage Engine                |
| Gestion financière           | Facturation et transactions séparées |

**Une précision importante :** il faudra distinguer les revenus récurrents (MRR/ARR), les paiements réellement encaissés et les factures émises. Ce sont trois informations financières différentes.

## PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant **32 grands documents de spécifications pour ServiceFlow**.

Je recommande de passer au :
