# 05 — API SPECIFICATIONS

> **Portée :** V1 pour les routes internes consommées par l'app Inertia · V2+ pour l'exposition d'une API publique REST/Sanctum à des tiers
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Les routes ci-dessous restent valides comme contrat de données interne à l'app Laravel+Inertia (D2) ; leur exposition publique versionnée est différée. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 10 — API_SPECIFICATIONS)_

**Projet :** ServiceFlow  
**Type :** SaaS Multi-Tenant  
**Backend :** Laravel  
**Frontend :** Progressive Web App (PWA)  
**Architecture API :** RESTful API  
**Format des échanges :** JSON  
**Authentification :** Laravel Sanctum  
**Version API :** v1  
**Statut :** Spécification technique de référence

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit les spécifications fonctionnelles et techniques de l'API REST de ServiceFlow.

Il constitue le contrat d'intégration entre :

- Le frontend PWA.
- Le backend Laravel.
- La base de données relationnelle.
- Le système d'authentification.
- Le système de permissions.
- Les services externes éventuels.

Il doit permettre aux développeurs de construire les fonctionnalités sans devoir prendre de décisions architecturales importantes pendant l'implémentation.

Chaque endpoint doit définir :

1. Son URL.
2. Sa méthode HTTP.
3. Son objectif.
4. Ses paramètres.
5. Ses données d'entrée.
6. Ses règles de validation.
7. Ses permissions.
8. Ses middlewares.
9. Ses relations avec la base de données.
10. Ses réponses JSON.
11. Ses codes HTTP.

# 2. PRINCIPES GÉNÉRAUX DE L'API

## 2.1 Architecture REST

L'API suit les conventions REST.

Les ressources sont identifiées par des URL utilisant des noms au pluriel.

Exemples :

- `/clients`
- `/services`
- `/appointments`
- `/invoices`
- `/users`

Les méthodes HTTP respectent les conventions suivantes :

| Méthode | Utilisation                          |
| ------- | ------------------------------------ |
| GET     | Récupérer des données                |
| POST    | Créer une ressource                  |
| PUT     | Remplacer une ressource              |
| PATCH   | Modifier partiellement une ressource |
| DELETE  | Supprimer une ressource              |

## 2.2 Préfixe de version

Toutes les routes publiques sont versionnées.

`/api/v1`

Exemple :

`GET /api/v1/clients`

Une nouvelle version incompatible devra utiliser un nouveau préfixe.

## 2.3 Format des échanges

Toutes les requêtes et réponses utilisent JSON.

Header obligatoire pour les requêtes contenant un corps JSON :

`Content-Type: application/json`

Header recommandé :

`Accept: application/json`

## 2.4 Format des identifiants

Les ressources utilisent des identifiants UUID.

Exemple :

`550e8400-e29b-41d4-a716-446655440000`

Les identifiants internes ne doivent pas être exposés inutilement.

## 2.5 Dates et heures

Toutes les dates échangées par l'API utilisent le format ISO 8601.

Exemple :

`2026-12-10T14:30:00Z`

Les dates sont stockées en UTC.

L'affichage utilise le fuseau horaire configuré pour l'organisation.

## 2.6 Pagination

Les collections utilisent une pagination obligatoire.

Exemple :

`GET /api/v1/clients?page=1&per_page=20`

Paramètres :

| Paramètre        | Type    | Valeur        |
| ---------------- | ------- | ------------- |
| page             | Integer | 1 par défaut  |
| per_page         | Integer | 20 par défaut |
| per_page maximum | Integer | 100           |

Réponse :

{
"data": [],
"meta": {
"current_page": 1,
"per_page": 20,
"total": 150,
"last_page": 8
}
}

## 2.7 Filtrage et recherche

Les endpoints de collection doivent supporter les filtres pertinents.

Exemples :

`GET /api/v1/clients?search=Jean`

`GET /api/v1/appointments?status=confirmed`

`GET /api/v1/invoices?payment_status=paid`

`GET /api/v1/appointments?date_from=2026-12-01&date_to=2026-12-31`

Les filtres non autorisés doivent être rejetés ou ignorés selon le contrat spécifique de chaque endpoint. Les filtres invalides ne doivent jamais modifier les règles d'autorisation.

# 3. AUTHENTIFICATION ET SÉCURITÉ

## 3.1 Authentification

ServiceFlow utilise Laravel Sanctum.

Les endpoints privés nécessitent une authentification valide.

Pour la PWA, l'authentification par session et cookies sécurisés est privilégiée lorsque frontend et backend sont configurés pour fonctionner dans un même contexte de confiance.

Les tokens personnels peuvent être utilisés pour les intégrations autorisées.

## 3.2 Middlewares globaux

| Middleware       | Fonction                           |
| ---------------- | ---------------------------------- |
| `api`            | Groupe des routes API              |
| `auth:sanctum`   | Vérification de l'authentification |
| `verified`       | Vérification de l'adresse email    |
| `throttle`       | Limitation du nombre de requêtes   |
| `tenant.resolve` | Identification du tenant           |
| `tenant.active`  | Vérification de son statut         |
| `permission`     | Vérification des autorisations     |
| `account.active` | Vérification du compte utilisateur |

Les noms personnalisés sont des alias à enregistrer dans Laravel.

## 3.3 Isolation multi-tenant

Toute ressource appartenant à une organisation doit être limitée au tenant courant.

Exemple :

Un utilisateur appartenant à l'organisation A ne peut jamais consulter les clients de l'organisation B.

Cette règle doit être appliquée :

- Dans les requêtes Eloquent.
- Dans les Policies Laravel.
- Dans les services métier.
- Dans les opérations de recherche.
- Dans les exports.
- Dans les tâches asynchrones.

Ne jamais considérer un `organization_id` transmis par le frontend comme une preuve d'autorisation.

Le tenant doit être déterminé à partir du contexte authentifié et de l'adhésion de l'utilisateur.

## 3.4 Autorisation

Les permissions sont vérifiées individuellement sur chaque endpoint.

Exemples :

