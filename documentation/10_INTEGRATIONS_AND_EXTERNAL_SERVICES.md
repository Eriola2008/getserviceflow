# 10 — INTEGRATIONS AND EXTERNAL SERVICES

> **Portée :** V3+ pour les paiements en ligne/Mobile Money · V2 possible pour email transactionnel simple
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Aucune intégration de paiement n'est implémentée avant le MVP V1 (D8) ; ce document décrit la cible envisageable, pas une spécification à construire immédiatement. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 15 — INTEGRATIONS_AND_EXTERNAL_SERVICES_SPECIFICATIONS)_

**Projet :** ServiceFlow  
**Catégorie :** Spécifications techniques  
**Version :** 1.0  
**Statut :** Document de référence  
**Stack technique :** Laravel (Backend API) + PWA (Frontend)  
**Architecture :** SaaS multi-tenant  
**Objectif :** Définir l'architecture, les règles techniques, les mécanismes de sécurité et les procédures de communication entre ServiceFlow et les services externes.

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit précisément la manière dont ServiceFlow communiquera avec les services et plateformes externes nécessaires à son fonctionnement.

L'objectif est de construire une architecture d'intégration :

- Modulaire et évolutive.
- Sécurisée.
- Compatible avec une architecture SaaS multi-tenant.
- Indépendante des fournisseurs externes.
- Résistante aux interruptions de services.
- Facile à maintenir.
- Compatible avec l'ajout de nouveaux prestataires sans modification majeure du cœur de l'application.

**Principe architectural fondamental :**

ServiceFlow ne doit jamais dépendre directement d'un fournisseur externe dans sa logique métier.

Toutes les communications externes doivent passer par une couche d'intégration centralisée dans Laravel.

Cette approche permettra, par exemple, de remplacer un prestataire de paiement sans réécrire les modules de facturation, de devis ou de gestion des rendez-vous.

_(Début du corps structuré du document source)_

## 1. OBJECTIF DU DOCUMENT

Ce document définit précisément la manière dont ServiceFlow communiquera avec les services et plateformes externes nécessaires à son fonctionnement.

L'objectif est de construire une architecture d'intégration :

- Modulaire et évolutive.
- Sécurisée.
- Compatible avec une architecture SaaS multi-tenant.
- Indépendante des fournisseurs externes.
- Résistante aux interruptions de services.
- Facile à maintenir.
- Compatible avec l'ajout de nouveaux prestataires sans modification majeure du cœur de l'application.

**Principe architectural fondamental :**

ServiceFlow ne doit jamais dépendre directement d'un fournisseur externe dans sa logique métier.

Toutes les communications externes doivent passer par une couche d'intégration centralisée dans Laravel.

Cette approche permettra de remplacer un prestataire de paiement, d'email ou de SMS sans réécrire les modules métier.

---

# 2. ARCHITECTURE GÉNÉRALE DES INTÉGRATIONS

## 2.1. Architecture retenue

ServiceFlow utilisera une architecture basée sur des adaptateurs (Provider Adapters).

Chaque catégorie d'intégration disposera de sa propre interface et de plusieurs implémentations possibles.

Architecture :

```text
                  SERVICEFLOW PWA
                        |
                        |
                  LARAVEL API
                        |
               INTEGRATION LAYER
                        |
       +----------------+----------------+
       |                |                |
   PAYMENTS         MESSAGING         CALENDAR
       |                |                |
   Adapters          Adapters          Adapters
       |                |                |
   FedaPay           Resend          Google Calendar
   KKiaPay           SMS              Microsoft
   CinetPay          WhatsApp         Apple Calendar*
   Flutterwave       Email            ICS
       |
       |
   PDF SERVICES
       |
   PDF GENERATOR
       |
       |
   STORAGE SERVICES
       |
   Local Storage
   S3 Compatible
   Cloud Storage
```

_Les possibilités d'intégration Apple Calendar seront évaluées selon les interfaces disponibles et les besoins de synchronisation._

## 2.2. Organisation Laravel

Les intégrations seront organisées dans :

```text
app/
    Integrations/
        Contracts/

        Payments/
            PaymentManager.php
            PaymentService.php
            Providers/
                FedaPay/
                KKiaPay/
                CinetPay/
                Flutterwave/

        Email/
            EmailManager.php
            Providers/
                Resend/
                SMTP/

        SMS/
            SmsManager.php
            Providers/

        WhatsApp/
            WhatsAppManager.php
            Providers/
                MetaCloudAPI/

        Calendar/
            CalendarManager.php
            Providers/
                Google/
                Microsoft/
                ICS/

        Maps/
            MapsManager.php
            Providers/

        Storage/
            StorageManager.php
            Providers/

        PDF/
            PdfManager.php

        Webhooks/
            WebhookManager.php

        Exceptions/
        DTOs/
```

Les services métier ne doivent pas communiquer directement avec les SDK des fournisseurs.

Ils doivent passer par les interfaces définies dans cette architecture.

## 2.3. Contrats d'intégration

Chaque catégorie disposera d'un contrat commun.

Exemple :

```php
interface PaymentGatewayInterface
{
    public function createPayment(array $data);

    public function verifyPayment(string $reference);

    public function refundPayment(
        string $reference,
        ?float $amount = null
    );

    public function getPaymentStatus(string $reference);

    public function handleWebhook(array $payload);
}
```

Les adaptateurs devront respecter les mêmes conventions de fonctionnement.

Les réponses des fournisseurs seront converties vers des objets internes standardisés.

Cela évitera que la logique métier dépende des formats de réponse propres à chaque prestataire.

---

# 3. INTÉGRATIONS DE PAIEMENT

## 3.1. Objectif

Les passerelles de paiement permettront aux entreprises utilisant ServiceFlow de recevoir des paiements de leurs clients.

Les paiements pourront concerner :

- Les réservations de rendez-vous.
- Les acomptes.
- Les devis acceptés.
- Les factures.
- Les paiements partiels.
- Les soldes restants.
- Les prestations réalisées.

ServiceFlow devra également gérer les remboursements lorsque le fournisseur le permet.

## 3.2. Passerelles envisagées

Les fournisseurs suivants seront étudiés.

### A. FedaPay

Utilisation envisagée :

- Paiements en ligne.
- Paiements Mobile Money.
- Paiements par carte selon disponibilité.
- Vérification des transactions.
- Notifications de paiement.
- Remboursements selon les capacités du compte marchand.

Documentation officielle :

FedaPay Developer Documentation.

### B. KKiaPay

Utilisation envisagée :

- Paiements Mobile Money.
- Paiements par carte selon disponibilité.
- Vérification des transactions.
- Notifications serveur.
- Suivi des transactions.

### C. CinetPay

Utilisation envisagée :

- Paiements Mobile Money.
- Paiements par carte selon disponibilité.
- Paiements dans plusieurs pays africains.
- Notifications de transactions.
- Vérification des paiements.

### D. Flutterwave

Utilisation envisagée :

- Paiements internationaux.
- Paiements par carte.
- Moyens de paiement locaux disponibles.
- Transactions multidevises selon éligibilité.

**Décision architecturale :**

