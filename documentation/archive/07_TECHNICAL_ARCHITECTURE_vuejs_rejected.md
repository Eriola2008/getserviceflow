Parfait. Nous allons rédiger le document **07 — TECHNICAL\_ARCHITECTURE** de ServiceFlow avec une approche professionnelle, précise et directement exploitable par un développeur ou une équipe technique.

Je retiens les deux décisions déjà prises \:

- **Frontend \:** PWA (Progressive Web App).
- **Backend \:** Laravel.
- **Architecture \:** SaaS multi-tenant, évolutif et sécurisé.
- **Objectif \:** construire une base technique solide, sans complexifier inutilement le MVP.

Voici le document de référence.

# 07 — TECHNICAL_ARCHITECTURE

**Projet :** ServiceFlow\
**Document :** Technical Architecture\
**Version :** 1.0\
**Statut :** Architecture de référence\
**Date :** Décembre 2026

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'architecture technique de ServiceFlow.

Il décrit les technologies, les composants logiciels, les interactions entre les différents modules, la structure de la base de données, la sécurité, les performances et les choix techniques nécessaires à la construction du produit.

Il constitue une référence pour :

- Le développement frontend.
- Le développement backend.
- La conception de la base de données.
- La sécurité et la gestion des accès.
- Le déploiement et l'infrastructure.
- La maintenance et les évolutions futures.

L'objectif est de construire une architecture suffisamment robuste pour accueillir les premiers clients, tout en permettant une croissance progressive du produit.

# 2. VISION TECHNIQUE

ServiceFlow sera développé comme une application SaaS accessible depuis un navigateur web et installable sur les appareils compatibles grâce à la technologie PWA.

L'application reposera sur une architecture client-serveur.

Le backend Laravel centralisera la logique métier, les autorisations, la gestion des données et les interactions avec les services externes.

Le frontend PWA offrira une expérience utilisateur rapide, responsive et adaptée aux ordinateurs, tablettes et smartphones.

## 2.1 Principes fondamentaux

L'architecture devra respecter les principes suivants :

1. Simplicité : éviter les architectures inutilement complexes.
2. Modularité : séparer clairement les responsabilités fonctionnelles.
3. Sécurité : protéger les données et les accès de chaque organisation.
4. Évolutivité : permettre l'ajout de fonctionnalités sans réécriture majeure.
5. Maintenabilité : produire un code compréhensible, documenté et testable.
6. Performance : optimiser les opérations courantes.
7. Fiabilité : garantir la cohérence des données.
8. Expérience utilisateur : assurer une navigation fluide sur tous les appareils.

## 2.2 Décision architecturale principale

ServiceFlow adoptera une architecture de type :

**Modular Monolith + API REST + PWA.**

Le backend sera organisé sous forme de modules métier dans une seule application Laravel.

Cette approche permet de conserver une infrastructure simple au démarrage, tout en préparant une éventuelle séparation de certains services lorsque les besoins réels le justifieront.

Les microservices ne seront pas utilisés dans le MVP.

# 3. STACK TECHNOLOGIQUE

## 3.1 Technologies principales

| Couche           | Technologie     | Responsabilité                      |
| ---------------- | --------------- | ----------------------------------- |
| Frontend         | Vue.js 3        | Interface utilisateur               |
| Langage frontend | TypeScript      | Typage et fiabilité                 |
| Build            | Vite            | Compilation des assets              |
| UI               | Tailwind CSS    | Design responsive                   |
| Backend          | Laravel         | Logique métier                      |
| Langage backend  | PHP             | Exécution serveur                   |
| API              | REST API        | Communication frontend/backend      |
| Authentification | Laravel Sanctum | Gestion des sessions et API         |
| Base de données  | PostgreSQL      | Stockage relationnel                |
| Cache            | Redis           | Cache et gestion des tâches         |
| Queue            | Laravel Queues  | Traitements asynchrones             |
| PWA              | Service Worker  | Cache et fonctionnalités hors ligne |
| Tests backend    | Pest / PHPUnit  | Tests automatisés                   |
| Tests frontend   | Vitest          | Tests frontend                      |
| Tests navigateur | Playwright      | Tests end-to-end                    |
| Versioning       | Git             | Gestion du code                     |
| CI/CD            | GitHub Actions  | Automatisation                      |
| Serveur web      | Nginx           | Reverse proxy                       |
| Conteneurisation | Docker          | Environnement reproductible         |

**Décision :** Vue.js 3 avec TypeScript sera utilisé pour construire le frontend de la PWA. Laravel restera responsable de toutes les règles métier.

Les versions exactes des dépendances seront fixées au moment de l'initialisation du projet, en privilégiant les versions stables et compatibles.

