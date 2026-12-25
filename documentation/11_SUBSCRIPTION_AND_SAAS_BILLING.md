# 11 — SUBSCRIPTION AND SAAS BILLING

> **Portée :** V3+ (différé après le pilote, D9)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Ce document fusionne le contenu du document source 16 (base retenue) ; le doublon étendu (ex-document 32) est conservé intégralement dans `archive/11_SUBSCRIPTION_BILLING_duplicate.md` pour référence future si des éléments complémentaires s'avèrent utiles au moment de l'implémentation réelle (V3+). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 16 — SUBSCRIPTION_AND_SAAS_BILLING_SPECIFICATIONS)_

**Projet :** ServiceFlow  
**Type :** Spécifications fonctionnelles et techniques  
**Version :** 1.0  
**Statut :** Document de référence  
**Architecture :** Laravel API + PWA  
**Base de données :** PostgreSQL 16+ (décision définitive, voir `02_TECHNICAL_ARCHITECTURE.md`)  
**Modèle économique :** SaaS par abonnement  
**Gestion des paiements :** Passerelles de paiement externes

---

# 1. OBJECTIFS DU MODULE

Le module Subscription & SaaS Billing doit permettre à ServiceFlow de commercialiser ses services sous forme d'abonnements.

Il doit notamment permettre :

- De proposer plusieurs formules commerciales.
- De gérer les abonnements des entreprises.
- De facturer automatiquement les abonnements.
- De gérer les renouvellements.
- De contrôler les accès selon la formule souscrite.
- De gérer les essais gratuits.
- De gérer les paiements échoués.
- De gérer les suspensions et réactivations.
- De gérer les coupons promotionnels.
- De suivre les revenus de ServiceFlow.
- De permettre au Super Admin de contrôler l'ensemble du système.

Le système doit être automatisé autant que possible.

---

# 2. PRINCIPES ARCHITECTURAUX

## 2.1 Séparation des systèmes financiers

ServiceFlow possède deux systèmes financiers totalement indépendants.

### Système A : Paiements des clients des entreprises

Exemple :

Un client prend rendez-vous dans un salon de coiffure utilisant ServiceFlow.

Il paie 15 000 FCFA pour une prestation.

Cet argent appartient au salon de coiffure.

ServiceFlow intervient uniquement comme outil de gestion et éventuellement comme intermédiaire technique de paiement.

### Système B : Abonnements ServiceFlow

Exemple :

Le salon de coiffure utilise ServiceFlow avec un abonnement à 15 000 FCFA par mois.

Cet argent constitue un revenu de ServiceFlow.

### Règle fondamentale

Les deux systèmes doivent posséder :

- Des transactions distinctes.
- Des factures distinctes.
- Des références de paiement distinctes.
- Des webhooks distincts.
- Des historiques distincts.
- Des rapports financiers distincts.

Il est strictement interdit de mélanger les paiements des clients des entreprises avec les revenus d'abonnement de ServiceFlow.

## 2.2 Architecture recommandée

Le module SaaS Billing doit fonctionner dans l'environnement central de ServiceFlow.

Il ne doit pas dépendre des espaces de travail des entreprises.

Architecture :

```text
SERVICEFLOW
│
├── PLATFORM CORE
│   ├── Super Admin
│   ├── Companies Management
│   ├── Subscription Management
│   ├── Plans Management
│   ├── Billing Management
│   ├── Coupons Management
│   └── Revenue Analytics
│
├── SAAS BILLING ENGINE
│   ├── Subscription Engine
│   ├── Invoice Generator
│   ├── Payment Processor
│   ├── Renewal Engine
│   ├── Dunning Engine
│   └── Entitlement Engine
│
└── PAYMENT PROVIDERS
    ├── Provider A
    ├── Provider B
    └── Provider C
```

---

# 3. OFFRES D'ABONNEMENT

ServiceFlow utilisera initialement quatre formules commerciales.

Les tarifs ci-dessous constituent une proposition de lancement. Ils devront être configurables depuis le Super Admin.

| Fonctionnalités         |     Starter |          Pro |             Business |     Enterprise |
| ----------------------- | ----------: | -----------: | -------------------: | -------------: |
| Prix mensuel            |  5 000 FCFA |  10 000 FCFA |          20 000 FCFA |      Sur devis |
| Prix annuel             | 50 000 FCFA | 100 000 FCFA |         200 000 FCFA |      Sur devis |
| Utilisateurs            |           2 |            5 |                   15 |   Personnalisé |
| Rendez-vous             |    200/mois |    Illimités |            Illimités |      Illimités |
| Clients                 |         300 |    Illimités |            Illimités |      Illimités |
| Services                |          10 |    Illimités |            Illimités |      Illimités |
| Personnel               |           2 |            5 |                   15 |   Personnalisé |
| Gestion des rendez-vous |         Oui |          Oui |                  Oui |            Oui |
| Gestion des clients     |         Oui |          Oui |                  Oui |            Oui |
| Devis                   |         Oui |          Oui |                  Oui |            Oui |
| Factures                |         Oui |          Oui |                  Oui |            Oui |
| Dépenses                |         Non |          Oui |                  Oui |            Oui |
| Rapports avancés        |         Non |          Oui |                  Oui |            Oui |
| Notifications SMS       |         Non |    En option | Incluses selon quota | Personnalisées |
| Notifications WhatsApp  |         Non |    En option |            En option | Personnalisées |
| API                     |         Non |          Non |              Limitée |       Complète |
| Multi-sites             |         Non |          Non |                  Oui |            Oui |
| Support                 |    Standard |  Prioritaire |          Prioritaire |          Dédié |