ServiceFlow ne sera pas limité à un seul fournisseur.

Les passerelles seront activables individuellement selon les pays, les devises, les méthodes de paiement et les conditions commerciales des prestataires.

Les pays et moyens de paiement réellement disponibles devront être vérifiés lors de l'ouverture du compte marchand.

## 3.3. Architecture des paiements

```text
CLIENT
   |
   v
SERVICEFLOW PWA
   |
   v
LARAVEL API
   |
   v
PAYMENT SERVICE
   |
   v
PAYMENT MANAGER
   |
   v
PAYMENT PROVIDER ADAPTER
   |
   v
EXTERNAL PAYMENT GATEWAY
   |
   v
PAYMENT PROVIDER
```

Après le paiement :

```text
PAYMENT PROVIDER
       |
       v
WEBHOOK ENDPOINT
       |
       v
WEBHOOK VALIDATION
       |
       v
PAYMENT VERIFICATION
       |
       v
PAYMENT STATUS UPDATE
       |
       v
INVOICE UPDATE
       |
       v
NOTIFICATION
```

## 3.4. Cycle de vie d'un paiement

Les statuts internes seront :

| Statut             | Description                      |
| ------------------ | -------------------------------- |
| pending            | Paiement initié                  |
| processing         | Traitement en cours              |
| succeeded          | Paiement confirmé                |
| failed             | Paiement échoué                  |
| cancelled          | Paiement annulé                  |
| expired            | Paiement expiré                  |
| partially_refunded | Remboursement partiel            |
| refunded           | Paiement intégralement remboursé |
| disputed           | Paiement contesté                |

Le statut `succeeded` ne devra jamais être attribué uniquement parce que le client est redirigé vers une page de succès.

Une vérification serveur devra obligatoirement être effectuée.

## 3.5. Références des transactions

Chaque paiement disposera de :

- Un identifiant interne.
- Une référence unique ServiceFlow.
- Une référence externe fournisseur.
- Un identifiant d'entreprise.
- Un identifiant de facture éventuel.
- Un identifiant de rendez-vous éventuel.
- Un montant.
- Une devise.
- Un fournisseur.
- Un statut.
- Une date de création.
- Une date de confirmation.

## 3.6. Idempotence

Chaque demande de paiement devra posséder une clé d'idempotence.

Exemple :

```text
payment_sf_organization123_invoice456
```

Une même demande ne devra pas générer plusieurs paiements involontaires.

Les remboursements devront également bénéficier d'une protection contre les opérations répétées.

## 3.7. Règles financières

ServiceFlow devra distinguer :

1. Le montant facturé par l'entreprise.
2. Le montant réellement payé par le client.
3. Les frais du fournisseur de paiement.
4. Les remboursements.
5. Les éventuels frais facturés par ServiceFlow.

Les frais des prestataires ne devront pas être considérés automatiquement comme des revenus de ServiceFlow.

Les montants devront être stockés en unités monétaires mineures lorsque la devise le permet, avec une gestion spécifique des devises sans subdivision.

La devise XOF devra notamment être gérée sans décimales.

## 3.8. Séparation des paiements SaaS

Deux catégories de paiements doivent être distinguées :

**Paiements des clients des entreprises :**

Les entreprises reçoivent les paiements de leurs propres clients.

**Paiements des abonnements ServiceFlow :**

Les entreprises paient leur abonnement à ServiceFlow.

Ces deux flux doivent avoir des configurations, des comptes marchands et des traitements comptables distincts.

Aucun mélange des fonds ne devra être effectué.

---

# 4. SERVICES D'ENVOI D'EMAILS

## 4.1. Objectif

ServiceFlow utilisera un service externe pour envoyer les emails transactionnels et les communications autorisées.

## 4.2. Emails concernés

- Confirmation de création de compte.
- Vérification d'adresse email.
- Réinitialisation du mot de passe.
- Confirmation de rendez-vous.
- Annulation de rendez-vous.
- Modification de rendez-vous.
- Envoi de devis.
- Envoi de factures.
- Confirmation de paiement.
- Notification de remboursement.
- Rappels de rendez-vous.
- Alertes administratives.
- Notifications de sécurité.
- Emails relatifs aux abonnements SaaS.

## 4.3. Fournisseurs envisagés

Architecture compatible avec :

- Resend.
- Amazon SES.
- SMTP.
- Autres fournisseurs compatibles avec une API d'envoi.

Le fournisseur principal sera sélectionné après comparaison des tarifs, de la délivrabilité, des quotas et de la disponibilité dans les pays ciblés.

## 4.4. Architecture

```text
BUSINESS EVENT
      |
      v
NOTIFICATION SERVICE
      |
      v
EMAIL MANAGER
      |
      v
EMAIL PROVIDER
      |
      v
RECIPIENT
```

## 4.5. Configuration des emails

Chaque email devra disposer de :

- Un expéditeur.
- Un destinataire.
- Un sujet.
- Un modèle.
- Une langue.
- Un identifiant d'entreprise.
- Un identifiant de notification.
- Un statut d'envoi.

Les emails transactionnels devront utiliser des modèles centralisés.

## 4.6. Gestion des modèles

Organisation :

```text
resources/
    views/
        emails/
            auth/
            appointments/
            quotes/
            invoices/
            payments/
            subscriptions/
            security/
```

Les modèles devront être personnalisables selon les possibilités de l'offre ServiceFlow.

La personnalisation pourra comprendre :

- Logo de l'entreprise.
- Nom commercial.
- Couleurs.
- Coordonnées.
- Informations de contact.

Les modèles devront rester cohérents avec l'identité visuelle de ServiceFlow.

## 4.7. Suivi des emails

Les événements à suivre seront :

- queued.
- sent.
- delivered.
- bounced.
- complained.
- opened, si disponible.
- clicked, si disponible.

Les événements d'ouverture et de clic seront facultatifs.

Ils ne devront pas être considérés comme une preuve certaine de lecture.

## 4.8. Gestion des échecs

En cas d'échec :

1. Enregistrer l'erreur.
2. Réessayer automatiquement selon la politique définie.
3. Enregistrer chaque tentative.
4. Signaler les échecs définitifs.
5. Permettre une nouvelle tentative manuelle aux utilisateurs autorisés.

---

# 5. NOTIFICATIONS SMS

## 5.1. Objectif

Les SMS permettront d'envoyer des notifications importantes lorsque le destinataire ne consulte pas régulièrement ses emails.

## 5.2. Cas d'utilisation

- Confirmation de rendez-vous.
- Rappel de rendez-vous.
- Modification de rendez-vous.
- Annulation.
- Notification de paiement.
- Alertes importantes.

## 5.3. Architecture

```text
SERVICEFLOW
    |
    v
SMS MANAGER
    |
    v
SMS PROVIDER ADAPTER
    |
    v
SMS GATEWAY
    |
    v
MOBILE NETWORK
    |
    v
RECIPIENT
```

## 5.4. Configuration

Les paramètres comprendront :

- Fournisseur SMS.
- Clé API.
- Expéditeur autorisé.
- Pays.
- Préfixe téléphonique.
- Langue.
- Limite d'envoi.
- Solde ou quota disponible, si exposé par le fournisseur.