# 4. ARCHITECTURE GLOBALE

## 4.1 Vue d'ensemble

L'application sera organisée en cinq couches principales :

1. Présentation : interface PWA.
2. Communication : API REST.
3. Application : contrôleurs et orchestration.
4. Domaine : règles métier et services.
5. Infrastructure : base de données, cache, stockage et services externes.

## 4.2 Schéma architectural

```
                  UTILISATEURS
                       |
          +------------+------------+
          |            |            |
       Desktop       Mobile       Tablet
          |            |            |
          +------------+------------+
                       |
                 PWA FRONTEND
              Vue.js 3 + TypeScript
                       |
                 HTTPS / REST
                       |
                LARAVEL BACKEND
                       |
             API / Middleware / Auth
                       |
               APPLICATION LAYER
                       |
                DOMAIN SERVICES
                       |
          +------------+------------+
          |            |            |
       PostgreSQL     Redis       Storage
          |            |            |
       Database      Cache       Documents
                       |
                 Queue Workers
                       |
              Services externes
```

## 4.3 Responsabilités

**Frontend :**

- Affichage des interfaces.
- Gestion de la navigation.
- Validation ergonomique des formulaires.
- Gestion de l'état de l'application.
- Communication avec l'API.
- Gestion du cache local.
- Synchronisation des opérations hors ligne compatibles.

**Backend :**

- Authentification.
- Autorisations.
- Gestion multi-tenant.
- Validation métier.
- Gestion des transactions.
- Exposition des endpoints API.
- Gestion des notifications.
- Traitements asynchrones.

**Base de données :**

- Stockage des organisations.
- Utilisateurs.
- Clients.
- Services.
- Rendez-vous et interventions.
- Documents.
- Factures.
- Historique des activités.

# 5. ARCHITECTURE MULTI-TENANT

Le multi-tenancy est un élément central de ServiceFlow.

Chaque entreprise cliente disposera de son propre espace de travail.

Les organisations ne devront jamais pouvoir consulter ou modifier les données appartenant à une autre organisation.

## 5.1 Stratégie retenue

ServiceFlow utilisera une architecture :

**Single Database + Shared Schema + tenant_id.**

Toutes les organisations partageront la même base PostgreSQL.

Les tables contenant des données propres aux organisations comporteront un champ `tenant_id`.

Exemple :

```
tenants
  id
  name
  slug
  subscription_status
  created_at

users
  id
  name
  email
  password

clients
  id
  tenant_id
  name
  email
  phone

appointments
  id
  tenant_id
  client_id
  assigned_user_id
  scheduled_at
  status
```

## 5.2 Règles de sécurité multi-tenant

Les règles suivantes seront obligatoires :

- Chaque ressource métier devra être associée à une organisation.
- Chaque requête devra être exécutée dans le contexte du tenant authentifié.
- Les accès croisés entre organisations seront interdits.
- Les relations entre entités devront vérifier la cohérence du tenant.
- Les tâches asynchrones devront conserver le contexte du tenant.
- Les exports devront respecter l'isolation des organisations.
- Les fichiers devront être stockés dans des espaces logiques séparés.

Une vérification côté serveur sera systématique.

Le frontend ne sera jamais considéré comme une protection suffisante.

## 5.3 Isolation renforcée

Pour PostgreSQL, des contraintes composites pourront être utilisées.

Exemple :

```
ALTER TABLE clients
ADD CONSTRAINT clients_tenant_id_id_unique
UNIQUE (tenant_id, id);

ALTER TABLE appointments
ADD CONSTRAINT appointments_client_tenant_fk
FOREIGN KEY (tenant_id, client_id)
REFERENCES clients (tenant_id, id);
```

Cette approche permet d'éviter certaines associations incohérentes entre organisations.

Des tests automatisés devront vérifier les tentatives d'accès inter-tenant.

# 6. ARCHITECTURE FRONTEND — PWA

## 6.1 Objectif

La PWA permettra d'utiliser ServiceFlow depuis un navigateur moderne et de l'installer sur les appareils compatibles.

Elle devra proposer une expérience proche d'une application native.

## 6.2 Structure frontend

Organisation proposée :

```
frontend/
│
├── public/
│   ├── icons/
│   ├── manifest.webmanifest
│   └── favicon.ico
│
├── src/
│   ├── assets/
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── forms/
│   │   ├── tables/
│   │   └── layout/
│   │
│   ├── layouts/
│   │
│   ├── pages/
│   │   ├── dashboard/
│   │   ├── clients/
│   │   ├── services/
│   │   ├── appointments/
│   │   ├── tasks/
│   │   ├── invoices/
│   │   └── settings/
│   │
│   ├── modules/
│   │
│   ├── router/
│   │
│   ├── stores/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── auth/
│   │   └── sync/
│   │
│   ├── composables/
│   │
│   ├── types/
│   │
│   ├── utils/
│   │
│   ├── App.vue
│   └── main.ts
│
└── tests/
```