### 3.1 Règles importantes

Les offres doivent être entièrement administrables.

Le Super Admin doit pouvoir :

- Créer une formule.
- Modifier une formule.
- Désactiver une formule.
- Modifier son prix.
- Modifier ses limites.
- Ajouter des fonctionnalités.
- Retirer des fonctionnalités.
- Définir les quotas.
- Définir les options payantes.

Une modification de formule ne doit pas automatiquement modifier les droits des abonnements existants si la règle de migration n'a pas été définie.

Les abonnements doivent conserver une référence à leur version de formule ou à un instantané de leurs conditions commerciales.

---

# 4. SYSTÈME DE FONCTIONNALITÉS ET DE LIMITES

Le contrôle des fonctionnalités doit être centralisé.

## 4.1 Fonctionnement

Chaque formule possède :

- Des fonctionnalités autorisées.
- Des fonctionnalités interdites.
- Des limites quantitatives.
- Des options supplémentaires.

Exemple :

```json
{
    "plan": "starter",
    "features": {
        "appointments": true,
        "customers": true,
        "invoices": true,
        "expenses": false,
        "advanced_reports": false,
        "api_access": false
    },
    "limits": {
        "users": 2,
        "appointments_per_month": 200,
        "customers": 300,
        "services": 10,
        "staff": 2
    }
}
```

## 4.2 Entitlements Engine

Créer un service Laravel centralisé :

```text
app/Services/Subscription/
    SubscriptionService.php
    EntitlementService.php
    PlanService.php
    UsageLimitService.php
    BillingService.php
```

Avant chaque opération protégée, le système doit vérifier :

1. L'existence d'un abonnement.
2. Son statut.
3. La validité de sa période.
4. L'autorisation de la fonctionnalité.
5. Le respect des limites.

Exemple :

Une entreprise Starter possède une limite de 200 rendez-vous mensuels.

Lorsqu'elle atteint 200 rendez-vous :

- Les rendez-vous existants restent accessibles.
- Les données historiques restent accessibles.
- Le système empêche la création de nouveaux rendez-vous payants ou comptabilisés dans le quota.
- Une notification recommande une formule supérieure.

Les opérations essentielles de consultation et d'export des données doivent rester accessibles selon la politique de suspension.

---

# 5. GESTION DES ABONNEMENTS

## 5.1 Création d'un abonnement

Une entreprise doit pouvoir :

1. Créer son compte.
2. Choisir une formule.
3. Choisir une périodicité.
4. Appliquer éventuellement un coupon.
5. Ajouter ses informations de facturation.
6. Effectuer le paiement ou démarrer un essai gratuit.
7. Activer son abonnement.

Le système crée :

- Un abonnement.
- Une période de facturation.
- Une facture, si applicable.
- Un historique d'événement.
- Une relation entre l'abonnement et l'entreprise.

## 5.2 Statuts des abonnements

Les statuts suivants sont recommandés :

| Statut     | Signification                  |
| ---------- | ------------------------------ |
| trialing   | Période d'essai                |
| active     | Abonnement actif               |
| past_due   | Paiement en retard             |
| suspended  | Accès suspendu                 |
| canceled   | Abonnement résilié             |
| expired    | Abonnement expiré              |
| incomplete | Paiement initial non terminé   |
| unpaid     | Paiement définitivement échoué |

Les transitions doivent être contrôlées par le Subscription Engine.

Exemple :

```text
INCOMPLETE
    │
    ├── Paiement réussi
    │       └── ACTIVE
    │
    └── Paiement échoué
            └── INCOMPLETE

TRIALING
    │
    ├── Conversion réussie
    │       └── ACTIVE
    │
    └── Essai terminé sans paiement
            └── EXPIRED

ACTIVE
    │
    ├── Paiement échoué
    │       └── PAST_DUE
    │
    ├── Résiliation
    │       └── CANCELED
    │
    └── Expiration
            └── EXPIRED

PAST_DUE
    │
    ├── Paiement régularisé
    │       └── ACTIVE
    │
    └── Délai dépassé
            └── SUSPENDED
```

Chaque transition doit être journalisée.

---

# 6. PÉRIODE D'ESSAI GRATUITE

ServiceFlow doit proposer une période d'essai configurable.

Configuration initiale recommandée :

**14 jours gratuits.**

Le Super Admin pourra modifier cette durée.

## 6.1 Règles

- Une entreprise peut bénéficier d'un essai gratuit selon les règles commerciales.
- L'essai est associé à une formule précise.
- La date de début est enregistrée.
- La date de fin est calculée automatiquement.
- L'entreprise reçoit des notifications avant expiration.
- À expiration, le système demande la souscription d'un abonnement payant.

Notifications recommandées :

| Moment     | Notification            |
| ---------- | ----------------------- |
| Début      | Confirmation de l'essai |
| J-7        | Rappel                  |
| J-3        | Rappel                  |
| J-1        | Dernier rappel          |
| Expiration | Fin de l'essai          |

Le système doit empêcher les abus évidents, notamment la création répétée de comptes pour bénéficier indéfiniment des essais gratuits.

---

# 7. FACTURATION RÉCURRENTE

Le moteur de facturation doit gérer deux périodicités :

- Mensuelle.
- Annuelle.

## 7.1 Facturation mensuelle

Exemple :

Une entreprise souscrit à la formule Pro à 10 000 FCFA.