- `clients.view`
- `clients.create`
- `clients.update`
- `clients.delete`
- `appointments.view`
- `appointments.create`
- `appointments.update`
- `appointments.cancel`
- `invoices.view`
- `invoices.create`
- `invoices.update`
- `users.manage`
- `settings.manage`

Les permissions réelles doivent correspondre au catalogue défini dans le document 09.

# 4. FORMAT STANDARD DES RÉPONSES

## 4.1 Réponse de succès

{
"success": true,
"message": "Client récupéré avec succès.",
"data": {
"id": "uuid",
"name": "Jean Dupont",
"email": "jean@example.com"
}
}

## 4.2 Réponse de création

Code HTTP : 201.

{
"success": true,
"message": "Client créé avec succès.",
"data": {
"id": "uuid",
"name": "Jean Dupont"
}
}

## 4.3 Réponse d'erreur de validation

Code HTTP : 422.

{
"success": false,
"message": "Les données fournies sont invalides.",
"errors": {
"email": [
"Cette adresse email est déjà utilisée."
],
"name": [
"Le nom est obligatoire."
]
}
}

## 4.4 Réponse non authentifiée

Code HTTP : 401.

{
"success": false,
"message": "Authentification requise.",
"code": "UNAUTHENTICATED"
}

## 4.5 Réponse interdite

Code HTTP : 403.

{
"success": false,
"message": "Vous ne disposez pas des permissions nécessaires.",
"code": "FORBIDDEN"
}

## 4.6 Ressource introuvable

Code HTTP : 404.

{
"success": false,
"message": "Ressource introuvable.",
"code": "RESOURCE_NOT_FOUND"
}

## 4.7 Erreur serveur

Code HTTP : 500.

{
"success": false,
"message": "Une erreur interne est survenue.",
"code": "INTERNAL_SERVER_ERROR"
}

Les messages d'erreur internes, traces d'exécution et informations sensibles ne doivent jamais être exposés en production.

# 5. MODULE AUTHENTIFICATION

Base de données concernée :

- users
- sessions, si utilisées
- personal_access_tokens, si utilisés
- password_reset_tokens

## 5.1 Inscription

**POST** `/api/v1/auth/register`

Objectif : créer un compte utilisateur.

Données :

{
"name": "Jean Dupont",
"email": "jean@example.com",
"password": "StrongPassword123",
"password_confirmation": "StrongPassword123"
}

Validations :

- name : required, string, max:255.
- email : required, email, unique.
- password : required, confirmed, règles de robustesse.
- Acceptation des conditions d'utilisation si exigée par le parcours d'inscription.

Permissions : publique.

Middlewares :

- api
- throttle

Réponse : 201.

## 5.2 Connexion

**POST** `/api/v1/auth/login`

Données :

{
"email": "jean@example.com",
"password": "StrongPassword123"
}

Validations :

- email : required, email.
- password : required, string.

Traitement :

1. Vérifier les identifiants.
2. Vérifier le statut du compte.
3. Vérifier les éventuelles restrictions de connexion.
4. Initialiser la session sécurisée ou délivrer un token selon le mode utilisé.
5. Enregistrer les informations nécessaires dans les journaux de sécurité.

Permissions : publique.

Middlewares :

- api
- throttle

Réponse : 200.

## 5.3 Utilisateur connecté

**GET** `/api/v1/auth/me`

Objectif : récupérer l'utilisateur authentifié et son contexte organisationnel.

Données retournées :

- Informations utilisateur.
- Organisation active.
- Rôles.
- Permissions.
- Préférences.
- Statut du compte.

Permissions : utilisateur authentifié.

Middlewares :

- auth:sanctum
- account.active

Réponse : 200.

## 5.4 Déconnexion

**POST** `/api/v1/auth/logout`

Objectif : fermer la session ou révoquer le token courant.

Permissions : utilisateur authentifié.

Réponse : 200.

## 5.5 Demande de réinitialisation du mot de passe

**POST** `/api/v1/auth/forgot-password`

Données :

{
"email": "jean@example.com"
}

Validation :

- email : required, email.

Le message de réponse ne doit pas révéler si l'adresse existe.

Réponse : 200.

## 5.6 Réinitialisation du mot de passe

**POST** `/api/v1/auth/reset-password`

Données :

{
"email": "jean@example.com",
"token": "RESET_TOKEN",
"password": "NewStrongPassword123",
"password_confirmation": "NewStrongPassword123"
}

Réponse : 200.

## 5.7 Vérification email

**POST** `/api/v1/auth/email/verification-notification`

Objectif : renvoyer un email de vérification.

Permissions : utilisateur authentifié.

Réponse : 200.

# 6. MODULE ORGANISATIONS

Tables concernées :

- organizations
- organization_members
- roles
- permissions

## 6.1 Liste des organisations accessibles

**GET** `/api/v1/organizations`

Objectif : récupérer les organisations auxquelles l'utilisateur appartient.

Permissions :

- utilisateur authentifié.

## 6.2 Créer une organisation

**POST** `/api/v1/organizations`

Données :

{
"name": "Entreprise Exemple",
"slug": "entreprise-exemple",
"timezone": "Africa/Porto-Novo",
"currency": "XOF"
}

Validations :

- name : required, string, max:255.
- slug : required, unique, format autorisé.
- timezone : required, timezone valide.
- currency : required, code ISO 4217 valide.

Traitement :

- Création de l'organisation.
- Association du créateur.
- Attribution du rôle propriétaire.
- Initialisation des paramètres par défaut.

Permissions : création d'organisation autorisée.

Réponse : 201.

## 6.3 Consulter une organisation

**GET** `/api/v1/organizations/{organization}`

Permission : `organization.view`.

## 6.4 Modifier une organisation

**PATCH** `/api/v1/organizations/{organization}`

Données possibles :

{
"name": "Nouvelle Entreprise",
"timezone": "Africa/Porto-Novo",
"currency": "XOF"
}

Permission : `organization.update`.

## 6.5 Changer d'organisation active

**POST** `/api/v1/organizations/{organization}/switch`

Traitement :

- Vérifier l'appartenance de l'utilisateur.
- Vérifier le statut de l'organisation.
- Mettre à jour le contexte actif.
- Renouveler les informations de session si nécessaire.

Permission : membre de l'organisation.