## 6.3 Gestion de l'état

Pinia sera utilisé pour gérer l'état global.

Les données seront organisées en stores spécialisés :

- authStore
- tenantStore
- userStore
- clientStore
- appointmentStore
- notificationStore
- settingsStore

Les données temporaires propres aux composants resteront locales.

## 6.4 Navigation

Vue Router assurera la navigation.

Les routes seront protégées selon :

- L'état d'authentification.
- L'appartenance à une organisation.
- Le rôle de l'utilisateur.
- Les permissions fonctionnelles.
- L'état de l'abonnement, lorsque nécessaire.

La protection frontend améliorera l'expérience utilisateur, mais toutes les autorisations seront également contrôlées par Laravel.

# 7. ARCHITECTURE PWA ET MODE HORS LIGNE

## 7.1 Fonctionnalités PWA

ServiceFlow devra intégrer :

- Web App Manifest.
- Service Worker.
- Installation sur appareils compatibles.
- Cache des ressources statiques.
- Gestion des états de connexion.
- Notifications compatibles avec les plateformes prises en charge.

## 7.2 Stratégie de cache

Trois stratégies seront utilisées.

**Cache First**

Pour les ressources statiques :

- CSS.
- JavaScript.
- Icônes.
- Polices.
- Images statiques.

**Network First**

Pour les informations qui doivent rester relativement récentes :

- Tableau de bord.
- Listes de clients.
- Rendez-vous.
- Données de configuration.

**Network Only**

Pour les opérations sensibles :

- Connexion.
- Déconnexion.
- Paiements.
- Modifications de permissions.
- Actions administratives critiques.

Les réponses contenant des informations privées ne devront jamais être mises en cache de manière partagée ou non maîtrisée.

## 7.3 Mode hors ligne

Le mode hors ligne sera progressif.

Les fonctionnalités autorisées en mode déconnecté pourront inclure :

- Consultation des informations préalablement synchronisées.
- Consultation de certains clients.
- Consultation de rendez-vous déjà chargés.
- Préparation de certaines modifications non sensibles.

Les opérations seront enregistrées dans une file locale avant synchronisation.

## 7.4 Synchronisation

Le processus de synchronisation sera organisé ainsi :

```
Utilisateur effectue une action
           |
           v
Connexion disponible ?
      /          \
    OUI           NON
     |             |
     v             v
Appel API     Stockage local
     |             |
     v             v
Validation      File locale
     |             |
     v             |
Mise à jour        |
     |             |
     +------<------+
           |
     Synchronisation
           |
      Confirmation
```

Chaque opération synchronisable devra posséder :

- Un identifiant unique.
- Un type d'opération.
- Une date de création.
- Un statut.
- Une clé d'idempotence.
- Une référence à la ressource concernée.

En cas de conflit, le système ne devra pas écraser silencieusement une modification serveur.

Une stratégie de résolution sera définie selon le type de donnée.

Les paiements et opérations financières ne seront pas exécutables hors ligne.

# 8. ARCHITECTURE BACKEND — LARAVEL

## 8.1 Organisation générale

Le backend adoptera une architecture modulaire.

Chaque module contiendra ses responsabilités propres.

Structure proposée :

```
backend/
│
├── app/
│   │
│   ├── Modules/
│   │   ├── Authentication/
│   │   ├── Tenants/
│   │   ├── Users/
│   │   ├── Roles/
│   │   ├── Clients/
│   │   ├── Services/
│   │   ├── Appointments/
│   │   ├── Tasks/
│   │   ├── Invoices/
│   │   ├── Payments/
│   │   ├── Notifications/
│   │   ├── Reports/
│   │   └── Subscriptions/
│   │
│   ├── Http/
│   │   ├── Controllers/
│   │   ├── Middleware/
│   │   └── Requests/
│   │
│   ├── Policies/
│   ├── Providers/
│   └── Support/
│
├── bootstrap/
├── config/
├── database/
│   ├── migrations/
│   ├── seeders/
│   └── factories/
│
├── routes/
├── storage/
├── tests/
└── composer.json
```

## 8.2 Responsabilités des modules

**Authentication**

- Inscription.
- Connexion.
- Déconnexion.
- Réinitialisation du mot de passe.
- Gestion des sessions.

**Tenants**

- Création des organisations.
- Paramètres de l'entreprise.
- Isolation des données.
- Gestion du contexte tenant.

**Users**