```text
Date de souscription : 10 janvier

Première période :
10 janvier → 10 février

Renouvellement :
10 février

Montant :
10 000 FCFA
```

## 7.2 Facturation annuelle

Exemple :

```text
Date de souscription : 10 janvier

Période :
10 janvier → 10 janvier de l'année suivante

Montant :
100 000 FCFA
```

## 7.3 Règles de calcul

Les dates de facturation doivent être calculées à partir de la date d'ancrage de l'abonnement.

Le système doit gérer :

- Les mois de 28, 29, 30 et 31 jours.
- Les années bissextiles.
- Les changements de périodicité.
- Les changements de formule.
- Les périodes proratisées.

Le fuseau horaire de référence doit être UTC pour les traitements techniques.

L'affichage doit utiliser le fuseau horaire configuré pour l'entreprise.

---

# 8. FACTURES SAAS

Chaque facturation doit produire une facture distincte.

## 8.1 Informations obligatoires

Une facture doit contenir :

- Numéro unique.
- Identifiant de facture.
- Entreprise cliente.
- Informations fiscales disponibles.
- Formule souscrite.
- Période facturée.
- Prix hors taxes, si applicable.
- Taxes applicables.
- Réductions.
- Total à payer.
- Devise.
- Statut.
- Date d'émission.
- Date d'échéance.
- Date de paiement.

## 8.2 Statuts

| Statut   | Description            |
| -------- | ---------------------- |
| draft    | Brouillon              |
| open     | En attente de paiement |
| paid     | Payée                  |
| overdue  | En retard              |
| void     | Annulée                |
| refunded | Remboursée             |

## 8.3 Numérotation

Exemple :

```text
SF-2026-000001
SF-2026-000002
SF-2026-000003
```

La numérotation doit être centralisée et protégée contre les doublons.

Les règles fiscales et de conservation des factures devront être adaptées aux juridictions dans lesquelles ServiceFlow commercialisera ses abonnements.

---

# 9. PASSERELLES DE PAIEMENT

Le système doit utiliser une architecture indépendante des fournisseurs.

## 9.1 Architecture

```text
Subscription Billing
        │
        ▼
Payment Gateway Manager
        │
        ├── Gateway A
        ├── Gateway B
        ├── Gateway C
        └── Gateway D
```

## 9.2 Interface commune

Créer une interface :

```php
interface SubscriptionPaymentGateway
{
    public function initializePayment(array $data);

    public function verifyPayment(string $reference);

    public function refundPayment(
        string $transactionReference,
        int $amount
    );

    public function validateWebhook(array $payload);
}
```

Chaque fournisseur possède son propre adaptateur.

Les données sensibles de paiement ne doivent jamais être stockées directement dans les tables applicatives.

Les identifiants de paiement enregistrés doivent être des références fournies par le prestataire.

---

# 10. RENOUVELLEMENT AUTOMATIQUE

Le renouvellement automatique constitue le mécanisme central du modèle SaaS.

## 10.1 Fonctionnement

Avant chaque échéance :

1. Le système identifie les abonnements arrivant à échéance.
2. Il vérifie leur état.
3. Il génère une facture.
4. Il lance une tentative de paiement lorsque le moyen de paiement permet un débit récurrent.
5. Il vérifie le résultat auprès du fournisseur.
6. Il met à jour l'abonnement.
7. Il envoie une notification.

## 10.2 Tâches Laravel

Prévoir des tâches planifiées :

```text
subscriptions:check-expirations
subscriptions:process-renewals
subscriptions:send-renewal-reminders
subscriptions:process-trial-endings
subscriptions:process-overdue
subscriptions:process-suspensions
invoices:generate-recurring
payments:reconcile
```

Ces commandes doivent être exécutées par le Laravel Scheduler.

Les opérations financières doivent être idempotentes afin d'éviter les doubles facturations.

---

# 11. GESTION DES PAIEMENTS ÉCHOUÉS

Un paiement peut échouer pour plusieurs raisons :

- Solde insuffisant.
- Moyen de paiement expiré.
- Refus du fournisseur.
- Problème technique.
- Autorisation refusée.
- Expiration de la session de paiement.

## 11.1 Politique de nouvelle tentative

Configuration initiale proposée :

| Tentative | Moment             |
| --------- | ------------------ |
| Première  | Jour de l'échéance |
| Deuxième  | J+1                |
| Troisième | J+3                |
| Quatrième | J+5                |
| Dernière  | J+7                |

Cette politique doit être configurable.

## 11.2 Notifications

L'entreprise reçoit :

- Une notification après le premier échec.
- Un rappel avant chaque nouvelle tentative.
- Une notification lorsque le paiement est régularisé.
- Une notification avant suspension.

Les notifications peuvent être envoyées par email et, si activées, par SMS ou WhatsApp.

---

# 12. RETARDS DE PAIEMENT ET SUSPENSION

Le système doit prévoir une période de grâce.

Configuration proposée :

**7 jours après le premier échec de paiement.**

## 12.1 Pendant la période de grâce

L'entreprise peut :

- Consulter son tableau de bord.
- Consulter ses clients.
- Consulter ses rendez-vous.
- Consulter ses factures.
- Télécharger ses données.
- Régulariser son abonnement.

## 12.2 Après la période de grâce

Si le paiement reste impayé :

- Le compte passe en statut suspendu.
- Les nouvelles opérations métier sont bloquées.
- Les utilisateurs sont informés.
- Le propriétaire conserve l'accès à la facturation.
- Les données restent conservées.

**Règle essentielle : la suspension ne doit jamais entraîner la suppression des données de l'entreprise.**