## 5.5. Gestion des numéros

Les numéros seront normalisés au format international E.164 lorsque possible.

Exemple :

```text
+229XXXXXXXX
```

Les numéros invalides devront être rejetés avant l'envoi.

## 5.6. Règles d'envoi

Les SMS devront être envoyés uniquement pour des finalités autorisées.

Les communications commerciales devront respecter les consentements et les possibilités de désinscription applicables.

ServiceFlow devra limiter les envois répétitifs.

---

# 6. INTÉGRATION WHATSAPP

## 6.1. Objectif

WhatsApp permettra aux entreprises de communiquer avec leurs clients directement depuis leur environnement ServiceFlow.

## 6.2. Solution envisagée

L'intégration principale sera basée sur la WhatsApp Business Platform Cloud API de Meta.

L'architecture devra permettre l'ajout ultérieur d'autres fournisseurs compatibles.

## 6.3. Fonctionnalités

- Confirmation de rendez-vous.
- Rappels.
- Notifications de paiement.
- Envoi de devis.
- Envoi de factures.
- Notifications de modification.
- Messages de suivi.
- Réception de réponses lorsque cette fonctionnalité est activée.

## 6.4. Architecture

```text
SERVICEFLOW
     |
     v
WHATSAPP MANAGER
     |
     v
META CLOUD API
     |
     v
WHATSAPP
     |
     v
CLIENT
```

Pour les messages entrants :

```text
CLIENT
   |
   v
WHATSAPP
   |
   v
META WEBHOOK
   |
   v
LARAVEL API
   |
   v
MESSAGE PROCESSING
```

## 6.5. Modèles de messages

Les modèles devront être enregistrés et approuvés conformément aux règles de Meta.

Catégories :

- Utility.
- Authentication.
- Marketing.

ServiceFlow devra respecter les règles de conversation et de modèles applicables à WhatsApp.

## 6.6. Consentement

L'entreprise devra disposer d'une preuve appropriée du consentement du destinataire lorsque celui-ci est requis.

Le système devra permettre de gérer :

- Le consentement.
- La date du consentement.
- La source du consentement.
- Le retrait du consentement.
- Les préférences de communication.

## 6.7. Gestion des coûts

Les coûts WhatsApp devront être distingués des coûts d'abonnement ServiceFlow.

Les informations de facturation du fournisseur devront être suivies lorsqu'elles sont disponibles.

---

# 7. GÉNÉRATION DE DOCUMENTS PDF

## 7.1. Objectif

ServiceFlow devra pouvoir générer des documents PDF professionnels.

## 7.2. Documents concernés

- Devis.
- Factures.
- Reçus.
- Justificatifs de paiement.
- Rapports.
- Documents administratifs.
- Documents récapitulatifs de rendez-vous.

## 7.3. Technologie retenue

La génération PDF sera réalisée principalement côté serveur avec Laravel.

Les solutions envisagées :

- Dompdf.
- Browsershot avec Chromium.
- Autres moteurs PDF compatibles avec l'environnement serveur.

Le choix définitif devra tenir compte de la complexité des documents, des besoins de rendu et des ressources disponibles.

## 7.4. Architecture

```text
BUSINESS DATA
     |
     v
PDF SERVICE
     |
     v
DOCUMENT TEMPLATE
     |
     v
PDF ENGINE
     |
     v
PDF FILE
     |
     v
STORAGE SERVICE
     |
     v
DOWNLOAD / EMAIL
```

## 7.5. Personnalisation

Chaque document devra pouvoir intégrer :

- Logo.
- Nom de l'entreprise.
- Adresse.
- Coordonnées.
- Numéro de document.
- Date d'émission.
- Informations du client.
- Prestations.
- Quantités.
- Prix.
- Taxes applicables.
- Remises.
- Total.
- Informations de paiement.

## 7.6. Règles de génération

Les documents financiers devront être générés à partir de données validées.

Les factures émises devront conserver leur contenu historique.

Une modification ultérieure des coordonnées ou du logo de l'entreprise ne devra pas modifier silencieusement les anciennes factures.

## 7.7. Stockage

Les PDF devront être stockés dans un espace privé.

Le téléchargement devra utiliser une autorisation Laravel ou une URL temporaire sécurisée.

---

# 8. STOCKAGE EXTERNE

## 8.1. Objectif

ServiceFlow devra disposer d'un système de stockage permettant de conserver les fichiers des différentes entreprises.

## 8.2. Types de fichiers

- Logos.
- Photos de profil.
- Photos des prestations.
- Pièces jointes.
- Documents PDF.
- Factures.
- Devis.
- Documents administratifs.

## 8.3. Fournisseurs envisagés

Architecture compatible avec :

- Stockage local Laravel.
- Amazon S3.
- Services compatibles S3.
- Cloudflare R2.
- Autres solutions compatibles.

## 8.4. Architecture

```text
LARAVEL API
     |
     v
STORAGE MANAGER
     |
     v
FILESYSTEM ADAPTER
     |
     v
STORAGE PROVIDER
     |
     v
FILE
```

## 8.5. Organisation des fichiers

Structure logique :

```text
organizations/
    {organization_id}/

        logos/

        profiles/

        services/

        appointments/

        quotes/

        invoices/

        receipts/

        documents/
```

Cette organisation devra être appliquée dans les chemins de stockage, indépendamment du fournisseur utilisé.

## 8.6. Sécurité

Les règles suivantes seront obligatoires :

- Stockage privé par défaut.
- Contrôle des autorisations.
- Vérification du type MIME.
- Limitation de la taille.
- Protection contre les fichiers malveillants.
- Noms de fichiers générés par le système.
- Contrôle de l'appartenance au tenant.
- URLs temporaires pour les téléchargements privés.

Les fichiers fournis par les utilisateurs ne devront jamais être exécutés comme du code.

## 8.7. Gestion des suppressions

La suppression d'un fichier devra respecter les règles de conservation des documents.

Les documents comptables et administratifs devront suivre les règles légales applicables.

---

# 9. INTÉGRATION GOOGLE CALENDAR

## 9.1. Objectif

Permettre aux utilisateurs de synchroniser leurs rendez-vous ServiceFlow avec Google Calendar.

## 9.2. Fonctionnalités

- Connexion d'un compte Google.
- Autorisation OAuth 2.0.
- Sélection du calendrier.
- Création d'événements.
- Modification d'événements.
- Suppression d'événements.
- Synchronisation des modifications externes.
- Gestion des événements récurrents lorsque nécessaire.

## 9.3. Architecture

```text
SERVICEFLOW
     |
     v
CALENDAR MANAGER
     |
     v
GOOGLE CALENDAR ADAPTER
     |
     v
GOOGLE CALENDAR API
     |
     v
USER CALENDAR
```

## 9.4. Authentification

L'authentification utilisera OAuth 2.0.

Les autorisations demandées devront être limitées aux fonctionnalités nécessaires.

ServiceFlow devra :