- Gestion des membres.
- Invitations.
- Profils.
- Activation et désactivation.

**Roles**

- Rôles.
- Permissions.
- Contrôle des accès.

**Clients**

- Création des clients.
- Coordonnées.
- Historique.
- Notes.
- Relations commerciales.

**Services**

- Catalogue des prestations.
- Tarification.
- Durée estimée.
- Description.

**Appointments**

- Planification.
- Disponibilités.
- Affectation des collaborateurs.
- Statuts.
- Annulations.

**Tasks**

- Création des tâches.
- Affectation.
- Priorités.
- Échéances.
- Suivi.

**Invoices**

- Création des factures.
- Numérotation.
- Calculs.
- États.
- Documents PDF.

**Payments**

- Enregistrement des paiements.
- Intégration des prestataires.
- Suivi des transactions.
- Webhooks.

**Notifications**

- Notifications internes.
- Emails.
- Rappels.
- Événements.

**Reports**

- Statistiques.
- Indicateurs.
- Exports.

**Subscriptions**

- Plans.
- Abonnements.
- Limites fonctionnelles.
- Renouvellements.

# 9. CONCEPTION DE LA BASE DE DONNÉES

## 9.1 Système retenu

PostgreSQL sera utilisé comme système principal de gestion des données.

Il offrira :

- Transactions ACID.
- Contraintes relationnelles.
- Indexation.
- Requêtes complexes.
- Gestion des relations.
- Possibilités d'évolution.

## 9.2 Entités principales

La base de données sera organisée autour des entités suivantes.

| Entité        | Description                   |
| ------------- | ----------------------------- |
| tenants       | Organisations clientes        |
| users         | Comptes utilisateurs          |
| tenant_users  | Appartenance des utilisateurs |
| roles         | Rôles                         |
| permissions   | Permissions                   |
| clients       | Clients des organisations     |
| services      | Prestations proposées         |
| appointments  | Rendez-vous                   |
| tasks         | Tâches                        |
| invoices      | Factures                      |
| invoice_items | Lignes de facturation         |
| payments      | Paiements                     |
| subscriptions | Abonnements                   |
| plans         | Offres commerciales           |
| notifications | Notifications                 |
| activity_logs | Historique des activités      |
| files         | Fichiers associés             |

## 9.3 Relations principales

```
TENANTS
  |
  +---- TENANT_USERS ---- USERS
  |
  +---- CLIENTS
  |       |
  |       +---- APPOINTMENTS
  |       |
  |       +---- INVOICES
  |                |
  |                +---- INVOICE_ITEMS
  |                |
  |                +---- PAYMENTS
  |
  +---- SERVICES
  |       |
  |       +---- APPOINTMENTS
  |
  +---- TASKS
  |
  +---- SUBSCRIPTIONS
  |
  +---- ACTIVITY_LOGS
```

## 9.4 Conventions de conception

Les conventions suivantes seront appliquées :

- Identifiants internes : BIGINT ou UUID selon les besoins.
- Dates : timestamps UTC en base.
- Dates métier : conversion selon le fuseau horaire du tenant.
- Montants : stockage en unités monétaires mineures, avec devise explicite.
- Emails : normalisation avant stockage.
- Suppression : soft deletes lorsque la conservation métier l'exige.
- Indexation : sur les colonnes utilisées fréquemment dans les recherches.
- Relations : clés étrangères et contraintes d'intégrité.

## 9.5 Colonnes communes

Les tables métier devront généralement intégrer :

```
id
tenant_id
created_at
updated_at
deleted_at (si nécessaire)
```

Toutes les tables ne nécessitent pas obligatoirement ces mêmes colonnes.

Les contraintes devront être définies selon la nature de chaque entité.

# 10. API REST

## 10.1 Principes

L'API sera versionnée.

Préfixe :

```
/api/v1/
```

Elle retournera des réponses JSON normalisées.

Exemple de réponse réussie :

```
{
  "success": true,
  "message": "Client created successfully",
  "data": {
    "id": 125,
    "name": "Entreprise Exemple"
  }
}
```

Exemple de réponse d'erreur :

```
{
  "success": false,
  "message": "Validation failed",
  "errors": {
    "email": [
      "The email field is invalid."
    ]
  }
}
```

## 10.2 Endpoints principaux

**Authentification**

```
POST /api/v1/register
POST /api/v1/login
POST /api/v1/logout
GET  /api/v1/me
POST /api/v1/forgot-password
POST /api/v1/reset-password
```

**Organisations**

```
GET    /api/v1/tenant
PATCH  /api/v1/tenant
GET    /api/v1/tenant/members
POST   /api/v1/tenant/invitations
DELETE /api/v1/tenant/members/{id}
```

**Clients**