Réponse : 200.

# 7. MODULE UTILISATEURS ET ÉQUIPES

Tables concernées :

- users
- organization_members
- roles
- permissions

## 7.1 Liste des utilisateurs

**GET** `/api/v1/users`

Filtres :

- search
- role
- status
- page
- per_page

Permission : `users.view`.

## 7.2 Consulter un utilisateur

**GET** `/api/v1/users/{user}`

Permission : `users.view`.

## 7.3 Inviter un utilisateur

**POST** `/api/v1/users/invitations`

Données :

{
"email": "collaborateur@example.com",
"role_id": "uuid"
}

Validations :

- email : required, email.
- role_id : required, exists dans le contexte organisationnel.
- Vérifier les limites du plan d'abonnement.

Traitement :

- Création de l'invitation.
- Génération d'un token sécurisé.
- Envoi de l'email.
- Enregistrement de l'expiration.

Permission : `users.invite`.

## 7.4 Modifier le rôle d'un utilisateur

**PATCH** `/api/v1/users/{user}/role`

Données :

{
"role_id": "uuid"
}

Permission : `users.manage_roles`.

Restrictions :

- Un utilisateur ne peut pas attribuer des permissions supérieures à celles qu'il possède.
- Protection du propriétaire principal.
- Vérification du tenant.

## 7.5 Désactiver un utilisateur

**PATCH** `/api/v1/users/{user}/status`

Données :

{
"status": "inactive"
}

Permission : `users.manage`.

## 7.6 Supprimer un utilisateur d'une organisation

**DELETE** `/api/v1/users/{user}`

Cette opération supprime l'adhésion organisationnelle, pas nécessairement le compte global.

Permission : `users.remove`.

# 8. MODULE CLIENTS

Tables concernées :

- clients
- organizations

## 8.1 Liste des clients

**GET** `/api/v1/clients`

Filtres :

- search
- status
- email
- phone
- created_from
- created_to
- page
- per_page

Permission : `clients.view`.

## 8.2 Créer un client

**POST** `/api/v1/clients`

Données :

{
"first_name": "Jean",
"last_name": "Dupont",
"email": "jean@example.com",
"phone": "+22990000000",
"company_name": null,
"address": "Porto-Novo",
"notes": "Client professionnel"
}

Validations :

- first_name : required, string, max:255.
- last_name : required, string, max:255.
- email : nullable, email.
- phone : nullable, string, max:30.
- company_name : nullable, string.
- address : nullable, string.
- notes : nullable, string.

Permission : `clients.create`.

Traitement :

- Affectation automatique au tenant.
- Normalisation des données.
- Enregistrement du créateur.
- Vérification des éventuelles règles de doublons.

Réponse : 201.

## 8.3 Consulter un client

**GET** `/api/v1/clients/{client}`

Permission : `clients.view`.

La réponse peut inclure :

- Coordonnées.
- Historique des rendez-vous.
- Historique des prestations.
- Historique de facturation.

Les données associées doivent être limitées aux ressources accessibles.

## 8.4 Modifier un client

**PUT** `/api/v1/clients/{client}`

Remplacement des données modifiables.

Permission : `clients.update`.

## 8.5 Modification partielle

**PATCH** `/api/v1/clients/{client}`

Permission : `clients.update`.

## 8.6 Supprimer un client

**DELETE** `/api/v1/clients/{client}`

Permission : `clients.delete`.

Restrictions :

- Respecter les relations existantes.
- Préserver l'intégrité des documents financiers.
- Utiliser une suppression logique lorsque nécessaire.

Réponse : 204.

# 9. MODULE SERVICES

Tables concernées :

- services
- service_categories, si présentes
- organizations

## 9.1 Liste des services

**GET** `/api/v1/services`

Filtres :

- search
- category_id
- status
- price_min
- price_max

Permission : `services.view`.

## 9.2 Créer un service

**POST** `/api/v1/services`

Données :

{
"name": "Consultation",
"description": "Service de consultation",
"price": 15000,
"duration_minutes": 60,
"status": "active"
}

Validations :

- name : required, string, max:255.
- description : nullable, string.
- price : required, numeric, min:0.
- duration_minutes : required, integer, min:1.
- status : in:active,inactive.

Les montants sont traités en unités monétaires entières lorsque la devise ne possède pas de subdivision pertinente.

Permission : `services.create`.

## 9.3 Consulter un service

**GET** `/api/v1/services/{service}`

Permission : `services.view`.

## 9.4 Modifier un service

**PATCH** `/api/v1/services/{service}`

Permission : `services.update`.

## 9.5 Supprimer un service

**DELETE** `/api/v1/services/{service}`

Permission : `services.delete`.

Une suppression ne doit pas altérer l'historique des prestations déjà réalisées.

# 10. MODULE RENDEZ-VOUS