- Rediriger l'utilisateur vers Google.
- Recevoir le code d'autorisation.
- Échanger le code contre des jetons.
- Stocker les jetons de manière chiffrée.
- Renouveler les jetons lorsque nécessaire.
- Permettre la déconnexion.
- Révoquer les autorisations lorsque cela est demandé et pris en charge.

## 9.5. Synchronisation

Chaque rendez-vous synchronisé devra conserver :

- L'identifiant du rendez-vous ServiceFlow.
- L'identifiant du calendrier externe.
- L'identifiant de l'événement Google.
- La date de dernière synchronisation.
- Le statut de synchronisation.

## 9.6. Gestion des conflits

Si un événement est modifié simultanément dans ServiceFlow et Google Calendar :

1. Détecter le conflit lorsque les données disponibles le permettent.
2. Comparer les dates de modification et les versions.
3. Éviter les écrasements silencieux.
4. Appliquer une règle de résolution configurable.
5. Enregistrer le conflit.

ServiceFlow devra rester la source de référence pour les rendez-vous créés et gérés dans son propre système.

## 9.7. Notifications Google

L'API Google Calendar permet d'utiliser des notifications Push via des canaux de surveillance.

ServiceFlow pourra utiliser cette fonctionnalité pour détecter les changements externes.

Les notifications devront être complétées par une synchronisation périodique, car leur réception n'est pas garantie à 100 %.

## 9.8. Expiration des canaux

Les canaux de notification devront être renouvelés avant leur expiration.

Un processus Laravel Scheduler sera chargé de vérifier leur validité.

---

# 10. AUTRES INTÉGRATIONS DE CALENDRIER

## 10.1. Microsoft Outlook

Une intégration Microsoft pourra être ajoutée ultérieurement.

Technologie envisagée :

Microsoft Graph API.

Fonctionnalités :

- Authentification Microsoft.
- Création d'événements.
- Modification.
- Suppression.
- Synchronisation.

## 10.2. Format iCalendar

ServiceFlow devra également prendre en charge le format iCalendar (.ics).

Cela permettra aux utilisateurs d'ajouter des rendez-vous dans différents calendriers compatibles.

Fonctionnalités :

- Export d'événements.
- Génération de fichiers ICS.
- Téléchargement.
- Ajout d'événements dans les calendriers compatibles.

## 10.3. Principe d'indépendance

L'intégration de calendriers devra utiliser le même contrat interne.

L'ajout d'un nouveau fournisseur ne devra pas modifier le fonctionnement des rendez-vous.

---

# 11. CARTOGRAPHIE ET GÉOLOCALISATION

## 11.1. Objectif

Les services de cartographie permettront aux entreprises de renseigner leurs adresses et de faciliter leur localisation.

## 11.2. Fonctionnalités

- Recherche d'adresse.
- Autocomplétion.
- Géocodage.
- Géocodage inversé.
- Coordonnées GPS.
- Affichage d'une carte.
- Localisation des établissements.
- Itinéraires, si cette fonctionnalité est activée ultérieurement.

## 11.3. Fournisseurs envisagés

- Google Maps Platform.
- OpenStreetMap avec un fournisseur de services cartographiques adapté.

## 11.4. Architecture

```text
SERVICEFLOW PWA
      |
      v
LARAVEL API
      |
      v
MAPS MANAGER
      |
      v
MAPS PROVIDER
      |
      v
GEOGRAPHIC DATA
```

## 11.5. Données enregistrées

Les informations géographiques pourront comprendre :

- Adresse.
- Pays.
- Ville.
- Quartier.
- Code postal.
- Latitude.
- Longitude.
- Identifiant de lieu externe.

## 11.6. Protection des données

La géolocalisation ne devra être utilisée que lorsqu'elle est nécessaire à une fonctionnalité demandée.

L'utilisateur devra être informé de son utilisation.

ServiceFlow ne devra pas collecter continuellement la position d'un utilisateur sans nécessité fonctionnelle et autorisation appropriée.

## 11.7. Gestion des coûts

Les appels aux services cartographiques devront être limités.

Les résultats pourront être mis en cache lorsque les conditions contractuelles du fournisseur l'autorisent.

---

# 12. WEBHOOKS

## 12.1. Objectif

Les webhooks permettront à ServiceFlow de recevoir automatiquement les notifications émises par les fournisseurs externes.

## 12.2. Fournisseurs concernés

- Passerelles de paiement.
- Fournisseurs d'emails.
- WhatsApp.
- Services de calendrier.
- Services de stockage, si nécessaire.
- API tierces.

## 12.3. Architecture

```text
EXTERNAL PROVIDER
       |
       v
WEBHOOK ENDPOINT
       |
       v
SIGNATURE VALIDATION
       |
       v
EVENT IDENTIFICATION
       |
       v
EVENT PERSISTENCE
       |
       v
QUEUE
       |
       v
EVENT PROCESSING
       |
       v
BUSINESS LOGIC
```

## 12.4. Routes

Les routes seront regroupées sous :

```text
/api/v1/webhooks/
```

Exemples :

```http
POST /api/v1/webhooks/fedapay

POST /api/v1/webhooks/kkiapay

POST /api/v1/webhooks/cinetpay

POST /api/v1/webhooks/flutterwave

POST /api/v1/webhooks/resend

POST /api/v1/webhooks/whatsapp

POST /api/v1/webhooks/google-calendar
```

Les endpoints seront accessibles publiquement afin que les fournisseurs puissent les contacter.

Cependant, ils ne devront jamais accepter aveuglément les événements reçus.

## 12.5. Vérification des signatures

Chaque fournisseur disposant d'un mécanisme de signature devra être vérifié conformément à sa documentation.

Les méthodes pourront inclure :

- HMAC.
- Signature cryptographique.
- Secret de webhook.
- Jeton de validation.
- Vérification d'identité du canal.

Les signatures devront être vérifiées sur le corps brut de la requête lorsque le mécanisme du fournisseur l'exige.

Les jetons OAuth ne devront jamais être utilisés comme secrets de webhook.

## 12.6. Idempotence des webhooks

Chaque événement devra disposer d'un identifiant unique lorsque le fournisseur en fournit un.

ServiceFlow devra conserver les identifiants déjà traités.

Un événement reçu plusieurs fois ne devra pas provoquer plusieurs paiements, remboursements ou notifications.

## 12.7. Enregistrement des événements

Chaque webhook devra être enregistré avec :

- Fournisseur.
- Identifiant externe.
- Type d'événement.
- Date de réception.
- Résultat de validation.
- Statut de traitement.
- Nombre de tentatives.
- Dernière erreur éventuelle.

Les secrets et données sensibles ne devront jamais être conservés dans les journaux en clair.

---

# 13. API TIERCES

## 13.1. Objectif

ServiceFlow devra disposer d'une architecture permettant d'ajouter de nouvelles API externes.

Les intégrations pourront concerner :

- Comptabilité.
- CRM.
- Marketing.
- Automatisation.
- Signature électronique.
- Services administratifs.
- Autres outils professionnels.

## 13.2. Architecture

Chaque nouvelle intégration devra respecter :

1. Un contrat interne.
2. Un adaptateur spécifique.
3. Une configuration.
4. Une authentification.
5. Une gestion des erreurs.
6. Une stratégie de limitation des requêtes.
7. Une journalisation.
8. Une documentation technique.