```
GET    /api/v1/clients
POST   /api/v1/clients
GET    /api/v1/clients/{id}
PATCH  /api/v1/clients/{id}
DELETE /api/v1/clients/{id}
```

**Services**

```
GET    /api/v1/services
POST   /api/v1/services
GET    /api/v1/services/{id}
PATCH  /api/v1/services/{id}
DELETE /api/v1/services/{id}
```

**Rendez-vous**

```
GET    /api/v1/appointments
POST   /api/v1/appointments
GET    /api/v1/appointments/{id}
PATCH  /api/v1/appointments/{id}
DELETE /api/v1/appointments/{id}
```

**Tâches**

```
GET    /api/v1/tasks
POST   /api/v1/tasks
GET    /api/v1/tasks/{id}
PATCH  /api/v1/tasks/{id}
DELETE /api/v1/tasks/{id}
```

**Facturation**

```
GET    /api/v1/invoices
POST   /api/v1/invoices
GET    /api/v1/invoices/{id}
POST   /api/v1/invoices/{id}/send
POST   /api/v1/invoices/{id}/cancel
```

## 10.3 Standards API

L'API devra respecter :

- Validation serveur systématique.
- Pagination.
- Filtres.
- Tri.
- Gestion des erreurs HTTP.
- Contrôle des permissions.
- Versionnement.
- Documentation OpenAPI.
- Limitation des requêtes sensibles.

Les endpoints de liste utiliseront une pagination serveur pour éviter le chargement excessif des données.

# 11. AUTHENTIFICATION ET AUTORISATIONS

## 11.1 Authentification

Laravel Sanctum sera utilisé pour gérer l'authentification.

Pour la PWA first-party, les sessions sécurisées avec cookies seront privilégiées.

Les cookies devront utiliser les attributs appropriés :

- HttpOnly.
- Secure en production.
- SameSite adapté au déploiement.

Les protections CSRF seront activées.

Les tokens API seront réservés aux intégrations qui en ont réellement besoin.

## 11.2 Rôles initiaux

ServiceFlow proposera les rôles suivants :

| Rôle    | Responsabilité                 |
| ------- | ------------------------------ |
| Owner   | Propriétaire de l'organisation |
| Admin   | Administration                 |
| Manager | Gestion opérationnelle         |
| Staff   | Exécution des tâches           |
| Viewer  | Consultation autorisée         |

## 11.3 Permissions

Le système utilisera un contrôle d'accès basé sur les rôles et permissions.

Exemples :

```
clients.view
clients.create
clients.update
clients.delete

appointments.view
appointments.create
appointments.update
appointments.cancel

invoices.view
invoices.create
invoices.send

users.view
users.invite
users.manage
```

Les autorisations seront contrôlées par Laravel Policies et Gates.

Le rôle Owner disposera des droits nécessaires à la gestion complète de son organisation.

# 12. SÉCURITÉ

La sécurité sera intégrée dès le développement initial.

## 12.1 Protection des données

- Hashage des mots de passe avec Argon2id ou bcrypt.
- HTTPS obligatoire.
- Validation stricte des entrées.
- Protection contre les injections SQL.
- Protection CSRF.
- Protection XSS.
- Contrôle des accès.
- Sécurisation des uploads.
- Limitation des tentatives de connexion.
- Journalisation des événements sensibles.

## 12.2 Protection des fichiers

Les documents seront stockés dans un espace privé.

L'accès se fera par des URL temporaires signées ou par un endpoint authentifié.

Les fichiers devront être associés à un tenant.

Le système vérifiera :

- Le type de fichier.
- La taille.
- Le propriétaire.
- Le tenant.
- Les autorisations d'accès.

## 12.3 Journalisation

Les événements sensibles seront enregistrés :

- Connexion.
- Échec de connexion.
- Changement de permissions.
- Modification des paramètres.
- Création et suppression d'enregistrements importants.
- Actions de facturation.

Les journaux ne devront pas contenir de mots de passe, secrets ou données sensibles inutiles.

# 13. GESTION DES TÂCHES ASYNCHRONES

Laravel Queues et Redis seront utilisés pour les opérations qui ne doivent pas bloquer les requêtes HTTP.

Exemples :

- Envoi d'emails.
- Génération de PDF.
- Envoi de notifications.
- Traitement de fichiers.
- Exports.
- Rappels automatiques.
- Synchronisations externes.

Les tâches devront être :

- Réessayables.
- Idempotentes lorsque nécessaire.
- Journalisées.
- Associées au bon tenant.
- Surveillées en production.

Les échecs définitifs seront enregistrés dans une file dédiée aux tâches échouées.

# 14. NOTIFICATIONS

Le système de notifications sera organisé autour de plusieurs canaux.