Les accès de consultation et d'export doivent rester disponibles selon la politique de récupération des données.

---

# 13. RÉACTIVATION

Une entreprise suspendue peut récupérer son accès.

Procédure :

1. Le propriétaire ouvre la page Abonnement.
2. Il consulte les factures impayées.
3. Il sélectionne un moyen de paiement.
4. Il effectue le règlement.
5. Le fournisseur confirme le paiement.
6. Le système vérifie la transaction.
7. L'abonnement repasse en statut actif.
8. Les autorisations sont recalculées.
9. L'entreprise récupère ses fonctionnalités.

La réactivation doit être automatique après confirmation fiable du paiement.

---

# 14. CHANGEMENT DE FORMULE

ServiceFlow doit gérer :

- Upgrade : passage vers une formule supérieure.
- Downgrade : passage vers une formule inférieure.

## 14.1 Upgrade

Exemple :

Une entreprise passe de Starter à Pro.

Règle recommandée :

- Activation immédiate.
- Calcul du montant proratisé.
- Facturation de la différence applicable.
- Mise à jour immédiate des droits.

## 14.2 Downgrade

Exemple :

Une entreprise passe de Business à Starter.

Règle recommandée :

- Application au prochain renouvellement.
- Conservation des fonctionnalités actuelles jusqu'à cette date.
- Notification de l'entreprise.
- Vérification des limites de la nouvelle formule.

Si l'entreprise dépasse les nouvelles limites :

- Les données existantes sont conservées.
- Les fonctionnalités concernées peuvent passer en lecture seule.
- Les nouvelles créations dépassant les quotas sont bloquées.

Aucune donnée ne doit être supprimée automatiquement à la suite d'un changement de formule.

---

# 15. REMBOURSEMENTS

Le Super Admin doit pouvoir gérer les demandes de remboursement.

## 15.1 Cas possibles

- Double paiement.
- Paiement incorrect.
- Erreur technique.
- Geste commercial.
- Résiliation avec remboursement autorisé.

## 15.2 Processus

```text
Demande de remboursement
        │
        ▼
Vérification
        │
        ▼
Approbation Super Admin
        │
        ▼
Demande envoyée au fournisseur
        │
        ▼
Confirmation
        │
        ▼
Facture et transaction mises à jour
```

Un remboursement ne doit jamais être considéré comme terminé avant confirmation du prestataire.

L'historique initial du paiement doit être conservé.

Le remboursement doit être enregistré comme une opération distincte.

---

# 16. COUPONS ET RÉDUCTIONS

ServiceFlow doit proposer un système de coupons promotionnels.

## 16.1 Types de réductions

- Pourcentage.
- Montant fixe.
- Réduction sur le premier paiement.
- Réduction sur plusieurs périodes.
- Réduction annuelle.

## 16.2 Paramètres d'un coupon

```text
code
name
discount_type
discount_value
currency
starts_at
expires_at
max_redemptions
max_redemptions_per_company
applicable_plans
billing_intervals
duration
is_active
```

## 16.3 Exemples

```text
WELCOME20
Réduction : 20 %
Durée : Premier paiement

ANNUAL10
Réduction : 10 %
Condition : Abonnement annuel

START2027
Réduction : 5 000 FCFA
Condition : Formules éligibles
```

Le système doit vérifier :

- La validité du coupon.
- Sa date d'expiration.
- Son nombre d'utilisations.
- La formule concernée.
- La périodicité.
- L'éligibilité de l'entreprise.

---

# 17. OPTIONS SUPPLÉMENTAIRES

ServiceFlow doit pouvoir vendre des fonctionnalités additionnelles.

Exemples :

| Option                     | Modèle de facturation |
| -------------------------- | --------------------- |
| SMS supplémentaires        | Par volume            |
| Notifications WhatsApp     | Par volume ou forfait |
| Utilisateur supplémentaire | Mensuel               |
| Site supplémentaire        | Mensuel               |
| Stockage supplémentaire    | Mensuel               |
| API avancée                | Mensuel               |
| Rapports avancés           | Mensuel               |

Ces options doivent être gérées par un système d'Add-ons.

Chaque option doit préciser :

- Son prix.
- Sa périodicité.
- Ses limites.
- Ses conditions d'activation.
- Sa compatibilité avec les formules.

---

# 18. TABLEAU DE BORD SUPER ADMIN

Le Super Admin doit disposer d'un espace central de gestion commerciale.

## 18.1 Vue générale

Indicateurs :

- Nombre total d'entreprises.
- Abonnements actifs.
- Abonnements en essai.
- Abonnements suspendus.
- Abonnements résiliés.
- Nouveaux abonnements.
- Revenus mensuels.
- Revenus annuels.
- Paiements échoués.
- Taux de renouvellement.

## 18.2 Gestion des formules

Le Super Admin peut :

- Créer des formules.
- Modifier les tarifs.
- Définir les fonctionnalités.
- Modifier les limites.
- Activer ou désactiver les offres.
- Consulter les entreprises abonnées.

## 18.3 Gestion des abonnements

Actions :

- Consulter un abonnement.
- Modifier une formule.
- Prolonger un abonnement.
- Suspendre un abonnement.
- Réactiver un abonnement.
- Résilier un abonnement.
- Accorder une période gratuite.
- Consulter les factures.
- Consulter les transactions.

Toute intervention manuelle doit être journalisée avec l'identité de l'administrateur et un motif.

---

# 19. STATISTIQUES FINANCIÈRES SAAS