## 13.3. Versionnement

Les API externes devront être intégrées de manière à faciliter le changement de version.

Le code spécifique à une version devra rester isolé dans l'adaptateur concerné.

---

# 14. GESTION DES CLÉS API ET DES IDENTIFIANTS

## 14.1. Objectif

Toutes les clés API, tous les secrets et tous les jetons d'authentification devront être protégés.

## 14.2. Catégories de secrets

- Clés API.
- Clés secrètes.
- Jetons OAuth.
- Refresh tokens.
- Secrets de webhook.
- Identifiants de stockage.
- Identifiants SMTP.
- Clés de chiffrement.

## 14.3. Stockage

Les secrets globaux de ServiceFlow seront conservés dans des variables d'environnement ou un gestionnaire de secrets adapté.

Exemples :

```env
FEDAPAY_SECRET_KEY=
KKIAPAY_PRIVATE_KEY=
CINETPAY_API_KEY=

RESEND_API_KEY=

WHATSAPP_ACCESS_TOKEN=

GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=

AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
```

Ces variables sont des exemples de configuration, pas des valeurs réelles.

Les secrets ne devront jamais être :

- Enregistrés dans Git.
- Inclus dans le frontend PWA.
- Exposés dans les réponses API.
- Écrits dans les journaux.
- Placés dans des fichiers accessibles publiquement.

## 14.4. Secrets propres aux entreprises

Lorsqu'une entreprise connecte son propre compte fournisseur, ses identifiants devront être stockés séparément des secrets globaux.

Architecture :

```text
ORGANIZATION
      |
      v
INTEGRATION CONFIGURATION
      |
      v
ENCRYPTED CREDENTIALS
      |
      v
PROVIDER ADAPTER
```

Les identifiants devront être chiffrés avant leur stockage en base de données.

Laravel Encryption pourra être utilisé pour cette fonction.

## 14.5. Rotation des clés

ServiceFlow devra prévoir :

- Le remplacement des clés.
- La désactivation des anciennes clés.
- La vérification des nouvelles clés.
- L'enregistrement de la date de rotation.
- L'alerte en cas d'expiration.
- La révocation lorsque le fournisseur le permet.

## 14.6. Séparation des environnements

Trois environnements seront prévus :

| Environnement | Utilisation         |
| ------------- | ------------------- |
| Local         | Développement       |
| Staging       | Tests et validation |
| Production    | Utilisation réelle  |

Les clés de test ne devront jamais être utilisées en production.

---

# 15. QUOTAS ET LIMITATIONS

## 15.1. Objectif

ServiceFlow devra contrôler les consommations des services externes afin de prévenir les dépenses incontrôlées et les interruptions.

## 15.2. Types de limites

| Service         | Limitation possible                   |
| --------------- | ------------------------------------- |
| Paiement        | Nombre de transactions                |
| Email           | Nombre d'emails                       |
| SMS             | Nombre de SMS                         |
| WhatsApp        | Limites du compte et de la plateforme |
| Google Calendar | Quotas API                            |
| Maps            | Nombre de requêtes                    |
| Stockage        | Volume utilisé                        |
| PDF             | Ressources serveur                    |
| API tierces     | Limites par fournisseur               |

## 15.3. Contrôle par entreprise

Les consommations devront être associées au tenant concerné lorsque cela est pertinent.

Exemple :

```text
ORGANIZATION A
    SMS: 120
    EMAILS: 450
    STORAGE: 250 MB

ORGANIZATION B
    SMS: 80
    EMAILS: 230
    STORAGE: 120 MB
```

Les données de consommation devront permettre de produire des rapports.

## 15.4. Limitation des requêtes

Les requêtes devront respecter :

- Les quotas des fournisseurs.
- Les limites par minute.
- Les limites journalières.
- Les limites mensuelles.
- Les limites définies dans les contrats.

## 15.5. Alertes

Des alertes pourront être déclenchées lorsque :

- Un quota approche de sa limite.
- Un quota est atteint.
- Une consommation augmente anormalement.
- Un fournisseur refuse des requêtes.

---

# 16. GESTION DES ERREURS ET REPRISE APRÈS ÉCHEC

## 16.1. Objectif

ServiceFlow devra continuer à fonctionner même lorsque certains fournisseurs externes sont temporairement indisponibles.

## 16.2. Catégories d'erreurs

| Erreur                | Traitement                     |
| --------------------- | ------------------------------ |
| Timeout               | Nouvelle tentative             |
| Erreur réseau         | Nouvelle tentative             |
| HTTP 429              | Respect de Retry-After         |
| HTTP 500              | Nouvelle tentative             |
| HTTP 502              | Nouvelle tentative             |
| HTTP 503              | Nouvelle tentative             |
| HTTP 401              | Vérification des identifiants  |
| HTTP 403              | Vérification des autorisations |
| HTTP 400              | Correction de la requête       |
| Ressource inexistante | Vérification métier            |

Les erreurs permanentes ne devront pas faire l'objet de tentatives infinies.

## 16.3. Retry Strategy

Les nouvelles tentatives utiliseront un mécanisme d'Exponential Backoff.

Exemple de politique initiale :

| Tentative | Délai       |
| --------- | ----------- |
| 1         | Immédiat    |
| 2         | 30 secondes |
| 3         | 2 minutes   |
| 4         | 10 minutes  |
| 5         | 30 minutes  |

Ces valeurs pourront être adaptées au type d'intégration.

Les opérations financières devront appliquer les règles particulières du fournisseur afin d'éviter de créer plusieurs transactions.

## 16.4. Dead Letter Queue

Après épuisement des tentatives autorisées, les opérations seront placées dans une file d'échec.

Les administrateurs autorisés pourront :

- Consulter l'erreur.
- Examiner l'opération.
- Corriger la configuration.
- Relancer le traitement.
- Abandonner l'opération lorsque cela est justifié.

## 16.5. Circuit Breaker

Un mécanisme Circuit Breaker sera prévu.

Trois états :

| État      | Fonctionnement                    |
| --------- | --------------------------------- |
| Closed    | Requêtes normales                 |
| Open      | Appels temporairement bloqués     |
| Half-open | Reprise avec requêtes de contrôle |

Ce mécanisme évitera de surcharger un fournisseur déjà indisponible.

## 16.6. Mode dégradé

Lorsque les services externes sont indisponibles :

- Les rendez-vous doivent rester consultables.
- Les clients doivent pouvoir consulter leurs factures.
- Les données métier doivent rester accessibles selon leurs permissions.
- Les notifications pourront être mises en attente.
- Les synchronisations calendaires pourront être différées.
- Les paiements non confirmés devront rester en attente de vérification.

Aucun paiement ne devra être considéré comme réussi en raison d'une simple indisponibilité du fournisseur.

---

# 17. FILES D'ATTENTE ET TRAITEMENTS ASYNCHRONES

## 17.1. Objectif

Les opérations externes ne devront pas ralentir inutilement les réponses de l'API Laravel.

Les opérations longues seront exécutées en arrière-plan.

## 17.2. Technologie