## 14.1 Canaux

- Notifications internes.
- Email.
- Notifications push PWA, si le navigateur et la plateforme le permettent.

## 14.2 Événements

Exemples :

```
appointment.created
appointment.updated
appointment.cancelled

task.assigned
task.completed

invoice.created
invoice.sent
payment.received

user.invited
subscription.updated
```

Chaque événement déclenchera uniquement les traitements nécessaires.

Les notifications devront respecter les préférences des utilisateurs.

# 15. STOCKAGE ET GESTION DES FICHIERS

Le stockage local du serveur ne sera pas utilisé comme solution définitive pour les documents de production.

Une abstraction de stockage Laravel permettra de changer de fournisseur sans modifier la logique métier.

Solutions envisageables :

- Stockage compatible S3.
- Stockage objet managé.
- Stockage privé du fournisseur cloud.

Les fichiers pourront comprendre :

- Logos.
- Documents clients.
- Factures PDF.
- Pièces jointes.
- Documents administratifs.

Les fichiers seront séparés logiquement par organisation.

# 16. INTÉGRATIONS EXTERNES

ServiceFlow devra pouvoir communiquer avec des prestataires externes.

## 16.1 Email

Une solution SMTP ou un fournisseur transactionnel sera utilisé.

Exemples de besoins :

- Vérification d'adresse email.
- Réinitialisation de mot de passe.
- Invitations.
- Rappels.
- Envoi de factures.

## 16.2 Paiements

L'architecture intégrera une couche d'abstraction pour les prestataires de paiement.

Le fournisseur sera sélectionné selon les pays et marchés réellement ciblés.

Le backend devra :

- Créer les demandes de paiement.
- Vérifier les confirmations.
- Valider les signatures des webhooks.
- Éviter les doubles traitements.
- Enregistrer les transactions.
- Maintenir la cohérence entre paiement et facture.

Aucune confirmation de paiement ne devra être considérée comme fiable uniquement parce qu'elle provient du navigateur.

## 16.3 Calendrier

Les intégrations calendaires pourront être ajoutées ultérieurement.

Elles ne devront pas être nécessaires au fonctionnement du cœur de l'application.

# 17. PERFORMANCE ET OPTIMISATION

Les optimisations seront réalisées progressivement.

## 17.1 Backend

- Indexation PostgreSQL.
- Pagination.
- Eager loading Eloquent.
- Cache Redis.
- Requêtes optimisées.
- Traitements asynchrones.
- Compression HTTP.
- Limitation des données retournées.

## 17.2 Frontend

- Lazy loading.
- Code splitting.
- Chargement différé des pages.
- Optimisation des images.
- Réduction des dépendances.
- Cache des ressources statiques.
- Réutilisation des composants.

## 17.3 Objectifs initiaux

Les objectifs suivants seront utilisés comme critères de validation du MVP, et non comme performances garanties avant mesure.

| Indicateur              | Objectif initial                               |
| ----------------------- | ---------------------------------------------- |
| Réponse API courante    | P95 inférieur à 500 ms                         |
| Chargement initial PWA  | Inférieur à 3 secondes sur réseau de référence |
| Disponibilité mensuelle | Objectif de 99,5 %                             |
| Erreurs serveur         | Surveillance continue                          |
| Requêtes SQL            | Pas de N+1 sur les parcours critiques          |

Les mesures devront être réalisées dans un environnement représentatif de la production.

# 18. INFRASTRUCTURE ET DÉPLOIEMENT

## 18.1 Environnements

Trois environnements seront prévus :

**Development**

- Développement local.
- Données de test.
- Debug activé.

**Staging**

- Validation fonctionnelle.
- Tests de régression.
- Vérification avant production.

**Production**

- Application publique.
- Données réelles.
- Sécurité renforcée.
- Monitoring actif.

## 18.2 Infrastructure cible

```
                  INTERNET
                     |
                   HTTPS
                     |
                  NGINX
                     |
              APPLICATION
                LARAVEL
                     |
          +----------+----------+
          |          |          |
      PostgreSQL   Redis     Storage
          |
      Backups

          |
      Queue Workers
          |
      Scheduled Jobs
```

## 18.3 Déploiement

Le déploiement sera automatisé avec GitHub Actions.

Pipeline envisagé :

```
Push Git
   |
   v
Tests automatisés
   |
   v
Analyse du code
   |
   v
Build frontend
   |
   v
Validation
   |
   v
Déploiement staging
   |
   v
Validation staging
   |
   v
Déploiement production
   |
   v
Health checks
```

Les migrations de base de données devront être compatibles avec la stratégie de déploiement et de retour arrière.

# 19. SAUVEGARDES ET RÉCUPÉRATION