Le système doit calculer les indicateurs suivants.

## 19.1 MRR — Monthly Recurring Revenue

Revenu mensuel récurrent normalisé.

Exemple :

- 100 abonnements à 5 000 FCFA.
- 50 abonnements à 10 000 FCFA.
- 10 abonnements à 20 000 FCFA.

MRR :

```text
100 × 5 000 = 500 000
50 × 10 000 = 500 000
10 × 20 000 = 200 000

MRR = 1 200 000 FCFA
```

## 19.2 ARR — Annual Recurring Revenue

```text
ARR = MRR × 12
```

Exemple :

```text
ARR = 1 200 000 × 12

ARR = 14 400 000 FCFA
```

## 19.3 Churn Rate

Taux de résiliation des abonnements.

```text
Churn Rate =
Abonnements perdus pendant la période
/
Abonnements actifs au début de la période
× 100
```

Il faudra distinguer :

- Customer Churn.
- Revenue Churn.
- Gross MRR Churn.
- Net Revenue Retention.

## 19.4 Autres indicateurs

- ARPU : revenu moyen par entreprise.
- LTV : valeur vie client.
- CAC : coût d'acquisition client.
- Trial Conversion Rate.
- Payment Success Rate.
- Renewal Rate.
- Failed Payment Rate.
- Net New MRR.

Les rapports doivent pouvoir être filtrés par période, formule et devise.

Les revenus comptabilisés et les montants simplement facturés doivent être clairement distingués.

---

# 20. RÈGLES DE RÉSILIATION

Une entreprise doit pouvoir résilier son abonnement.

## 20.1 Résiliation à échéance

Règle recommandée :

- L'entreprise demande la résiliation.
- Le renouvellement automatique est désactivé.
- L'abonnement reste actif jusqu'à la fin de la période payée.
- À l'échéance, le statut devient canceled ou expired selon le cycle de vie retenu.
- Les données sont conservées.

## 20.2 Résiliation immédiate

Le Super Admin peut exceptionnellement résilier immédiatement un abonnement.

Cette action doit nécessiter :

- Une confirmation.
- Un motif.
- Une journalisation.
- Une notification à l'entreprise.

## 20.3 Conservation des données

La résiliation ne doit pas supprimer immédiatement les données.

Une politique distincte doit définir :

- La durée de conservation.
- Les possibilités d'export.
- Les conditions de suppression définitive.
- Les obligations légales applicables.

---

# 21. WEBHOOKS D'ABONNEMENT

Les webhooks permettent de synchroniser ServiceFlow avec les fournisseurs de paiement.

## 21.1 Événements internes

```text
subscription.created
subscription.activated
subscription.renewed
subscription.updated
subscription.canceled
subscription.expired
subscription.suspended
subscription.reactivated

invoice.created
invoice.paid
invoice.payment_failed
invoice.overdue
invoice.refunded

payment.pending
payment.succeeded
payment.failed
payment.refunded

trial.started
trial.ending
trial.expired

coupon.applied
coupon.redeemed
```

## 21.2 Sécurité

Chaque webhook entrant doit être :

- Authentifié.
- Vérifié cryptographiquement lorsque le fournisseur le permet.
- Enregistré.
- Protégé contre les rejeux.
- Traité de manière idempotente.
- Journalisé.

Les événements reçus ne doivent pas directement activer un abonnement sans vérification de leur authenticité et du résultat du paiement.

---

# 22. NOTIFICATIONS

Le module doit utiliser le système central de notifications.

Canaux :

- Email.
- Notifications internes.
- SMS.
- WhatsApp.

Événements déclencheurs :

| Événement           | Notification |
| ------------------- | ------------ |
| Création abonnement | Confirmation |
| Début essai         | Bienvenue    |
| Fin essai proche    | Rappel       |
| Paiement réussi     | Reçu         |
| Paiement échoué     | Alerte       |
| Échéance proche     | Rappel       |
| Suspension          | Alerte       |
| Réactivation        | Confirmation |
| Changement formule  | Confirmation |
| Résiliation         | Confirmation |
| Remboursement       | Confirmation |

Les notifications commerciales doivent pouvoir être configurées indépendamment des notifications financières essentielles.

---

# 23. STRUCTURE DE BASE DE DONNÉES

Les tables suivantes doivent être créées dans la base centrale de ServiceFlow.

## 23.1 Table `subscription_plans`

| Colonne     | Type      |
| ----------- | --------- |
| id          | BIGINT    |
| name        | VARCHAR   |
| slug        | VARCHAR   |
| description | TEXT      |
| is_active   | BOOLEAN   |
| is_public   | BOOLEAN   |
| sort_order  | INTEGER   |
| created_at  | TIMESTAMP |
| updated_at  | TIMESTAMP |

## 23.2 Table `subscription_plan_versions`

| Colonne         | Type           |
| --------------- | -------------- |
| id              | BIGINT         |
| plan_id         | BIGINT         |
| version         | INTEGER        |
| monthly_price   | DECIMAL        |
| yearly_price    | DECIMAL        |
| currency        | VARCHAR(3)     |
| features        | JSON           |
| limits          | JSON           |
| effective_from  | TIMESTAMP      |
| effective_until | TIMESTAMP NULL |
| created_at      | TIMESTAMP      |

Cette table conserve l'historique des conditions commerciales.

## 23.3 Table `subscriptions`