Laravel Queue sera utilisé.

Redis sera privilégié pour les files d'attente en production.

## 17.3. Files recommandées

```text
queues/
    payments
    emails
    sms
    whatsapp
    calendars
    pdf
    storage
    webhooks
    integrations
```

## 17.4. Exemples de Jobs

```text
ProcessPaymentJob

VerifyPaymentJob

SendEmailJob

SendSmsJob

SendWhatsAppMessageJob

GenerateInvoicePdfJob

GenerateQuotePdfJob

SyncGoogleCalendarJob

ProcessWebhookJob

RetryIntegrationJob
```

## 17.5. Priorités

| Priorité   | Traitements                  |
| ---------- | ---------------------------- |
| Très haute | Webhooks de paiement         |
| Haute      | Confirmation des paiements   |
| Haute      | Notifications critiques      |
| Normale    | Emails                       |
| Normale    | SMS                          |
| Normale    | Génération PDF               |
| Basse      | Synchronisations périodiques |

Les files devront être configurées pour empêcher qu'une tâche volumineuse bloque les traitements prioritaires.

---

# 18. SÉCURISATION DES ÉCHANGES EXTERNES

## 18.1. Communications HTTPS

Toutes les communications externes devront utiliser HTTPS avec validation des certificats TLS.

Les connexions non sécurisées seront refusées en production.

## 18.2. Authentification

Les méthodes d'authentification devront respecter les exigences de chaque fournisseur :

- API Key.
- Bearer Token.
- OAuth 2.0.
- HMAC.
- Signatures cryptographiques.

## 18.3. Protection contre les attaques

ServiceFlow devra intégrer :

- Protection contre les requêtes falsifiées.
- Validation des signatures.
- Protection contre les rejeux de webhooks.
- Limitation des requêtes.
- Validation des paramètres.
- Validation des réponses externes.
- Délais d'expiration.
- Contrôle des redirections.
- Journalisation sécurisée.

## 18.4. Protection multi-tenant

Chaque opération devra être associée au bon tenant.

Les identifiants d'entreprise provenant directement d'une requête externe ne devront jamais être considérés comme fiables.

Le tenant devra être déterminé à partir d'une configuration interne validée.

Un webhook concernant une entreprise ne devra jamais pouvoir modifier les données d'une autre entreprise.

## 18.5. Protection contre SSRF

Les fonctionnalités permettant de récupérer des fichiers ou de contacter des URL externes devront empêcher les requêtes vers :

- Les adresses IP privées.
- Les services internes.
- Les interfaces d'administration serveur.
- Les endpoints de métadonnées cloud.

Les destinations devront être validées avant toute requête serveur.

## 18.6. Journalisation

Les journaux devront contenir les informations nécessaires au diagnostic.

Ils ne devront pas contenir :

- Mots de passe.
- Clés API.
- Jetons OAuth.
- Données bancaires sensibles.
- Informations personnelles inutiles.

---

# 19. BASE DE DONNÉES DES INTÉGRATIONS

Les tables suivantes devront être prévues dans le schéma de base de données.

## 19.1. integrations

Stocke les intégrations disponibles et configurées.

Colonnes principales :

```text
id
organization_id
provider
integration_type
name
status
configuration
created_at
updated_at
```

## 19.2. integration_credentials

Stocke les identifiants chiffrés.

```text
id
integration_id
credential_key
encrypted_value
expires_at
last_rotated_at
created_at
updated_at
```

Les secrets devront être protégés par le système de chiffrement de Laravel.

## 19.3. integration_logs

Historique des communications.

```text
id
organization_id
integration_id
operation
status
http_status
request_reference
response_summary
error_code
duration_ms
created_at
```

Aucun secret ne devra apparaître dans les champs de journalisation.

## 19.4. webhooks

Configuration des endpoints.

```text
id
organization_id
provider
endpoint
secret_reference
status
created_at
updated_at
```

## 19.5. webhook_events

Événements reçus.

```text
id
integration_id
external_event_id
event_type
payload
signature_valid
processing_status
attempts
received_at
processed_at
created_at
updated_at
```

Une contrainte d'unicité devra empêcher le traitement multiple du même événement externe pour une même intégration.

## 19.6. integration_usages

Suivi des consommations.

```text
id
organization_id
integration_id
usage_type
quantity
unit
period_start
period_end
created_at
updated_at
```

## 19.7. calendar_connections

Connexions calendaires.

```text
id
organization_id
user_id
provider
external_account_id
calendar_id
encrypted_access_token
encrypted_refresh_token
token_expires_at
sync_status
last_synced_at
created_at
updated_at
```

## 19.8. calendar_events

Correspondance entre les événements internes et externes.

```text
id
organization_id
appointment_id
calendar_connection_id
external_event_id
external_calendar_id
sync_status
last_synced_at
created_at
updated_at
```

Les tables devront respecter les contraintes multi-tenant définies dans DATABASE_SCHEMA.

---

# 20. CONFIGURATION DES INTÉGRATIONS DANS L'INTERFACE

## 20.1. Espace administrateur ServiceFlow

L'administration globale devra permettre :

- D'activer ou désactiver un fournisseur.
- De configurer les identifiants globaux.
- De consulter les erreurs.
- De suivre les consommations.
- De surveiller la disponibilité.
- De consulter les statistiques.
- De gérer les environnements de test et de production.

## 20.2. Espace entreprise

Chaque entreprise disposera d'une page :

**Paramètres → Intégrations**

Catégories :

```text
INTÉGRATIONS

Paiements
    FedaPay
    KKiaPay
    CinetPay
    Autres fournisseurs activés

Communications
    Email
    SMS
    WhatsApp

Calendriers
    Google Calendar
    Microsoft Outlook
    iCalendar

Stockage
    Gestion des fichiers

Autres services
    Cartographie
    API personnalisées
```

## 20.3. Actions disponibles

Pour chaque intégration :

- Connecter.
- Déconnecter.
- Configurer.
- Tester la connexion.
- Consulter le statut.
- Voir les erreurs.
- Consulter les dernières opérations.

Les actions sensibles devront nécessiter des permissions spécifiques.

---

# 21. MONITORING ET OBSERVABILITÉ

## 21.1. Objectif

ServiceFlow devra surveiller les communications externes afin de détecter rapidement les anomalies.

## 21.2. Indicateurs

Les indicateurs comprendront :

- Nombre de requêtes.
- Nombre de succès.
- Nombre d'échecs.
- Temps moyen de réponse.
- Taux d'erreur.
- Nombre de retries.
- Nombre de webhooks reçus.
- Nombre de webhooks rejetés.
- Files d'attente en attente.
- Opérations bloquées.

## 21.3. Alertes

Des alertes seront déclenchées lorsque :

- Un fournisseur est indisponible.
- Un taux d'erreur dépasse un seuil.
- Un quota approche de sa limite.
- Une file d'attente accumule trop de tâches.
- Les webhooks cessent d'arriver.
- Une synchronisation échoue de manière répétée.

## 21.4. Tableau de bord technique

Un tableau de bord interne devra afficher :