Les sauvegardes seront automatisées.

Elles comprendront :

- Sauvegardes PostgreSQL.
- Sauvegardes des fichiers.
- Vérification de l'intégrité.
- Conservation selon une politique définie.
- Tests périodiques de restauration.

Les objectifs initiaux seront :

- RPO : 24 heures maximum.
- RTO : 8 heures maximum.

Ces objectifs devront être confirmés selon le fournisseur d'infrastructure et les mécanismes de sauvegarde retenus.

Une sauvegarde non testée ne sera pas considérée comme une garantie suffisante de récupération.

# 20. MONITORING ET OBSERVABILITÉ

Le système devra permettre de détecter rapidement les anomalies.

Indicateurs à surveiller :

- Disponibilité.
- Temps de réponse API.
- Taux d'erreurs.
- Utilisation CPU et RAM.
- Connexions PostgreSQL.
- Utilisation Redis.
- Tâches échouées.
- Files d'attente.
- Erreurs frontend.
- Échecs de synchronisation PWA.

Les logs seront centralisés autant que possible.

Les données sensibles seront exclues des logs.

# 21. TESTS ET QUALITÉ LOGICIELLE

La stratégie de test comportera plusieurs niveaux.

## 21.1 Tests unitaires

Vérification des règles métier isolées.

Exemples :

- Calculs de factures.
- Validation des statuts.
- Gestion des permissions.
- Calcul des disponibilités.

## 21.2 Tests d'intégration

Vérification des interactions entre modules.

Exemples :

- Création d'un rendez-vous.
- Association d'un client.
- Création d'une facture.
- Enregistrement d'un paiement.

## 21.3 Tests multi-tenant

Ces tests seront obligatoires.

Ils vérifieront :

- L'impossibilité de consulter un client d'un autre tenant.
- L'impossibilité de modifier un rendez-vous externe.
- L'isolation des fichiers.
- L'isolation des exports.
- La sécurité des tâches asynchrones.

## 21.4 Tests frontend

- Navigation.
- Formulaires.
- Gestion des erreurs.
- Responsive design.
- États de chargement.
- Mode hors ligne.
- Synchronisation.

## 21.5 Tests end-to-end

Les parcours critiques seront testés avec Playwright.

Exemple :

```
Inscription
   |
Création organisation
   |
Invitation collaborateur
   |
Création client
   |
Création prestation
   |
Planification rendez-vous
   |
Création facture
```

# 22. GESTION DES ERREURS

Les erreurs seront normalisées.

Catégories :

- Validation.
- Authentification.
- Autorisation.
- Ressource inexistante.
- Conflit.
- Limitation de requêtes.
- Erreur serveur.
- Indisponibilité externe.

Les messages destinés aux utilisateurs devront être compréhensibles.

Les détails techniques resteront dans les logs.

# 23. CONVENTIONS DE DÉVELOPPEMENT

## 23.1 Backend

- Respect des conventions Laravel.
- Séparation des responsabilités.
- Form Requests pour les validations.
- Policies pour les autorisations.
- Services pour les traitements métier complexes.
- Transactions pour les opérations sensibles.
- Tests automatisés.
- Documentation des endpoints.

## 23.2 Frontend

- Composants réutilisables.
- Typage TypeScript strict.
- Séparation des vues et services API.
- Gestion centralisée des erreurs.
- Design responsive.
- Accessibilité.
- Conventions de nommage cohérentes.

## 23.3 Git

Branches proposées :

```
main
develop
feature/*
fix/*
hotfix/*
```

Les modifications importantes devront passer par une Pull Request et des tests avant intégration.

# 24. ÉVOLUTIVITÉ

L'architecture devra permettre l'ajout progressif de nouvelles fonctionnalités.

Évolutions envisageables :

- Application mobile dédiée.
- Intégrations calendaires.
- Automatisations avancées.
- Tableaux de bord avancés.
- Gestion de plusieurs établissements.
- Portail client.
- API publique.
- Intégrations comptables.
- Analytics avancés.

L'architecture modulaire facilitera ces évolutions.

Une séparation en microservices ne sera envisagée que si des contraintes mesurées de performance, de disponibilité ou d'organisation technique le justifient.

# 25. PÉRIMÈTRE TECHNIQUE DU MVP

Le MVP devra se concentrer sur les fonctionnalités essentielles.