| Colonne              | Type           |
| -------------------- | -------------- |
| id                   | BIGINT         |
| organization_id      | BIGINT         |
| plan_id              | BIGINT         |
| plan_version_id      | BIGINT         |
| status               | VARCHAR        |
| billing_interval     | VARCHAR        |
| currency             | VARCHAR(3)     |
| amount               | DECIMAL        |
| trial_starts_at      | TIMESTAMP NULL |
| trial_ends_at        | TIMESTAMP NULL |
| current_period_start | TIMESTAMP      |
| current_period_end   | TIMESTAMP      |
| next_billing_at      | TIMESTAMP NULL |
| cancel_at_period_end | BOOLEAN        |
| canceled_at          | TIMESTAMP NULL |
| created_at           | TIMESTAMP      |
| updated_at           | TIMESTAMP      |

## 23.4 Table `subscription_invoices`

| Colonne         | Type           |
| --------------- | -------------- |
| id              | BIGINT         |
| organization_id | BIGINT         |
| subscription_id | BIGINT         |
| invoice_number  | VARCHAR        |
| subtotal        | DECIMAL        |
| discount_amount | DECIMAL        |
| tax_amount      | DECIMAL        |
| total           | DECIMAL        |
| currency        | VARCHAR(3)     |
| status          | VARCHAR        |
| issued_at       | TIMESTAMP      |
| due_at          | TIMESTAMP      |
| paid_at         | TIMESTAMP NULL |
| created_at      | TIMESTAMP      |

## 23.5 Table `subscription_payments`

| Colonne           | Type           |
| ----------------- | -------------- |
| id                | BIGINT         |
| organization_id   | BIGINT         |
| invoice_id        | BIGINT         |
| subscription_id   | BIGINT         |
| gateway           | VARCHAR        |
| gateway_reference | VARCHAR        |
| amount            | DECIMAL        |
| currency          | VARCHAR(3)     |
| status            | VARCHAR        |
| paid_at           | TIMESTAMP NULL |
| created_at        | TIMESTAMP      |

## 23.6 Table `subscription_payment_attempts`

Historique des tentatives de paiement.

Colonnes :

- id
- subscription_id
- invoice_id
- payment_id
- attempt_number
- status
- error_code
- error_message
- attempted_at
- next_retry_at
- created_at

## 23.7 Table `subscription_coupons`

Colonnes :

- id
- code
- name
- discount_type
- discount_value
- currency
- max_redemptions
- max_redemptions_per_company
- starts_at
- expires_at
- duration
- applicable_plans
- billing_intervals
- is_active
- created_at
- updated_at

## 23.8 Table `subscription_coupon_redemptions`

Colonnes :

- id
- coupon_id
- organization_id
- subscription_id
- invoice_id
- discount_amount
- redeemed_at

## 23.9 Table `subscription_addons`

Colonnes :

- id
- name
- slug
- description
- pricing_model
- price
- currency
- billing_interval
- is_active
- configuration
- created_at
- updated_at

## 23.10 Table `company_subscription_addons`

Colonnes :

- id
- organization_id
- subscription_id
- addon_id
- quantity
- unit_price
- status
- started_at
- ended_at
- created_at
- updated_at

## 23.11 Table `subscription_events`

Journal des événements.

Colonnes :

- id
- organization_id
- subscription_id
- event_type
- previous_status
- new_status
- payload
- actor_type
- actor_id
- created_at

## 23.12 Table `subscription_webhook_events`

Colonnes :

- id
- provider
- external_event_id
- event_type
- payload
- signature_valid
- processing_status
- processed_at
- failure_reason
- received_at

Une contrainte unique doit empêcher le traitement multiple du même événement fournisseur.

## 23.13 Table `subscription_usage_records`

Colonnes :

- id
- organization_id
- subscription_id
- metric
- quantity
- period_start
- period_end
- created_at
- updated_at

Cette table permet de suivre les quotas.

## 23.14 Table `subscription_payment_refunds`

Colonnes :

- id
- payment_id
- gateway_refund_reference
- amount
- currency
- reason
- status
- requested_by
- approved_by
- processed_at
- created_at

## 23.15 Table `subscription_billing_profiles`

Informations de facturation des entreprises.

Colonnes :

- id
- organization_id
- legal_name
- billing_email
- billing_address
- tax_identifier
- country
- currency
- created_at
- updated_at

---

# 24. API LARAVEL

Toutes les routes doivent être protégées par les middlewares appropriés.

Préfixe :

```text
/api/v1
```

## 24.1 API Entreprise — Abonnements

```http
GET    /company/subscription
GET    /company/subscription/plans
POST   /company/subscription/checkout
POST   /company/subscription/change-plan
POST   /company/subscription/cancel
POST   /company/subscription/reactivate
GET    /company/subscription/invoices
GET    /company/subscription/payments
GET    /company/subscription/usage
POST   /company/subscription/apply-coupon
DELETE /company/subscription/coupon
```

## 24.2 API Entreprise — Facturation

```http
GET    /company/billing/profile
PUT    /company/billing/profile
GET    /company/billing/invoices/{invoice}
GET    /company/billing/invoices/{invoice}/download
```

## 24.3 API Super Admin — Formules

```http
GET    /admin/subscription-plans
POST   /admin/subscription-plans
GET    /admin/subscription-plans/{plan}
PUT    /admin/subscription-plans/{plan}
DELETE /admin/subscription-plans/{plan}

POST   /admin/subscription-plans/{plan}/versions
```

## 24.4 API Super Admin — Abonnements