```text
INTEGRATIONS DASHBOARD

Payment Gateway
    Status: Operational

Email Service
    Status: Operational

SMS Service
    Status: Operational

WhatsApp
    Status: Operational

Google Calendar
    Status: Operational

Storage
    Status: Operational
```

Les statuts devront être calculés à partir des résultats de surveillance et non affichés comme opérationnels sans vérification.

---

# 22. GESTION DES DONNÉES ET CONFORMITÉ

Les intégrations devront respecter :

- Les réglementations applicables à la protection des données.
- Les obligations contractuelles des fournisseurs.
- Les règles de conservation des données.
- Les exigences relatives aux communications commerciales.
- Les exigences applicables aux paiements.
- Les politiques des plateformes utilisées.

Les données transmises aux fournisseurs devront être limitées au strict nécessaire.

Les données des différentes entreprises ne devront jamais être mélangées.

Les utilisateurs devront pouvoir déconnecter leurs intégrations lorsque cela est applicable.

Les données conservées après déconnexion devront respecter les obligations légales et contractuelles.

---

# 23. STRATÉGIE DE SÉLECTION DES FOURNISSEURS

ServiceFlow ne devra pas intégrer tous les fournisseurs simultanément.

Les prestataires seront évalués selon :

| Critère                    | Importance |
| -------------------------- | ---------- |
| Disponibilité géographique | Critique   |
| Sécurité                   | Critique   |
| Fiabilité                  | Critique   |
| Documentation API          | Élevée     |
| Tarification               | Élevée     |
| Support technique          | Élevée     |
| Webhooks                   | Élevée     |
| Environnement Sandbox      | Élevée     |
| Facilité d'intégration     | Moyenne    |
| Évolutivité                | Élevée     |

## 23.1. Priorité géographique

Le déploiement initial devra prendre en compte les besoins des entreprises situées en Afrique de l'Ouest.

Le franc CFA BCEAO (XOF) devra être pris en charge.

Les moyens de paiement locaux devront être privilégiés lorsqu'ils sont disponibles et contractuellement accessibles.

## 23.2. Fournisseurs prioritaires à étudier

| Catégorie                | Candidats            |
| ------------------------ | -------------------- |
| Paiement                 | FedaPay              |
| Paiement                 | KKiaPay              |
| Paiement                 | CinetPay             |
| Paiement international   | Flutterwave          |
| Email                    | Resend               |
| Email secondaire         | SMTP / Amazon SES    |
| WhatsApp                 | Meta Cloud API       |
| Calendrier               | Google Calendar      |
| Calendrier               | Microsoft Graph      |
| Cartographie             | Google Maps          |
| Cartographie alternative | OpenStreetMap        |
| Stockage                 | S3 Compatible        |
| PDF                      | Dompdf / Browsershot |

Cette liste représente des candidats techniques et non des intégrations déjà contractées ou activées.

---

# 24. ORDRE DE DÉVELOPPEMENT DES INTÉGRATIONS

Les intégrations seront développées progressivement.

## PHASE 1 — INFRASTRUCTURE

Priorité absolue.

- Integration Layer.
- Contracts.
- Provider Adapters.
- Gestion des identifiants.
- Gestion des erreurs.
- Webhook Manager.
- Queue Manager.
- Logs.
- Monitoring.

## PHASE 2 — PAIEMENTS

- Intégration du premier fournisseur.
- Vérification des transactions.
- Webhooks.
- Paiements de factures.
- Paiements d'acomptes.
- Remboursements.
- Tests de sécurité.

## PHASE 3 — EMAILS ET DOCUMENTS

- Fournisseur email.
- Modèles transactionnels.
- Génération PDF.
- Stockage des documents.
- Envoi des factures et devis.

## PHASE 4 — SMS ET WHATSAPP

- Fournisseur SMS.
- WhatsApp Cloud API.
- Modèles de messages.
- Gestion des consentements.
- Suivi des envois.

## PHASE 5 — CALENDRIERS

- Google OAuth.
- Google Calendar API.
- Synchronisation des rendez-vous.
- Gestion des conflits.
- iCalendar.
- Microsoft Outlook ultérieurement.

## PHASE 6 — SERVICES AVANCÉS

- Cartographie.
- Géolocalisation.
- Stockage externe avancé.
- API tierces.
- Intégrations supplémentaires.

---

# 25. EXIGENCES DE TESTS

Toutes les intégrations devront être testées avant leur activation en production.

## 25.1. Tests unitaires

Vérifier :

- Le fonctionnement des adaptateurs.
- La normalisation des réponses.
- La gestion des erreurs.
- La validation des données.
- Les mécanismes d'idempotence.

## 25.2. Tests d'intégration

Vérifier :

- Les communications API.
- Les authentifications.
- Les réponses des fournisseurs.
- Les webhooks.
- Les synchronisations.
- Les nouvelles tentatives.

## 25.3. Tests de sécurité

Vérifier :

- La protection des clés API.
- La vérification des signatures.
- La séparation multi-tenant.
- La protection contre les webhooks falsifiés.
- La protection contre les rejeux.
- Les autorisations OAuth.
- La confidentialité des fichiers.

## 25.4. Tests de résilience

Simuler :

- Une panne fournisseur.
- Une réponse lente.
- Un timeout.
- Une erreur HTTP 429.
- Une erreur HTTP 500.
- Un webhook reçu plusieurs fois.
- Une interruption de Redis.
- Une expiration de jeton OAuth.

## 25.5. Tests financiers

Vérifier :

- Le paiement réussi.
- Le paiement échoué.
- Le paiement en attente.
- Le paiement reçu deux fois.
- Le remboursement.
- Le remboursement partiel.
- La vérification du montant.
- La vérification de la devise.
- La correspondance entre paiement et facture.

---

# 26. CRITÈRES D'ACCEPTATION

Le document sera considéré comme techniquement implémentable lorsque les exigences suivantes seront respectées.

| ID      | Exigence                                   | Priorité |
| ------- | ------------------------------------------ | -------- |
| INT-001 | Architecture centralisée des intégrations  | Critique |
| INT-002 | Système d'adaptateurs                      | Critique |
| INT-003 | Gestion sécurisée des clés API             | Critique |
| INT-004 | Séparation multi-tenant                    | Critique |
| INT-005 | Gestion des paiements                      | Critique |
| INT-006 | Vérification serveur des paiements         | Critique |
| INT-007 | Gestion des webhooks                       | Critique |
| INT-008 | Protection contre les événements dupliqués | Critique |
| INT-009 | Envoi des emails                           | Haute    |
| INT-010 | Génération PDF                             | Haute    |
| INT-011 | Stockage sécurisé                          | Haute    |
| INT-012 | Gestion des SMS                            | Haute    |
| INT-013 | Intégration WhatsApp                       | Moyenne  |
| INT-014 | Google Calendar                            | Haute    |
| INT-015 | iCalendar                                  | Moyenne  |
| INT-016 | Microsoft Outlook                          | Basse    |
| INT-017 | Cartographie                               | Moyenne  |
| INT-018 | Gestion des quotas                         | Haute    |
| INT-019 | Retry Strategy                             | Critique |
| INT-020 | Circuit Breaker                            | Haute    |
| INT-021 | Monitoring                                 | Haute    |
| INT-022 | Journalisation                             | Haute    |
| INT-023 | Tests de résilience                        | Critique |