| Fonctionnalité            | Priorité |
| ------------------------- | -------- |
| Authentification          | P0       |
| Gestion des organisations | P0       |
| Multi-tenancy             | P0       |
| Gestion des utilisateurs  | P0       |
| Rôles et permissions      | P0       |
| Gestion des clients       | P0       |
| Catalogue de services     | P0       |
| Rendez-vous               | P0       |
| Gestion des tâches        | P0       |
| Tableau de bord           | P0       |
| PWA installable           | P0       |
| Facturation               | P1       |
| Notifications email       | P1       |
| Exports                   | P1       |
| Paiements en ligne        | P2       |
| Mode hors ligne avancé    | P2       |
| Intégrations calendaires  | P2       |
| Automatisations avancées  | P2       |

Les priorités pourront être ajustées en fonction du périmètre produit définitivement validé.

# 26. RISQUES TECHNIQUES ET MESURES PRÉVENTIVES

| Risque                        | Mesure préventive                  |
| ----------------------------- | ---------------------------------- |
| Fuite de données inter-tenant | Isolation serveur et tests dédiés  |
| Complexité excessive          | Modular Monolith                   |
| Conflits hors ligne           | Synchronisation contrôlée          |
| Perte de données              | Sauvegardes et restauration testée |
| Ralentissement API            | Indexation et monitoring           |
| Double paiement               | Idempotence et validation serveur  |
| Erreurs de permissions        | Policies et tests                  |
| Dépendance externe            | Abstraction des fournisseurs       |
| Évolution difficile           | Modules indépendants               |

# 27. DÉCISIONS TECHNIQUES FINALES

Les décisions structurantes sont les suivantes :

| Sujet            | Décision                     |
| ---------------- | ---------------------------- |
| Type de produit  | SaaS multi-tenant            |
| Frontend         | Vue.js 3                     |
| Langage frontend | TypeScript                   |
| Interface        | PWA                          |
| CSS              | Tailwind CSS                 |
| Backend          | Laravel                      |
| API              | REST                         |
| Authentification | Laravel Sanctum              |
| Base de données  | PostgreSQL                   |
| Cache            | Redis                        |
| Architecture     | Modular Monolith             |
| Stockage         | Object Storage compatible S3 |
| Tests            | Pest, Vitest, Playwright     |
| CI/CD            | GitHub Actions               |
| Serveur web      | Nginx                        |
| Conteneurs       | Docker                       |
| Communication    | HTTPS                        |

# 28. CONDITIONS DE VALIDATION DE L'ARCHITECTURE

L'architecture sera considérée comme suffisamment validée lorsque les points suivants seront démontrés :

- Le frontend PWA communique correctement avec Laravel.
- L'authentification fonctionne.
- La création d'une organisation fonctionne.
- Le système multi-tenant est opérationnel.
- Les données sont isolées entre organisations.
- Les rôles et permissions sont fonctionnels.
- Les principaux endpoints API sont documentés.
- PostgreSQL et Redis fonctionnent correctement.
- Les tâches asynchrones sont exécutées correctement.
- La PWA est installable sur les plateformes compatibles.
- Le cache ne divulgue aucune donnée privée.
- Les tests automatisés passent.
- Les sauvegardes sont vérifiées.
- Le déploiement staging est fonctionnel.
- Le monitoring de base est opérationnel.

# 29. CONCLUSION

ServiceFlow reposera sur une architecture SaaS moderne, modulaire, sécurisée et évolutive.

Le choix d'une PWA associée à Laravel, Vue.js et PostgreSQL permet de construire un produit professionnel sans introduire prématurément la complexité des microservices.

L'architecture multi-tenant constitue le fondement technique du produit.

La priorité sera donnée à la fiabilité du cœur métier, à l'isolation des données, à la qualité de l'expérience utilisateur et à la maintenabilité du code.

Cette architecture constitue la référence technique pour la phase de conception détaillée et le démarrage du développement de ServiceFlow.

---

**FIN DU DOCUMENT 07 — TECHNICAL_ARCHITECTURE**

**Projet : ServiceFlow**\
**Version : 1.0**\
**Statut : Document de référence technique**



---

## Points importants à verrouiller avant le développement

Il y a quatre décisions qui méritent une validation particulière \:

1. **Multi-tenancy \:** nous conservons une base PostgreSQL partagée avec isolation par `tenant_id`\.
2. **Frontend \:** Vue.js 3 + TypeScript pour éviter de mélanger toute la logique d'interface avec Laravel.
3. **Architecture \:** Modular Monolith plutôt que microservices.
4. **PWA \:** fonctionnement hors ligne progressif, avec synchronisation contrôlée.

Mon conseil : ne commençons pas encore à coder. Il faut d'abord vérifier que les documents fonctionnels, techniques et commerciaux décrivent exactement le même produit.

**Prochaine étape \:** préparer le document **08 — DATABASE\_SCHEMA**, avec les tables, colonnes, types de données, clés primaires, clés étrangères, index, contraintes et relations détaillées de ServiceFlow.