```http
GET    /admin/subscriptions
GET    /admin/subscriptions/{subscription}
PATCH  /admin/subscriptions/{subscription}
POST   /admin/subscriptions/{subscription}/suspend
POST   /admin/subscriptions/{subscription}/reactivate
POST   /admin/subscriptions/{subscription}/cancel
POST   /admin/subscriptions/{subscription}/extend-trial
POST   /admin/subscriptions/{subscription}/grant-period
```

## 24.5 API Super Admin — Facturation

```http
GET    /admin/subscription-invoices
GET    /admin/subscription-invoices/{invoice}
POST   /admin/subscription-invoices/{invoice}/refund
POST   /admin/subscription-invoices/{invoice}/void
```

## 24.6 API Super Admin — Coupons

```http
GET    /admin/subscription-coupons
POST   /admin/subscription-coupons
GET    /admin/subscription-coupons/{coupon}
PUT    /admin/subscription-coupons/{coupon}
DELETE /admin/subscription-coupons/{coupon}
```

## 24.7 API Super Admin — Statistiques

```http
GET /admin/analytics/subscriptions
GET /admin/analytics/revenue
GET /admin/analytics/mrr
GET /admin/analytics/arr
GET /admin/analytics/churn
GET /admin/analytics/trials
GET /admin/analytics/payment-success
```

## 24.8 Webhooks

```http
POST /webhooks/subscription/{provider}
```

Les webhooks doivent être isolés des routes API destinées aux utilisateurs.

---

# 25. SÉCURITÉ ET CONTRÔLE D'ACCÈS

Les rôles suivants doivent être pris en charge :

| Rôle          | Autorisations                   |
| ------------- | ------------------------------- |
| Super Admin   | Contrôle global                 |
| Billing Admin | Gestion financière SaaS         |
| Support Admin | Consultation et assistance      |
| Company Owner | Gestion de son abonnement       |
| Company Admin | Consultation selon permissions  |
| Company User  | Aucun contrôle financier global |

## Règles obligatoires

1. Une entreprise ne peut consulter que ses propres abonnements.
2. Une entreprise ne peut jamais modifier directement son statut d'abonnement.
3. Les montants doivent être recalculés côté serveur.
4. Les coupons doivent être validés côté serveur.
5. Les webhooks doivent être authentifiés.
6. Les paiements doivent être vérifiés auprès des fournisseurs.
7. Les opérations sensibles doivent être journalisées.
8. Les accès Super Admin doivent être protégés.
9. Les données financières doivent être isolées du système financier des entreprises.
10. Les opérations de facturation doivent être idempotentes.

---

# 26. RÈGLES DE COHÉRENCE FINANCIÈRE

Le moteur SaaS Billing doit garantir la cohérence des transactions.

Principes :

- Une facture ne peut être payée deux fois.
- Un événement webhook ne peut être traité deux fois.
- Une tentative de paiement possède une référence unique.
- Un remboursement ne peut dépasser le montant remboursable.
- Une facture payée ne peut pas être modifiée librement.
- Toute correction doit générer une opération traçable.
- Les montants doivent utiliser des types décimaux adaptés.
- Les opérations financières doivent être exécutées dans des transactions SQL lorsque nécessaire.

Il est également recommandé de créer un journal financier interne indépendant des statuts des abonnements.

Ce journal permettra de suivre les encaissements, remboursements, avoirs et ajustements.

---

# 27. JOBS ET AUTOMATISATIONS

Les traitements suivants doivent être exécutés en arrière-plan.

| Job                          | Fonction              |
| ---------------------------- | --------------------- |
| ProcessSubscriptionRenewals  | Renouvellements       |
| GenerateSubscriptionInvoices | Factures récurrentes  |
| ProcessFailedPayments        | Nouvelles tentatives  |
| ExpireTrials                 | Expiration des essais |
| SuspendOverdueSubscriptions  | Suspensions           |
| ReactivatePaidSubscriptions  | Réactivations         |
| CalculateSubscriptionUsage   | Quotas                |
| SendBillingNotifications     | Notifications         |
| ReconcileGatewayPayments     | Rapprochement         |
| CalculateSaaSMetrics         | Statistiques          |

Les jobs doivent utiliser les files d'attente Laravel.

Les traitements critiques doivent être protégés contre les exécutions concurrentes.

---

# 28. EXPÉRIENCE UTILISATEUR — ESPACE ENTREPRISE

Créer une section :

**Paramètres → Abonnement et facturation**

Elle doit contenir les pages suivantes :

### Page 1 — Mon abonnement

- Formule actuelle.
- Prix.
- Périodicité.
- Statut.
- Date de renouvellement.
- Prochaine échéance.
- Bouton Changer de formule.
- Bouton Résilier.

### Page 2 — Comparer les offres

- Tableau comparatif.
- Fonctionnalités.
- Limites.
- Tarifs.
- Bouton Souscrire.

### Page 3 — Factures

- Historique.
- Numéros de facture.
- Montants.
- Dates.
- Statuts.
- Téléchargement PDF.

### Page 4 — Paiements

- Historique des paiements.
- Montants.
- Références.
- Fournisseurs.
- Statuts.

### Page 5 — Utilisation

- Utilisateurs utilisés.
- Rendez-vous consommés.
- Clients enregistrés.
- Services créés.
- Quotas disponibles.

### Page 6 — Facturation

- Informations légales.
- Adresse de facturation.
- Identifiant fiscal.
- Email de facturation.

---

# 29. RÈGLES DE PERFORMANCE ET DE SCALABILITÉ

Le module doit être conçu pour supporter une croissance importante du nombre d'entreprises.

Recommandations :