---

# 27. DÉCISIONS ARCHITECTURALES FINALES

Les décisions suivantes constituent la référence pour le développement.

| Élément                  | Décision                           |
| ------------------------ | ---------------------------------- |
| Backend                  | Laravel                            |
| Frontend                 | PWA                                |
| Architecture             | Multi-tenant                       |
| Couche d'intégration     | Centralisée                        |
| Pattern                  | Adapter Pattern                    |
| Paiements                | Plusieurs fournisseurs possibles   |
| Email                    | Service externe interchangeable    |
| SMS                      | Service externe interchangeable    |
| WhatsApp                 | Meta Cloud API                     |
| PDF                      | Génération côté serveur            |
| Stockage                 | Filesystem Laravel / S3 Compatible |
| Calendrier principal     | Google Calendar                    |
| Calendrier secondaire    | iCalendar                          |
| Cartographie             | Fournisseur interchangeable        |
| Webhooks                 | Gestionnaire centralisé            |
| Authentification externe | API Key / OAuth 2.0                |
| Protection des secrets   | Chiffrement                        |
| Files d'attente          | Laravel Queue                      |
| Gestion des tâches       | Redis                              |
| Reprise après erreur     | Exponential Backoff                |
| Résilience               | Circuit Breaker                    |
| Monitoring               | Centralisé                         |
| Journalisation           | Centralisée et sécurisée           |

---

# 28. RÈGLES NON NÉGOCIABLES

Les règles suivantes devront être respectées pendant tout le développement de ServiceFlow.

**RÈGLE 1 :** Aucune logique métier ne devra dépendre directement du SDK d'un fournisseur externe.

**RÈGLE 2 :** Chaque fournisseur devra être accessible à travers un adaptateur.

**RÈGLE 3 :** Aucun secret ne devra être exposé dans la PWA.

**RÈGLE 4 :** Toutes les communications externes devront être sécurisées.

**RÈGLE 5 :** Tous les webhooks devront être vérifiés avant traitement.

**RÈGLE 6 :** Les événements externes devront être idempotents.

**RÈGLE 7 :** Les paiements devront être vérifiés côté serveur.

**RÈGLE 8 :** Les données des entreprises devront rester strictement isolées.

**RÈGLE 9 :** Les erreurs externes ne devront pas provoquer la perte des données métier.

**RÈGLE 10 :** Les opérations pouvant être exécutées en arrière-plan devront utiliser les files Laravel.

**RÈGLE 11 :** Les intégrations devront pouvoir être désactivées individuellement.

**RÈGLE 12 :** Les fournisseurs devront pouvoir être remplacés sans réécriture des modules métier.

**RÈGLE 13 :** Les opérations financières ne devront jamais être rejouées aveuglément.

**RÈGLE 14 :** Les consommations externes devront être mesurables.

**RÈGLE 15 :** Toute nouvelle intégration devra être accompagnée de tests et d'une documentation technique.

---

# 29. CONCLUSION

Ce document définit l'architecture de communication entre ServiceFlow et les services externes.

L'objectif est de garantir que ServiceFlow reste indépendant des fournisseurs, même lorsque ses fonctionnalités évoluent.

L'utilisation d'une couche d'intégration centralisée permettra notamment :

- D'ajouter facilement de nouveaux moyens de paiement.
- De remplacer un fournisseur d'emails.
- D'intégrer de nouveaux services de communication.
- De connecter différents calendriers.
- D'améliorer la résilience du système.
- De sécuriser les échanges.
- De contrôler les coûts.
- De faciliter la maintenance.

**Décision finale :**

Toutes les intégrations externes de ServiceFlow devront respecter l'architecture définie dans ce document.

Aucune intégration directe et non documentée ne devra être ajoutée au cœur de l'application.

**STATUT : DOCUMENT 15 — SPÉCIFICATIONS DES INTÉGRATIONS EXTERNES DÉFINIES.**

---

# 30. RÉFÉRENCES TECHNIQUES OFFICIELLES

Documentation à utiliser pendant le développement :

- [Laravel Documentation](https://laravel.com/docs?utm_source=chatgpt.com)
- [FedaPay Documentation](https://docs-v1.fedapay.com/?utm_source=chatgpt.com)
- [KKiaPay Documentation](https://docs.kkiapay.me/?utm_source=chatgpt.com)
- [Flutterwave API](https://developer.flutterwave.com/api?utm_source=chatgpt.com)
- [Meta WhatsApp Business Platform](https://developers.facebook.com/documentation/business-messaging/whatsapp/overview?utm_source=chatgpt.com)
- [Google Calendar API](https://developers.google.com/workspace/calendar/api/guides/overview?utm_source=chatgpt.com)
- [Google Calendar Push Notifications](https://developers.google.com/workspace/calendar/api/guides/push?utm_source=chatgpt.com)
- [Google Maps Platform](https://developers.google.com/maps/documentation/places/web-service/quick-reference?utm_source=chatgpt.com)
- [Resend Documentation](https://resend.com/features/email-api?utm_source=chatgpt.com)

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant défini les **15 grands documents de référence de ServiceFlow**.

Je recommande de préparer le document suivant :

## 11 — SUBSCRIPTION_AND_SAAS_BILLING_SPECIFICATIONS

Ce document sera particulièrement important puisqu'il définira comment ServiceFlow gagnera de l'argent grâce aux abonnements de ses entreprises clientes.

Il devra préciser :

1. Les différentes offres d'abonnement.
2. Les fonctionnalités incluses dans chaque offre.
3. Les limites d'utilisation.
4. La gestion des abonnements mensuels et annuels.
5. La période d'essai gratuite.
6. La facturation récurrente.
7. Les renouvellements automatiques.
8. Les paiements échoués.
9. Les retards de paiement.
10. La suspension des comptes.
11. La réactivation des abonnements.
12. Les changements de formule.
13. Les remboursements.
14. Les coupons et réductions.
15. La gestion des revenus SaaS.
16. Le tableau de bord Super Admin.
17. Les règles de facturation.
18. Les webhooks d'abonnement.
19. Les statistiques de revenus (MRR, ARR, churn).
20. Les règles de résiliation.

**Point architectural important :** les paiements des clients des entreprises et les paiements des abonnements ServiceFlow devront rester deux systèmes financiers distincts.

C'est indispensable pour construire un véritable SaaS commercialisable et évolutif.

Nous allons maintenant préparer le **document 11 — SUBSCRIPTION_AND_SAAS_BILLING_SPECIFICATIONS**.

Ce document est fondamental pour ServiceFlow : il définit le modèle économique du SaaS, la manière dont les entreprises clientes paient leur abonnement et les mécanismes permettant de gérer automatiquement les revenus de la plateforme.

Je recommande une architecture dans laquelle **ServiceFlow contrôle intégralement les abonnements de ses entreprises clientes**, indépendamment des paiements que ces entreprises encaissent auprès de leurs propres clients.

Voici le document de référence complet.

---