> **Correction Phase 4 (audit Phase 3, finding ÉLEVÉ #3) :** le modèle d'affectation a été corrigé pour respecter le modèle officiel N:N défini dans `03_DATABASE_SCHEMA.md` §6 (table `appointment_assignments`). L'ancien champ `assigned_user_id` (singulier) contredisait le besoin V1 explicite d'« affecter un ou plusieurs employés » (`01_MVP_SPECIFICATIONS.md` §1) — il est remplacé ci-dessous par une relation plurielle, cohérente avec le modèle Eloquent `Appointment::assignedMembers()` (`belongsToMany` via `appointment_assignments`).

Tables concernées :

- appointments
- clients
- services
- organization_members (affectation, via `appointment_assignments`)
- appointment_assignments
- organizations

## 10.1 Liste des rendez-vous

**GET** `/api/v1/appointments`

Filtres :

- search
- client_id
- service_id
- assigned_to (organization_member_id — retourne les rendez-vous où ce membre figure parmi les employés affectés, via `appointment_assignments`)
- status
- date_from
- date_to
- page
- per_page

Permission : `appointments.view`.

## 10.2 Créer un rendez-vous

**POST** `/api/v1/appointments`

Données :

{
"client_id": "uuid",
"service_id": "uuid",
"assigned_member_ids": ["uuid", "uuid"],
"start_at": "2026-12-15T09:00:00Z",
"end_at": "2026-12-15T10:00:00Z",
"notes": "Première consultation"
}

Validations :

- client_id : required, UUID, client du tenant.
- service_id : required, UUID, service du tenant.
- assigned_member_ids : nullable, array d'UUID, chaque élément doit être un `organization_member` actif du tenant. Tableau vide ou absent autorisé (intervention non encore affectée).
- start_at : required, date valide.
- end_at : required, date après start_at.
- notes : nullable, string.

Traitement :

1. Vérifier l'existence du client.
2. Vérifier l'existence du service.
3. Vérifier que chaque `organization_member_id` de `assigned_member_ids` appartient au tenant et est actif.
4. Vérifier les disponibilités de chaque employé affecté.
5. Détecter les conflits horaires pour chaque employé affecté.
6. Créer le rendez-vous (`appointments`).
7. Créer une ligne `appointment_assignments` par employé affecté (transaction unique avec l'étape 6).
8. Enregistrer les événements nécessaires (`activity_logs`, notification des employés affectés).

Permission : `appointments.create` (création), `appointments.assign` (renseigner `assigned_member_ids` à la création).

Réponse : 201. Le corps de réponse inclut `assigned_members: [{id, name}, ...]` (relation chargée), pas un identifiant unique.

## 10.3 Consulter un rendez-vous

**GET** `/api/v1/appointments/{appointment}`

Réponse : inclut la relation `assigned_members` (liste, potentiellement vide ou à plusieurs éléments), jamais un champ `assigned_user_id` unique.

Permission : `appointments.view`.

## 10.4 Modifier un rendez-vous

**PATCH** `/api/v1/appointments/{appointment}`

Données modifiables :

- client_id.
- service_id.
- start_at.
- end_at.
- notes.

L'affectation des employés (`assigned_member_ids`) **n'est pas modifiable via cet endpoint** — elle passe exclusivement par les endpoints dédiés de la section 10.9, pour permettre un contrôle de permission et une notification spécifiques à l'ajout/retrait d'un employé, indépendants de la modification des autres champs du rendez-vous.

Permission : `appointments.update`.

Les conflits de disponibilité doivent être recalculés pour les employés déjà affectés si `start_at`/`end_at` changent.

## 10.9 Gestion des affectations (`appointment_assignments`)

**GET** `/api/v1/appointments/{appointment}/assignments`

Liste les employés actuellement affectés à ce rendez-vous (`organization_member_id`, `assigned_at`).

Permission : `appointments.view`.

**POST** `/api/v1/appointments/{appointment}/assignments`

Données :

{
"organization_member_id": "uuid"
}

Validations : `organization_member_id` requis, doit appartenir au tenant, doit être actif, ne doit pas déjà être affecté à ce rendez-vous (`UNIQUE(appointment_id, organization_member_id)`).

Traitement : vérifier la disponibilité de l'employé sur le créneau, détecter les conflits horaires, créer la ligne `appointment_assignments`, notifier l'employé affecté.

Permission : `appointments.assign`.

Réponse : 201.

**DELETE** `/api/v1/appointments/{appointment}/assignments/{organization_member_id}`

Retire un employé affecté. Un rendez-vous peut se retrouver sans aucun employé affecté (statut inchangé, simplement « non affecté »).

Permission : `appointments.assign`.

Réponse : 204.

## 10.5 Confirmer un rendez-vous

**POST** `/api/v1/appointments/{appointment}/confirm`

Permission : `appointments.confirm`.

## 10.6 Annuler un rendez-vous

**POST** `/api/v1/appointments/{appointment}/cancel`

Données :

{
"reason": "Demande du client"
}

Permission : `appointments.cancel`.

L'annulation doit être enregistrée dans l'historique.

## 10.7 Terminer un rendez-vous

**POST** `/api/v1/appointments/{appointment}/complete`

Permission : `appointments.complete`.

## 10.8 Supprimer un rendez-vous

**DELETE** `/api/v1/appointments/{appointment}`

Permission : `appointments.delete`.

Les règles de conservation de l'historique doivent être respectées.

# 11. MODULE DISPONIBILITÉS

Tables concernées :

- availability_schedules, si présentes
- availability_exceptions, si présentes
- appointments
- users
- organizations

## 11.1 Consulter les disponibilités

**GET** `/api/v1/availability`

Paramètres :

- user_id
- service_id
- date
- duration_minutes

Permission : `availability.view`.

## 11.2 Créer une règle de disponibilité

**POST** `/api/v1/availability`

Données :

{
"user_id": "uuid",
"day_of_week": 1,
"start_time": "09:00",
"end_time": "17:00"
}

Validations :

- user_id : UUID valide et appartenant au tenant.
- day_of_week : integer entre 0 et 6.
- start_time : format H:i.
- end_time : format H:i et après start_time.

Permission : `availability.manage`.

## 11.3 Modifier une disponibilité

**PATCH** `/api/v1/availability/{availability}`

Permission : `availability.manage`.

## 11.4 Supprimer une disponibilité

**DELETE** `/api/v1/availability/{availability}`

Permission : `availability.manage`.

# 12. MODULE DEVIS

Tables concernées :

- quotes
- quote_items
- clients
- services

## 12.1 Liste des devis

**GET** `/api/v1/quotes`

Filtres :

- client_id
- status
- date_from
- date_to

Permission : `quotes.view`.

## 12.2 Créer un devis

**POST** `/api/v1/quotes`

Données :

{
"client_id": "uuid",
"valid_until": "2026-12-31",
"notes": "Devis de prestation",
"items": [
{
"description": "Prestation principale",
"quantity": 2,
"unit_price": 15000,
"tax_rate": 18
}
]
}

Validations :

- client_id : required, client du tenant.
- valid_until : nullable, date valide.
- items : required, array, min:1.
- description : required.
- quantity : required, numeric, min:0.001.
- unit_price : required, numeric, min:0.
- tax_rate : numeric, min:0, max:100.

Traitement :

- Calcul des sous-totaux.
- Calcul des taxes.
- Calcul du total.
- Attribution d'un numéro de devis.
- Enregistrement transactionnel.

Les calculs financiers sont toujours effectués côté serveur.

Permission : `quotes.create`.

## 12.3 Consulter un devis

**GET** `/api/v1/quotes/{quote}`

Permission : `quotes.view`.

## 12.4 Modifier un devis

**PATCH** `/api/v1/quotes/{quote}`

Permission : `quotes.update`.

Un devis déjà accepté ou converti en facture ne doit pas être modifié librement.

## 12.5 Envoyer un devis

**POST** `/api/v1/quotes/{quote}/send`

Permission : `quotes.send`.

## 12.6 Accepter un devis

**POST** `/api/v1/quotes/{quote}/accept`

Permission : `quotes.accept`.

## 12.7 Refuser un devis

**POST** `/api/v1/quotes/{quote}/reject`

Données :

{
"reason": "Prestation non retenue"
}

Permission : `quotes.reject`.

## 12.8 Convertir un devis en facture

**POST** `/api/v1/quotes/{quote}/convert-to-invoice`

Permission : `invoices.create`.

Traitement :

- Vérifier que le devis peut être converti.
- Créer la facture.
- Copier les lignes du devis.
- Conserver le lien avec le devis d'origine.
- Exécuter la transaction en base de données.

Réponse : 201.

# 13. MODULE FACTURATION

Tables concernées :

- invoices
- invoice_items
- clients
- quotes
- organizations

## 13.1 Liste des factures

**GET** `/api/v1/invoices`

Filtres :

- client_id
- status
- payment_status
- date_from
- date_to
- search

Permission : `invoices.view`.

## 13.2 Créer une facture

**POST** `/api/v1/invoices`

Données :

{
"client_id": "uuid",
"due_date": "2026-12-31",
"notes": "Facture de prestation",
"items": [
{
"description": "Prestation",
"quantity": 1,
"unit_price": 25000,
"tax_rate": 18
}
]
}

Validations :

- client_id : required.
- due_date : nullable, date valide.
- items : required, array, min:1.
- quantity : numeric, min:0.001.
- unit_price : numeric, min:0.
- tax_rate : numeric, min:0, max:100.

Traitement :

- Calcul des montants.
- Génération du numéro de facture.
- Calcul du total.
- Enregistrement transactionnel.
- Protection contre les doublons.

Permission : `invoices.create`.

## 13.3 Consulter une facture

**GET** `/api/v1/invoices/{invoice}`

Permission : `invoices.view`.

## 13.4 Modifier une facture

**PATCH** `/api/v1/invoices/{invoice}`

Permission : `invoices.update`.

Restrictions :

Une facture finalisée ne peut pas être modifiée comme un simple brouillon.

Toute correction doit respecter les règles de traçabilité comptable.

## 13.5 Émettre une facture

**POST** `/api/v1/invoices/{invoice}/issue`

Permission : `invoices.issue`.

Traitement :

- Vérification des données.
- Attribution définitive du numéro.
- Enregistrement de la date d'émission.
- Passage au statut approprié.
- Verrouillage des champs financiers sensibles.

## 13.6 Envoyer une facture

**POST** `/api/v1/invoices/{invoice}/send`

Permission : `invoices.send`.

## 13.7 Annuler une facture

**POST** `/api/v1/invoices/{invoice}/cancel`

Données :

{
"reason": "Erreur de facturation"
}

Permission : `invoices.cancel`.

Les factures émises doivent conserver leur historique. L'annulation doit respecter les obligations légales applicables.

## 13.8 Télécharger une facture PDF

**GET** `/api/v1/invoices/{invoice}/pdf`

Permission : `invoices.view`.

Réponse : PDF.

Le fichier doit être généré ou récupéré de manière sécurisée.

# 14. MODULE PAIEMENTS

Tables concernées :

- payments
- invoices
- clients
- organizations

## 14.1 Liste des paiements

**GET** `/api/v1/payments`

Filtres :

- invoice_id
- client_id
- status
- method
- date_from
- date_to

Permission : `payments.view`.

## 14.2 Enregistrer un paiement

**POST** `/api/v1/payments`

Données :

{
"invoice_id": "uuid",
"amount": 25000,
"method": "bank_transfer",
"reference": "PAY-001",
"paid_at": "2026-12-10T10:00:00Z"
}

Validations :

- invoice_id : required, facture du tenant.
- amount : required, numeric, greater than zero.
- method : méthode autorisée.
- reference : nullable, string.
- paid_at : date valide.

Traitement :

- Vérifier la facture.
- Vérifier le montant restant.
- Enregistrer le paiement.
- Mettre à jour le solde.
- Calculer le statut de paiement.
- Conserver l'historique.

Permission : `payments.create`.

Réponse : 201.

## 14.3 Consulter un paiement

**GET** `/api/v1/payments/{payment}`

Permission : `payments.view`.

## 14.4 Rembourser un paiement

**POST** `/api/v1/payments/{payment}/refund`

Données :

{
"amount": 10000,
"reason": "Remboursement partiel"
}

Permission : `payments.refund`.

Le remboursement doit être enregistré comme une opération distincte ou un mouvement financier traçable.

Ne jamais supprimer un paiement pour simuler un remboursement.

# 15. MODULE TABLEAU DE BORD

Les données du tableau de bord sont calculées côté serveur.

## 15.1 Statistiques générales

**GET** `/api/v1/dashboard/overview`

Permission : `dashboard.view`.

Données retournées :

{
"data": {
"clients_count": 120,
"appointments_count": 45,
"invoices_count": 32,
"revenue": 850000,
"pending_payments": 120000
}
}

Les valeurs sont des exemples de structure, pas des données réelles.

## 15.2 Activité récente

**GET** `/api/v1/dashboard/recent-activity`

Permission : `dashboard.view`.

Paramètres :

- limit
- page

## 15.3 Statistiques financières

**GET** `/api/v1/dashboard/financial-statistics`

Paramètres :

- date_from
- date_to
- period

Permission : `reports.financial.view`.

## 15.4 Statistiques des rendez-vous

**GET** `/api/v1/dashboard/appointment-statistics`

Paramètres :

- date_from
- date_to
- group_by

Permission : `reports.appointments.view`.

# 16. MODULE NOTIFICATIONS

Tables concernées :

- notifications
- users
- organization_members

## 16.1 Liste des notifications

**GET** `/api/v1/notifications`

Permission : utilisateur authentifié.

## 16.2 Nombre de notifications non lues

**GET** `/api/v1/notifications/unread-count`

Réponse :

{
"data": {
"unread_count": 5
}
}

## 16.3 Marquer une notification comme lue

**PATCH** `/api/v1/notifications/{notification}/read`

Permission : propriétaire de la notification.

## 16.4 Tout marquer comme lu

**POST** `/api/v1/notifications/read-all`

Permission : utilisateur authentifié.

## 16.5 Supprimer une notification

**DELETE** `/api/v1/notifications/{notification}`

Permission : propriétaire de la notification.

# 17. MODULE PARAMÈTRES

Tables concernées :

- organizations
- organization_settings, si présente
- users

## 17.1 Paramètres de l'organisation

**GET** `/api/v1/settings/organization`

Permission : `settings.view`.

## 17.2 Modifier les paramètres

**PATCH** `/api/v1/settings/organization`

Données possibles :

{
"timezone": "Africa/Porto-Novo",
"currency": "XOF",
"language": "fr"
}

Permission : `settings.manage`.

## 17.3 Préférences utilisateur

**GET** `/api/v1/settings/profile`

Permission : utilisateur authentifié.

## 17.4 Modifier les préférences

**PATCH** `/api/v1/settings/profile`

Données possibles :

{
"language": "fr",
"timezone": "Africa/Porto-Novo"
}

Permission : utilisateur authentifié.

# 18. MODULE FICHIERS ET DOCUMENTS

Tables concernées :

- media, si utilisée
- documents, si présente
- invoices
- quotes

## 18.1 Téléverser un fichier

**POST** `/api/v1/files`

Content-Type : multipart/form-data.

Champs :

- file
- category
- related_type, si autorisé.
- related_id, si autorisé.

Validations :

- Taille maximale configurable.
- Extensions autorisées.
- Vérification du type MIME réel.
- Nom de fichier généré côté serveur.
- Contrôle antivirus si disponible.

Permission : `files.upload`.

## 18.2 Télécharger un fichier

**GET** `/api/v1/files/{file}/download`

Permission : `files.view`.

Le téléchargement doit vérifier le tenant et les droits d'accès à la ressource associée.

## 18.3 Supprimer un fichier

**DELETE** `/api/v1/files/{file}`

Permission : `files.delete`.

Les fichiers liés à des documents financiers finalisés doivent respecter les règles de conservation.

# 19. MODULE JOURNAL D'AUDIT

Tables concernées :

- audit_logs
- users
- organizations

## 19.1 Consulter le journal

**GET** `/api/v1/audit-logs`

Filtres :

- user_id
- action
- resource_type
- date_from
- date_to

Permission : `audit_logs.view`.

## 19.2 Consulter une entrée

**GET** `/api/v1/audit-logs/{auditLog}`

Permission : `audit_logs.view`.

Les entrées d'audit ne peuvent pas être modifiées ou supprimées par les utilisateurs ordinaires.

# 20. CODES HTTP

| Code | Signification               |
| ---- | --------------------------- |
| 200  | Succès                      |
| 201  | Ressource créée             |
| 202  | Traitement accepté          |
| 204  | Succès sans contenu         |
| 400  | Requête incorrecte          |
| 401  | Non authentifié             |
| 403  | Accès interdit              |
| 404  | Ressource introuvable       |
| 405  | Méthode non autorisée       |
| 409  | Conflit                     |
| 413  | Fichier trop volumineux     |
| 415  | Type de contenu non accepté |
| 422  | Erreur de validation        |
| 429  | Trop de requêtes            |
| 500  | Erreur interne              |
| 503  | Service indisponible        |

# 21. GESTION DES CONFLITS ET ERREURS MÉTIER

Certains endpoints doivent retourner des erreurs métier spécifiques.

Exemples :

**Rendez-vous indisponible**

Code : 409.

{
"success": false,
"message": "Ce créneau n'est plus disponible.",
"code": "APPOINTMENT_SLOT_UNAVAILABLE"
}

**Facture déjà payée**

Code : 409.

{
"success": false,
"message": "Cette facture est déjà réglée.",
"code": "INVOICE_ALREADY_PAID"
}

**Devis déjà accepté**

Code : 409.

{
"success": false,
"message": "Ce devis ne peut plus être modifié.",
"code": "QUOTE_ALREADY_ACCEPTED"
}

**Organisation suspendue**

Code : 403.

{
"success": false,
"message": "Cette organisation est suspendue.",
"code": "ORGANIZATION_SUSPENDED"
}

# 22. SÉCURITÉ DES REQUÊTES

## 22.1 Rate limiting

Les limites doivent être configurées par catégorie.

Exemples de politiques initiales :

| Catégorie        | Limite indicative   |
| ---------------- | ------------------- |
| Connexion        | 5 tentatives/minute |
| Inscription      | 5 requêtes/minute   |
| Réinitialisation | 3 requêtes/minute   |
| API authentifiée | 120 requêtes/minute |
| Upload           | 20 requêtes/minute  |

Ces limites sont configurables selon la charge réelle et les risques.

## 22.2 Protection contre les injections

- Utiliser Eloquent ou le Query Builder avec paramètres liés.
- Ne jamais concaténer directement des données utilisateur dans SQL.
- Valider les paramètres de tri.
- Contrôler les champs autorisés en entrée.

## 22.3 Protection contre l'assignation massive

Ne jamais utiliser directement :

`Model::create($request->all())`

Utiliser des données validées et des champs explicitement autorisés.

## 22.4 Protection CSRF

Les requêtes utilisant l'authentification par cookie doivent respecter les protections CSRF de Laravel.

## 22.5 Protection des données sensibles

Les informations suivantes ne doivent jamais être retournées inutilement :

- Mots de passe.
- Tokens.
- Secrets.
- Informations internes de sécurité.
- Données d'autres organisations.
- Informations confidentielles non autorisées.

# 23. INTÉGRITÉ DES OPÉRATIONS MÉTIER

Les opérations financières et les changements d'état sensibles doivent être transactionnels.

Exemples :

- Création d'une facture.
- Enregistrement d'un paiement.
- Remboursement.
- Conversion d'un devis.
- Création d'un rendez-vous.

Les opérations pouvant être répétées sans risque doivent supporter une clé d'idempotence lorsque nécessaire.

Header :

`Idempotency-Key: UUID`

Cette protection est particulièrement importante pour les paiements et les traitements externes.

# 24. SYNCHRONISATION PWA

La PWA peut fonctionner temporairement sans connexion.

Cependant, les opérations hors ligne ne doivent pas contourner les règles métier.

Principes :

1. Les données locales sont limitées aux informations nécessaires.
2. Les actions hors ligne sont enregistrées dans une file d'attente.
3. Chaque opération synchronisée est vérifiée par le serveur.
4. Les permissions sont revérifiées lors de la synchronisation.
5. Les conflits sont retournés explicitement.
6. Les opérations financières sensibles nécessitent une validation serveur en ligne.

## 24.1 Vérification de l'état de l'API

**GET** `/api/v1/system/health`

Retourne uniquement les informations publiques nécessaires au diagnostic de disponibilité.

## 24.2 Synchronisation

**POST** `/api/v1/sync/push`

Permet de transmettre les opérations locales autorisées.

**GET** `/api/v1/sync/pull`

Paramètres :

- cursor
- limit

Permet de récupérer les modifications accessibles depuis la dernière synchronisation.

Les mécanismes de synchronisation doivent utiliser des curseurs sécurisés, une stratégie de résolution des conflits et une vérification systématique du tenant.

# 25. STRUCTURE LARAVEL RECOMMANDÉE

Organisation indicative du backend :

app/
Http/
Controllers/
Api/
V1/
Auth/
Organization/
User/
Client/
Service/
Appointment/
Quote/
Invoice/
Payment/
Dashboard/
Notification/
Setting/
File/
Audit/

    Requests/
      Api/
        V1/

    Resources/
      Api/
        V1/

Models/

Policies/

Services/

Actions/

Jobs/

Events/

Listeners/

Exceptions/

routes/
api.php

## 25.1 Controllers

Les Controllers doivent :

- Recevoir les requêtes.
- Appeler les Form Requests.
- Vérifier les autorisations via les Policies.
- Déléguer la logique métier aux services ou actions.
- Retourner des API Resources.

Ils ne doivent pas contenir toute la logique métier.

## 25.2 Form Requests

Chaque endpoint de création ou modification doit utiliser une classe de validation adaptée.

Exemples :

- StoreClientRequest.
- UpdateClientRequest.
- StoreAppointmentRequest.
- UpdateAppointmentRequest.
- StoreInvoiceRequest.
- StorePaymentRequest.

## 25.3 API Resources

Les données retournées doivent être transformées à travers des API Resources.

Exemples :

- ClientResource.
- AppointmentResource.
- InvoiceResource.
- PaymentResource.

Cela permet de contrôler précisément les champs exposés.

## 25.4 Policies

Chaque ressource protégée doit disposer de règles d'autorisation.

Exemples :

- ClientPolicy.
- AppointmentPolicy.
- InvoicePolicy.
- PaymentPolicy.
- OrganizationPolicy.

# 26. CONVENTIONS DE NOMMAGE

Les routes utilisent :

- Des noms anglais.
- Le pluriel pour les ressources.
- Le kebab-case pour les actions composées.
- Des actions métier explicites.

Exemples :

`POST /api/v1/appointments/{appointment}/cancel`

`POST /api/v1/quotes/{quote}/convert-to-invoice`

`GET /api/v1/dashboard/financial-statistics`

Les noms des champs JSON utilisent le snake_case.

# 27. DOCUMENTATION AUTOMATIQUE

La documentation technique doit être générée avec OpenAPI 3.1.

Elle doit contenir :

- Les endpoints.
- Les schémas JSON.
- Les paramètres.
- Les validations.
- Les réponses.
- Les codes HTTP.
- Les mécanismes d'authentification.
- Les permissions.
- Les exemples de requêtes.

La documentation doit être versionnée avec le code source.

Un endpoint documenté doit correspondre à un endpoint réellement implémenté.

# 28. TESTS API OBLIGATOIRES

Chaque endpoint doit être couvert par des tests automatisés.

Catégories :

## 28.1 Tests fonctionnels

- Création.
- Consultation.
- Modification.
- Suppression.
- Filtrage.
- Pagination.

## 28.2 Tests de validation

- Champs obligatoires absents.
- Types incorrects.
- Formats invalides.
- Valeurs hors limites.
- Identifiants inexistants.

## 28.3 Tests de sécurité

- Requête sans authentification.
- Permission insuffisante.
- Accès à une autre organisation.
- Tentative de modification du tenant.
- Accès à une ressource appartenant à un autre tenant.
- Accès à un fichier non autorisé.

## 28.4 Tests métier

- Rendez-vous en conflit.
- Facture déjà payée.
- Paiement supérieur au solde.
- Conversion d'un devis invalide.
- Remboursement incorrect.

## 28.5 Tests de concurrence

Les opérations critiques doivent être testées lorsque plusieurs utilisateurs effectuent simultanément des modifications.

# 29. TABLEAU RÉCAPITULATIF DES ENDPOINTS

| Module          | Méthode | Endpoint                                   |
| --------------- | ------- | ------------------------------------------ |
| Auth            | POST    | /auth/register                             |
| Auth            | POST    | /auth/login                                |
| Auth            | GET     | /auth/me                                   |
| Auth            | POST    | /auth/logout                               |
| Auth            | POST    | /auth/forgot-password                      |
| Auth            | POST    | /auth/reset-password                       |
| Organisations   | GET     | /organizations                             |
| Organisations   | POST    | /organizations                             |
| Organisations   | GET     | /organizations/{id}                        |
| Organisations   | PATCH   | /organizations/{id}                        |
| Organisations   | POST    | /organizations/{id}/switch                 |
| Utilisateurs    | GET     | /users                                     |
| Utilisateurs    | GET     | /users/{id}                                |
| Utilisateurs    | POST    | /users/invitations                         |
| Utilisateurs    | PATCH   | /users/{id}/role                           |
| Utilisateurs    | PATCH   | /users/{id}/status                         |
| Utilisateurs    | DELETE  | /users/{id}                                |
| Clients         | GET     | /clients                                   |
| Clients         | POST    | /clients                                   |
| Clients         | GET     | /clients/{id}                              |
| Clients         | PUT     | /clients/{id}                              |
| Clients         | PATCH   | /clients/{id}                              |
| Clients         | DELETE  | /clients/{id}                              |
| Services        | GET     | /services                                  |
| Services        | POST    | /services                                  |
| Services        | GET     | /services/{id}                             |
| Services        | PATCH   | /services/{id}                             |
| Services        | DELETE  | /services/{id}                             |
| Rendez-vous     | GET     | /appointments                              |
| Rendez-vous     | POST    | /appointments                              |
| Rendez-vous     | GET     | /appointments/{id}                         |
| Rendez-vous     | PATCH   | /appointments/{id}                         |
| Rendez-vous     | POST    | /appointments/{id}/confirm                 |
| Rendez-vous     | POST    | /appointments/{id}/cancel                  |
| Rendez-vous     | POST    | /appointments/{id}/complete                |
| Rendez-vous     | GET     | /appointments/{id}/assignments             |
| Rendez-vous     | POST    | /appointments/{id}/assignments             |
| Rendez-vous     | DELETE  | /appointments/{id}/assignments/{member_id} |
| Disponibilités  | GET     | /availability                              |
| Disponibilités  | POST    | /availability                              |
| Disponibilités  | PATCH   | /availability/{id}                         |
| Disponibilités  | DELETE  | /availability/{id}                         |
| Devis           | GET     | /quotes                                    |
| Devis           | POST    | /quotes                                    |
| Devis           | GET     | /quotes/{id}                               |
| Devis           | PATCH   | /quotes/{id}                               |
| Devis           | POST    | /quotes/{id}/send                          |
| Devis           | POST    | /quotes/{id}/accept                        |
| Devis           | POST    | /quotes/{id}/reject                        |
| Devis           | POST    | /quotes/{id}/convert-to-invoice            |
| Factures        | GET     | /invoices                                  |
| Factures        | POST    | /invoices                                  |
| Factures        | GET     | /invoices/{id}                             |
| Factures        | PATCH   | /invoices/{id}                             |
| Factures        | POST    | /invoices/{id}/issue                       |
| Factures        | POST    | /invoices/{id}/send                        |
| Factures        | POST    | /invoices/{id}/cancel                      |
| Factures        | GET     | /invoices/{id}/pdf                         |
| Paiements       | GET     | /payments                                  |
| Paiements       | POST    | /payments                                  |
| Paiements       | GET     | /payments/{id}                             |
| Paiements       | POST    | /payments/{id}/refund                      |
| Dashboard       | GET     | /dashboard/overview                        |
| Dashboard       | GET     | /dashboard/recent-activity                 |
| Dashboard       | GET     | /dashboard/financial-statistics            |
| Dashboard       | GET     | /dashboard/appointment-statistics          |
| Notifications   | GET     | /notifications                             |
| Notifications   | GET     | /notifications/unread-count                |
| Notifications   | PATCH   | /notifications/{id}/read                   |
| Notifications   | POST    | /notifications/read-all                    |
| Notifications   | DELETE  | /notifications/{id}                        |
| Paramètres      | GET     | /settings/organization                     |
| Paramètres      | PATCH   | /settings/organization                     |
| Paramètres      | GET     | /settings/profile                          |
| Paramètres      | PATCH   | /settings/profile                          |
| Fichiers        | POST    | /files                                     |
| Fichiers        | GET     | /files/{id}/download                       |
| Fichiers        | DELETE  | /files/{id}                                |
| Audit           | GET     | /audit-logs                                |
| Audit           | GET     | /audit-logs/{id}                           |
| Synchronisation | GET     | /sync/pull                                 |
| Synchronisation | POST    | /sync/push                                 |

# 30. RÈGLES DE VALIDATION FINALE

Avant toute implémentation, les points suivants doivent être vérifiés :

1. Toutes les ressources existent dans le document 08.
2. Toutes les relations correspondent aux clés étrangères définies.
3. Les champs utilisés par les Form Requests existent dans le schéma.
4. Les permissions correspondent au document 09.
5. Les middlewares sont effectivement enregistrés dans Laravel.
6. Les ressources API ne divulguent aucune information sensible.
7. Les opérations multi-tenant sont correctement isolées.
8. Les opérations financières sont transactionnelles.
9. Les réponses respectent le format JSON standard.
10. Les tests couvrent les cas nominaux et les cas de sécurité.

Tout endpoint dont la ressource ou la permission n'est pas définie dans les documents de référence doit être validé avant son implémentation.

# 31. STATUT DU DOCUMENT

Document : 05 — API_SPECIFICATIONS

Statut : BASE DE SPÉCIFICATION TECHNIQUE.

Ce document constitue le contrat API de référence proposé pour ServiceFlow.

Il doit être confronté aux documents 07, 08 et 09 avant d'être considéré comme définitivement validé.

Aucune route ne doit être implémentée sans vérification de sa cohérence avec le schéma de données et le système de permissions.

---

**FIN DU DOCUMENT 05 — API_SPECIFICATIONS**

## Prochaine étape recommandée

Nous avons maintenant les grandes spécifications de l'API.

Avant de commencer le développement, je recommande de préparer :

**06 — BUSINESS_LOGIC_AND_WORKFLOWS**

Ce document définira précisément le comportement interne de ServiceFlow :

- Les règles métier de chaque module.
- Les cycles de vie des rendez-vous.
- Les cycles de vie des devis et factures.
- Les règles de paiement et de remboursement.
- Les interactions entre les modules.
- Les automatisations.
- Les notifications déclenchées par les événements.
- Les règles de gestion des abonnements SaaS.
- Les cas particuliers et les exceptions.

**C'est une étape essentielle : connaître les routes API ne suffit pas, il faut également définir exactement ce que chaque action doit faire.**