- Indexer les colonnes organization_id, subscription_id et status.
- Utiliser des requêtes paginées.
- Mettre en cache les droits d'accès.
- Invalider les caches après chaque changement d'abonnement.
- Utiliser Redis pour les files d'attente.
- Séparer les traitements financiers des requêtes utilisateur.
- Éviter les calculs de revenus à chaque chargement du tableau de bord.
- Pré-calculer les indicateurs financiers.
- Conserver un historique exploitable des événements.

Les données financières ne doivent jamais dépendre uniquement du cache.

---

# 30. TESTS ET VALIDATION

Les tests suivants sont obligatoires.

## Tests abonnements

- Création.
- Activation.
- Renouvellement.
- Expiration.
- Suspension.
- Réactivation.
- Résiliation.

## Tests paiements

- Paiement réussi.
- Paiement échoué.
- Paiement en attente.
- Double webhook.
- Double paiement.
- Remboursement.
- Vérification des références.

## Tests formules

- Upgrade.
- Downgrade.
- Modification des limites.
- Modification des fonctionnalités.
- Conservation des anciennes versions.

## Tests multi-tenant

- Une entreprise ne peut pas consulter les factures d'une autre.
- Une entreprise ne peut pas consulter les paiements d'une autre.
- Une entreprise ne peut pas modifier son abonnement directement.

## Tests financiers

- Calcul MRR.
- Calcul ARR.
- Churn.
- Proratisation.
- Coupons.
- Taxes.
- Remboursements.
- Rapprochement des paiements.

---

# 31. CRITÈRES D'ACCEPTATION

Le module sera considéré comme fonctionnel lorsque :

- Les formules sont configurables.
- Les entreprises peuvent souscrire.
- Les essais gratuits fonctionnent.
- Les paiements sont vérifiés.
- Les factures sont générées.
- Les renouvellements fonctionnent.
- Les paiements échoués sont traités.
- Les suspensions sont automatiques.
- Les réactivations sont possibles.
- Les changements de formule fonctionnent.
- Les coupons sont opérationnels.
- Les remboursements sont traçables.
- Les statistiques financières sont cohérentes.
- Le Super Admin contrôle les abonnements.
- Les paiements SaaS restent totalement séparés des paiements des clients des entreprises.
- Les données des entreprises restent protégées.

---

# 32. DÉCISIONS ARCHITECTURALES FINALES

Les décisions suivantes constituent les règles de référence pour le développement.

| Élément                      | Décision                                 |
| ---------------------------- | ---------------------------------------- |
| Modèle économique            | SaaS par abonnement                      |
| Formules                     | Starter, Pro, Business, Enterprise       |
| Périodicité                  | Mensuelle et annuelle                    |
| Essai gratuit                | 14 jours configurables                   |
| Gestion abonnements          | Laravel central                          |
| Contrôle des fonctionnalités | Entitlements Engine                      |
| Paiements                    | Adaptateurs indépendants                 |
| Factures                     | Génération Laravel                       |
| Renouvellements              | Automatiques si le fournisseur le permet |
| Relances                     | Automatisées                             |
| Suspension                   | Automatique selon règles                 |
| Réactivation                 | Automatique après vérification           |
| Coupons                      | Pris en charge                           |
| Add-ons                      | Pris en charge                           |
| Statistiques                 | MRR, ARR, Churn, ARPU, LTV               |
| Interface                    | PWA                                      |
| Administration               | Super Admin                              |
| Isolation financière         | Obligatoire                              |

---

# 33. RECOMMANDATIONS TECHNIQUES COMPLÉMENTAIRES

Quelques précisions doivent être intégrées avant le développement.

### A. Gestion des devises

ServiceFlow doit pouvoir gérer plusieurs devises à terme.

Pour le lancement, le FCFA peut être la devise commerciale principale.

Il faudra toutefois distinguer les devises XOF et XAF, même si elles ont la même valeur nominale.

### B. Fiscalité

Le moteur doit permettre de configurer :

- Les taxes applicables.
- Les taux.
- Les exonérations.
- Les identifiants fiscaux.
- Les règles d'émission des factures.

Les obligations fiscales devront être validées selon le pays d'exploitation.

### C. Journal financier

Je recommande une table complémentaire :

`saas_financial_ledger_entries`

Elle permettra de conserver un historique des mouvements financiers de ServiceFlow.

### D. Gestion des impayés

Les factures impayées doivent rester consultables même après résiliation.

### E. Historique commercial

Toute modification tarifaire doit conserver les anciennes conditions contractuelles.

Une entreprise ne doit pas subir une modification rétroactive de son prix sans application des règles commerciales et de notification prévues.

---

# CONCLUSION DU DOCUMENT 16

Le module **SUBSCRIPTION_AND_SAAS_BILLING** constitue le moteur commercial de ServiceFlow.

Il permet de transformer ServiceFlow en une véritable plateforme SaaS commercialisable, capable de gérer automatiquement ses abonnements, ses paiements récurrents, ses revenus et ses relations commerciales avec les entreprises clientes.

L'architecture proposée permet également d'ajouter ultérieurement :

- Des offres personnalisées.
- Des contrats Enterprise.
- Des abonnements multi-sites.
- Des options payantes.
- Des paiements internationaux.
- Des programmes de partenariat.
- Des commissions commerciales.
- Des périodes promotionnelles.

**Le document 16 est maintenant rédigé et peut servir de base de référence pour l'implémentation Laravel.**

---

## PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant défini 16 grands documents de référence pour ServiceFlow.

Je recommande de préparer :
