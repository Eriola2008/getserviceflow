# 22 — API_ARCHITECTURE_AND_ENDPOINTS_SPECIFICATIONS

Ce document définira précisément la communication entre le frontend PWA et le backend Laravel.

Il couvrira notamment :

1. Architecture globale des API.
2. Organisation des routes.
3. Versionnement des API.
4. Authentification API.
5. Gestion des tokens.
6. Endpoints des utilisateurs.
7. Endpoints des entreprises.
8. Endpoints des clients et fournisseurs.
9. Endpoints des produits et stocks.
10. Endpoints des factures et paiements.
11. Endpoints des projets et tâches.
12. Endpoints des notifications.
13. Endpoints des abonnements.
14. Gestion des permissions API.
15. Validation des requêtes.
16. Format des réponses JSON.
17. Gestion des erreurs HTTP.
18. Pagination et filtres.
19. Sécurité et limitation des requêtes.
20. Documentation Swagger / OpenAPI.

**Mon conseil :** après avoir défini les données dans le document 21, nous devons maintenant définir précisément comment chaque fonctionnalité pourra communiquer avec ces données à travers les API Laravel.

C'est une étape essentielle avant de commencer le développement réel de ServiceFlow.

Nous passons maintenant au **document 22 de ServiceFlow**.

Ce document est particulièrement important : le document 21 définit où et comment les données sont stockées dans la base de données, tandis que le document 22 définit comment le frontend PWA et les autres services peuvent accéder à ces données à travers le backend Laravel.

Je vais le structurer comme un véritable cahier des spécifications techniques destiné aux développeurs Laravel et frontend.

# 22 — API_ARCHITECTURE_AND_ENDPOINTS_SPECIFICATIONS

# SERVICEFLOW

# 22 — API ARCHITECTURE AND ENDPOINTS SPECIFICATIONS

**Nom du projet :** ServiceFlow  
**Type de document :** Technical Specifications  
**Numéro :** 22  
**Version :** 1.0  
**Statut :** Document de référence technique  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Architecture :** REST API  
**Format d'échange :** JSON  
**Authentification :** Laravel Sanctum  
**Documentation API :** OpenAPI / Swagger  
**Base de données :** Conforme au document 21 — DATABASE AND DATA MODEL SPECIFICATIONS.

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'architecture complète des API de ServiceFlow.

Il établit les règles de communication entre :

- Le frontend PWA.
- Le backend Laravel.
- La base de données.
- Les services externes.
- Les systèmes de notification.
- Les passerelles de paiement.
- Les services d'intégration.

L'objectif est de disposer d'une architecture API cohérente, sécurisée, évolutive et suffisamment documentée pour permettre le développement indépendant du frontend et du backend.

Toutes les fonctionnalités de ServiceFlow devront communiquer avec le backend à travers des API structurées.

# 2. PRINCIPES FONDAMENTAUX DE L'ARCHITECTURE API

L'architecture API devra respecter les principes suivants :

1. Architecture REST.
2. Communication exclusivement en HTTPS en production.
3. Échanges de données au format JSON.
4. Versionnement des API.
5. Authentification sécurisée.
6. Autorisation basée sur les rôles et permissions.
7. Isolation stricte des entreprises.
8. Validation systématique des requêtes.
9. Gestion centralisée des erreurs.
10. Pagination des résultats volumineux.
11. Limitation des requêtes.
12. Journalisation des opérations sensibles.
13. Documentation OpenAPI.
14. Compatibilité avec les applications PWA.
15. Architecture permettant de futures applications mobiles.

Le backend Laravel sera la seule autorité chargée de valider les opérations et de modifier les données métier.

Le frontend ne devra jamais accéder directement à la base de données.

# 3. ARCHITECTURE GLOBALE DES API

## 3.1 Architecture générale

Le fonctionnement sera organisé comme suit :

Utilisateur
↓
Interface PWA
↓
API Client
↓
HTTPS Request
↓
Laravel API Gateway / Router
↓
Middleware
↓
Authentification
↓
Vérification des permissions
↓
Validation des données
↓
Controllers
↓
Services métier
↓
Repositories / Eloquent ORM
↓
Base de données

Après traitement :

Base de données
↓
Services métier
↓
API Resource / Transformer
↓
JSON Response
↓
Frontend PWA
↓
Interface utilisateur actualisée.

## 3.2 Responsabilités du frontend

Le frontend devra :

- Envoyer les requêtes API.
- Afficher les données retournées.
- Gérer les formulaires.
- Effectuer les validations UX.
- Afficher les erreurs.
- Gérer les états de chargement.
- Gérer la pagination.
- Gérer les notifications reçues.
- Gérer les sessions utilisateur.
- Actualiser les interfaces après les opérations.

Les validations frontend ne remplacent jamais les validations backend.

## 3.3 Responsabilités du backend

Laravel devra :

- Authentifier les utilisateurs.
- Vérifier leurs permissions.
- Identifier leur entreprise.
- Vérifier l'isolation multi-tenant.
- Valider les données.
- Exécuter les règles métier.
- Gérer les transactions.
- Enregistrer les modifications.
- Déclencher les notifications.
- Communiquer avec les services externes.
- Retourner des réponses JSON normalisées.

# 4. ORGANISATION DES ROUTES API

Toutes les API publiques de ServiceFlow utiliseront un préfixe commun.

Préfixe :

/api/v1/

Exemple :

https://api.serviceflow.com/api/v1/users

Les routes seront organisées par domaine fonctionnel.

## 4.1 Organisation des groupes

/api/v1/auth
/api/v1/users
/api/v1/companies
/api/v1/branches
/api/v1/roles
/api/v1/permissions
/api/v1/customers
/api/v1/suppliers
/api/v1/products
/api/v1/categories
/api/v1/stock
/api/v1/warehouses
/api/v1/inventory
/api/v1/quotes
/api/v1/invoices
/api/v1/payments
/api/v1/expenses
/api/v1/purchases
/api/v1/projects
/api/v1/tasks
/api/v1/employees
/api/v1/attendance
/api/v1/notifications
/api/v1/messages
/api/v1/reports
/api/v1/subscriptions
/api/v1/plans
/api/v1/settings
/api/v1/files
/api/v1/audit-logs
/api/v1/integrations

Les routes Super Admin seront séparées :

/api/v1/super-admin/

Cette séparation facilitera la gestion des permissions et de la sécurité.

# 5. VERSIONNEMENT DES API

## 5.1 Version initiale

La première version sera :

v1

Toutes les routes devront être accessibles sous :

/api/v1/

## 5.2 Évolution des versions

En cas de modification majeure incompatible avec les anciennes API, une nouvelle version sera créée.

Exemple :

/api/v1/
/api/v2/

## 5.3 Règles de versionnement

Une modification sera considérée comme majeure lorsqu'elle :

- Supprime un champ existant.
- Modifie la structure d'une réponse.
- Change le comportement d'un endpoint.
- Modifie une règle de validation incompatible.
- Supprime une fonctionnalité utilisée par les clients API.

Les modifications compatibles pourront être intégrées dans la version existante.

## 5.4 Compatibilité

Une ancienne version ne devra pas être supprimée brutalement.

Toute dépréciation devra être annoncée et documentée.

# 6. AUTHENTIFICATION API

L'authentification reposera sur Laravel Sanctum.

Deux mécanismes seront distingués.

## 6.1 Authentification de la PWA

Pour la PWA utilisant le même domaine principal ou un domaine autorisé :

- Authentification par session.
- Cookies sécurisés.
- Protection CSRF.
- Cookies HttpOnly.
- Cookies Secure en production.
- Politique SameSite adaptée à l'architecture.

Cette approche sera privilégiée pour l'application web.

## 6.2 Authentification par tokens

Les tokens Sanctum seront utilisés pour les clients qui nécessitent une authentification par jeton.

Exemples :

- Applications mobiles futures.
- Intégrations autorisées.
- Clients API externes.
- Applications techniques.

Chaque token devra être associé à des capacités spécifiques lorsque cela est nécessaire.

## 6.3 Endpoints d'authentification

| Méthode | Endpoint                  | Fonction                                 |
| ------- | ------------------------- | ---------------------------------------- |
| POST    | /auth/register            | Inscription                              |
| POST    | /auth/login               | Connexion                                |
| POST    | /auth/logout              | Déconnexion                              |
| POST    | /auth/forgot-password     | Demande de réinitialisation              |
| POST    | /auth/reset-password      | Réinitialisation                         |
| POST    | /auth/verify-email        | Vérification email                       |
| POST    | /auth/resend-verification | Renvoi de vérification                   |
| GET     | /auth/me                  | Utilisateur connecté                     |
| POST    | /auth/refresh             | Renouvellement selon le mécanisme retenu |
| GET     | /auth/sessions            | Sessions actives                         |
| DELETE  | /auth/sessions/{id}       | Révocation d'une session                 |

L'endpoint refresh ne devra pas être utilisé comme mécanisme générique si l'authentification repose sur les sessions Sanctum.

## 6.4 Sécurité des tokens

Les règles suivantes seront obligatoires :

- Ne jamais stocker les tokens dans les journaux.
- Ne jamais exposer les tokens dans les réponses non nécessaires.
- Ne jamais placer un token dans une URL.
- Révoquer les tokens lors d'une déconnexion appropriée.
- Permettre la révocation des accès compromis.
- Limiter les capacités de chaque token.
- Utiliser HTTPS.

Pour les tokens persistants, une politique de durée de vie et de révocation devra être définie.

# 7. ENDPOINTS UTILISATEURS

Base :

/api/v1/users

## 7.1 Gestion des utilisateurs

| Méthode | Endpoint                | Description                              |
| ------- | ----------------------- | ---------------------------------------- |
| GET     | /users                  | Liste des utilisateurs                   |
| POST    | /users                  | Créer un utilisateur                     |
| GET     | /users/{id}             | Consulter un utilisateur                 |
| PUT     | /users/{id}             | Modifier un utilisateur                  |
| PATCH   | /users/{id}             | Modification partielle                   |
| DELETE  | /users/{id}             | Désactiver ou supprimer selon les règles |
| GET     | /users/{id}/roles       | Consulter les rôles                      |
| PUT     | /users/{id}/roles       | Attribuer les rôles                      |
| GET     | /users/{id}/permissions | Consulter les permissions                |
| PATCH   | /users/{id}/status      | Modifier le statut                       |

## 7.2 Informations utilisateur

Les données pourront comprendre :

- Identifiant.
- Nom.
- Prénom.
- Adresse email.
- Téléphone.
- Photo de profil.
- Statut.
- Rôles.
- Permissions effectives.
- Entreprise.
- Date de création.

Les informations sensibles ne devront jamais être retournées inutilement.

# 8. ENDPOINTS ENTREPRISES

Base :

/api/v1/companies

| Méthode | Endpoint                 | Description                  |
| ------- | ------------------------ | ---------------------------- |
| GET     | /companies/current       | Entreprise actuelle          |
| GET     | /companies               | Liste autorisée              |
| POST    | /companies               | Création                     |
| GET     | /companies/{id}          | Consultation                 |
| PUT     | /companies/{id}          | Modification                 |
| PATCH   | /companies/{id}/status   | Modification du statut       |
| GET     | /companies/{id}/branches | Agences                      |
| POST    | /companies/{id}/branches | Création d'une agence        |
| GET     | /companies/{id}/settings | Paramètres                   |
| PUT     | /companies/{id}/settings | Modification des paramètres  |
| GET     | /companies/{id}/users    | Utilisateurs de l'entreprise |

Un utilisateur appartenant à une entreprise ne devra pas pouvoir consulter ou modifier les données d'une autre entreprise sans autorisation explicite.

## 8.1 Agences

Base :

/api/v1/branches

Fonctionnalités :

- Liste des agences.
- Création.
- Consultation.
- Modification.
- Désactivation.
- Affectation des employés.
- Gestion des stocks par agence.
- Rapports par agence.

# 9. ENDPOINTS CLIENTS ET FOURNISSEURS

## 9.1 Clients

Base :

/api/v1/customers

| Méthode | Endpoint                     | Description                |
| ------- | ---------------------------- | -------------------------- |
| GET     | /customers                   | Liste des clients          |
| POST    | /customers                   | Créer un client            |
| GET     | /customers/{id}              | Consulter                  |
| PUT     | /customers/{id}              | Modifier                   |
| DELETE  | /customers/{id}              | Supprimer selon les règles |
| GET     | /customers/{id}/invoices     | Factures                   |
| GET     | /customers/{id}/payments     | Paiements                  |
| GET     | /customers/{id}/transactions | Historique                 |
| GET     | /customers/{id}/balance      | Solde                      |
| GET     | /customers/{id}/activities   | Activités                  |

## 9.2 Fournisseurs

Base :

/api/v1/suppliers

| Méthode | Endpoint                     | Description  |
| ------- | ---------------------------- | ------------ |
| GET     | /suppliers                   | Liste        |
| POST    | /suppliers                   | Création     |
| GET     | /suppliers/{id}              | Consultation |
| PUT     | /suppliers/{id}              | Modification |
| DELETE  | /suppliers/{id}              | Suppression  |
| GET     | /suppliers/{id}/purchases    | Achats       |
| GET     | /suppliers/{id}/payments     | Paiements    |
| GET     | /suppliers/{id}/transactions | Historique   |

# 10. ENDPOINTS PRODUITS ET STOCKS

## 10.1 Produits

Base :

/api/v1/products

| Méthode | Endpoint                  | Description               |
| ------- | ------------------------- | ------------------------- |
| GET     | /products                 | Liste                     |
| POST    | /products                 | Création                  |
| GET     | /products/{id}            | Consultation              |
| PUT     | /products/{id}            | Modification              |
| DELETE  | /products/{id}            | Suppression logique       |
| GET     | /products/{id}/stock      | Quantités disponibles     |
| GET     | /products/{id}/movements  | Historique des mouvements |
| GET     | /products/{id}/categories | Catégories                |

## 10.2 Catégories

Base :

/api/v1/categories

Fonctionnalités :

- Liste des catégories.
- Création.
- Modification.
- Suppression.
- Gestion des sous-catégories.

## 10.3 Gestion des stocks

Base :

/api/v1/stock

| Méthode | Endpoint            | Description       |
| ------- | ------------------- | ----------------- |
| GET     | /stock              | État global       |
| GET     | /stock/products     | Stock par produit |
| GET     | /stock/movements    | Mouvements        |
| POST    | /stock/adjustments  | Ajustement        |
| POST    | /stock/transfers    | Transfert         |
| GET     | /stock/low-stock    | Stocks faibles    |
| GET     | /stock/out-of-stock | Ruptures          |
| GET     | /stock/valuation    | Valorisation      |

## 10.4 Entrepôts

Base :

/api/v1/warehouses

Fonctionnalités :

- Création d'entrepôts.
- Modification.
- Désactivation.
- Consultation des stocks.
- Gestion des transferts.

## 10.5 Inventaires

Base :

/api/v1/inventory

| Méthode | Endpoint                 | Description           |
| ------- | ------------------------ | --------------------- |
| GET     | /inventory               | Liste des inventaires |
| POST    | /inventory               | Créer un inventaire   |
| GET     | /inventory/{id}          | Consulter             |
| PUT     | /inventory/{id}          | Modifier              |
| POST    | /inventory/{id}/items    | Ajouter des articles  |
| POST    | /inventory/{id}/validate | Valider               |
| POST    | /inventory/{id}/cancel   | Annuler               |

Les opérations de stock devront être transactionnelles.

Les mouvements validés devront conserver une traçabilité permettant de reconstituer l'historique.

# 11. ENDPOINTS FACTURES ET PAIEMENTS

## 11.1 Devis

Base :

/api/v1/quotes

| Méthode | Endpoint             | Description           |
| ------- | -------------------- | --------------------- |
| GET     | /quotes              | Liste                 |
| POST    | /quotes              | Création              |
| GET     | /quotes/{id}         | Consultation          |
| PUT     | /quotes/{id}         | Modification          |
| POST    | /quotes/{id}/send    | Envoi                 |
| POST    | /quotes/{id}/accept  | Acceptation           |
| POST    | /quotes/{id}/reject  | Refus                 |
| POST    | /quotes/{id}/convert | Conversion en facture |
| GET     | /quotes/{id}/pdf     | Génération PDF        |

## 11.2 Factures

Base :

/api/v1/invoices

| Méthode | Endpoint                | Description            |
| ------- | ----------------------- | ---------------------- |
| GET     | /invoices               | Liste                  |
| POST    | /invoices               | Création               |
| GET     | /invoices/{id}          | Consultation           |
| PUT     | /invoices/{id}          | Modification autorisée |
| POST    | /invoices/{id}/send     | Envoi                  |
| POST    | /invoices/{id}/validate | Validation             |
| POST    | /invoices/{id}/cancel   | Annulation             |
| GET     | /invoices/{id}/pdf      | Génération PDF         |
| GET     | /invoices/{id}/payments | Paiements              |
| GET     | /invoices/{id}/history  | Historique             |

Une facture finalisée ne devra pas être modifiée librement.

Les corrections devront respecter les règles de facturation applicables, notamment les mécanismes d'avoir lorsque nécessaire.

## 11.3 Paiements

Base :

/api/v1/payments

| Méthode | Endpoint               | Description             |
| ------- | ---------------------- | ----------------------- |
| GET     | /payments              | Liste                   |
| POST    | /payments              | Enregistrer un paiement |
| GET     | /payments/{id}         | Consultation            |
| POST    | /payments/{id}/refund  | Remboursement autorisé  |
| GET     | /payments/{id}/receipt | Reçu                    |
| GET     | /payments/methods      | Moyens disponibles      |

Les moyens de paiement pourront inclure :

- Espèces.
- Virement bancaire.
- Carte bancaire.
- Mobile Money.
- Paiement en ligne.
- Autres moyens configurés.

Les confirmations provenant des passerelles externes devront être vérifiées côté serveur.

## 11.4 Dépenses

Base :

/api/v1/expenses

Fonctionnalités :

- Création.
- Modification.
- Suppression autorisée.
- Catégorisation.
- Validation.
- Ajout de justificatifs.
- Historique.
- Rapports.

## 11.5 Achats

Base :

/api/v1/purchases

Fonctionnalités :

- Création des commandes fournisseurs.
- Validation des commandes.
- Réception des marchandises.
- Gestion des articles.
- Enregistrement des paiements.
- Historique des achats.

# 12. ENDPOINTS PROJETS ET TÂCHES

## 12.1 Projets

Base :

/api/v1/projects

| Méthode | Endpoint                        | Description           |
| ------- | ------------------------------- | --------------------- |
| GET     | /projects                       | Liste                 |
| POST    | /projects                       | Création              |
| GET     | /projects/{id}                  | Consultation          |
| PUT     | /projects/{id}                  | Modification          |
| DELETE  | /projects/{id}                  | Suppression autorisée |
| GET     | /projects/{id}/tasks            | Tâches                |
| GET     | /projects/{id}/members          | Membres               |
| POST    | /projects/{id}/members          | Ajouter un membre     |
| DELETE  | /projects/{id}/members/{userId} | Retirer un membre     |
| GET     | /projects/{id}/activities       | Activités             |

## 12.2 Tâches

Base :

/api/v1/tasks

Fonctionnalités :

- Création.
- Modification.
- Attribution.
- Changement de statut.
- Définition des priorités.
- Définition des échéances.
- Commentaires.
- Pièces jointes.
- Historique.
- Notifications.

Les utilisateurs ne pourront consulter que les projets et tâches auxquels leurs permissions leur donnent accès.

# 13. ENDPOINTS EMPLOYÉS ET RESSOURCES HUMAINES

Base :

/api/v1/employees

Fonctionnalités :

- Liste des employés.
- Création.
- Modification.
- Consultation.
- Désactivation.
- Affectation à une agence.
- Gestion des informations professionnelles.

## 13.1 Présences

Base :

/api/v1/attendance

Endpoints :

- GET /attendance
- POST /attendance/check-in
- POST /attendance/check-out
- GET /attendance/{id}
- GET /attendance/reports

Les opérations de présence devront enregistrer leur date, leur auteur et les informations nécessaires à leur traçabilité.

# 14. ENDPOINTS NOTIFICATIONS ET COMMUNICATION

## 14.1 Notifications

Base :

/api/v1/notifications

| Méthode | Endpoint                   | Description              |
| ------- | -------------------------- | ------------------------ |
| GET     | /notifications             | Liste                    |
| GET     | /notifications/unread      | Non lues                 |
| GET     | /notifications/{id}        | Consultation             |
| PATCH   | /notifications/{id}/read   | Marquer comme lue        |
| POST    | /notifications/read-all    | Tout marquer comme lu    |
| DELETE  | /notifications/{id}        | Supprimer                |
| GET     | /notifications/preferences | Préférences              |
| PUT     | /notifications/preferences | Modifier les préférences |

## 14.2 Messages

Base :

/api/v1/messages

Fonctionnalités :

- Liste des conversations.
- Consultation.
- Envoi de messages.
- Historique.
- Pièces jointes.
- Marquage comme lu.

## 14.3 Notifications externes

Les notifications email, SMS, WhatsApp et push devront être déclenchées par les services métier.

Le frontend ne devra pas envoyer directement des messages via les identifiants confidentiels des fournisseurs externes.

Les traitements asynchrones seront gérés par les files d'attente Laravel.

# 15. ENDPOINTS ABONNEMENTS ET FACTURATION SAAS

Ces endpoints concernent les abonnements des entreprises clientes de ServiceFlow.

Ils sont distincts des factures commerciales émises par les entreprises utilisatrices.

## 15.1 Abonnements

Base :

/api/v1/subscriptions

| Méthode | Endpoint                   | Description           |
| ------- | -------------------------- | --------------------- |
| GET     | /subscriptions/current     | Abonnement actuel     |
| GET     | /subscriptions/history     | Historique            |
| POST    | /subscriptions             | Souscription          |
| POST    | /subscriptions/change-plan | Changement de formule |
| POST    | /subscriptions/cancel      | Annulation            |
| POST    | /subscriptions/reactivate  | Réactivation          |
| GET     | /subscriptions/invoices    | Factures SaaS         |

## 15.2 Formules commerciales

Base :

/api/v1/plans

Endpoints :

- GET /plans
- GET /plans/{id}
- GET /plans/{id}/features

Les utilisateurs pourront consulter les offres disponibles, mais ne pourront pas modifier les tarifs ou les fonctionnalités commerciales définis par l'administration centrale.

## 15.3 Paiements SaaS

Les paiements d'abonnement devront être traités par des endpoints et services spécifiques.

Ils ne devront pas être confondus avec les paiements commerciaux des entreprises clientes.

# 16. ENDPOINTS SUPER ADMIN

Base :

/api/v1/super-admin

Ces endpoints seront exclusivement réservés aux utilisateurs disposant des permissions Super Admin appropriées.

## 16.1 Entreprises

- GET /super-admin/companies
- GET /super-admin/companies/{id}
- PATCH /super-admin/companies/{id}/status
- GET /super-admin/companies/{id}/subscriptions

## 16.2 Utilisateurs

- GET /super-admin/users
- GET /super-admin/users/{id}
- PATCH /super-admin/users/{id}/status

## 16.3 Abonnements

- GET /super-admin/subscriptions
- GET /super-admin/subscriptions/{id}
- PATCH /super-admin/subscriptions/{id}

## 16.4 Plans

- GET /super-admin/plans
- POST /super-admin/plans
- PUT /super-admin/plans/{id}
- DELETE /super-admin/plans/{id}

## 16.5 Statistiques

- GET /super-admin/dashboard
- GET /super-admin/analytics
- GET /super-admin/revenue
- GET /super-admin/system-health

Les accès aux données des entreprises devront être strictement contrôlés et journalisés.

# 17. ENDPOINTS PARAMÈTRES ET FICHIERS

## 17.1 Paramètres

Base :

/api/v1/settings

Fonctionnalités :

- Paramètres généraux.
- Paramètres de facturation.
- Paramètres de notification.
- Paramètres régionaux.
- Devise.
- Langue.
- Fuseau horaire.
- Préférences de l'entreprise.

## 17.2 Fichiers

Base :

/api/v1/files

Endpoints :

- POST /files
- GET /files/{id}
- DELETE /files/{id}
- GET /files/{id}/download

Les fichiers devront être soumis à :

- Vérification du type MIME.
- Vérification de la taille.
- Contrôle des permissions.
- Contrôle de l'appartenance à l'entreprise.
- Protection contre les fichiers malveillants.
- Stockage sécurisé.

Les fichiers privés ne devront pas être accessibles par simple connaissance de leur URL.

# 18. FORMAT STANDARD DES RÉPONSES JSON

Toutes les API devront retourner des structures JSON cohérentes.

## 18.1 Réponse réussie

Exemple :

{
"success": true,
"message": "Opération effectuée avec succès.",
"data": {
"id": 125,
"name": "Entreprise Exemple",
"status": "active"
},
"meta": null
}

## 18.2 Réponse avec collection

{
"success": true,
"message": "Données récupérées avec succès.",
"data": [
{
"id": 1,
"name": "Client A"
},
{
"id": 2,
"name": "Client B"
}
],
"meta": {
"current_page": 1,
"per_page": 20,
"total": 2,
"last_page": 1
}
}

## 18.3 Réponse sans données

{
"success": true,
"message": "Opération effectuée avec succès.",
"data": null,
"meta": null
}

Les réponses de téléchargement de fichiers et les réponses HTTP 204 pourront utiliser des formats adaptés.

# 19. GESTION DES ERREURS HTTP

Les codes HTTP suivants devront être utilisés correctement.

| Code | Signification          | Utilisation             |
| ---- | ---------------------- | ----------------------- |
| 200  | OK                     | Opération réussie       |
| 201  | Created                | Ressource créée         |
| 202  | Accepted               | Traitement accepté      |
| 204  | No Content             | Opération sans contenu  |
| 400  | Bad Request            | Requête incorrecte      |
| 401  | Unauthorized           | Non authentifié         |
| 403  | Forbidden              | Permission insuffisante |
| 404  | Not Found              | Ressource introuvable   |
| 409  | Conflict               | Conflit métier          |
| 413  | Payload Too Large      | Fichier trop volumineux |
| 415  | Unsupported Media Type | Format non supporté     |
| 422  | Unprocessable Entity   | Erreur de validation    |
| 429  | Too Many Requests      | Limite dépassée         |
| 500  | Internal Server Error  | Erreur serveur          |
| 503  | Service Unavailable    | Service indisponible    |

## 19.1 Format des erreurs

Exemple :

{
"success": false,
"message": "Les données envoyées sont invalides.",
"errors": {
"email": [
"Cette adresse email est déjà utilisée."
]
},
"error_code": "VALIDATION_ERROR"
}

Les messages retournés ne devront jamais exposer :

- Les traces d'exécution.
- Les requêtes SQL.
- Les chemins internes du serveur.
- Les mots de passe.
- Les tokens.
- Les informations confidentielles.

# 20. VALIDATION DES REQUÊTES

Toutes les données reçues devront être validées côté backend.

Laravel utilisera notamment :

- Form Request Validation.
- Validation des types.
- Validation des formats.
- Validation des longueurs.
- Validation des valeurs autorisées.
- Validation des relations.
- Validation des permissions.
- Validation des contraintes métier.

Exemple de règles pour la création d'un client :

- name : obligatoire.
- email : facultatif selon la configuration, mais valide lorsqu'il est fourni.
- phone : format accepté.
- address : longueur maximale définie.
- status : valeur autorisée.

Les règles devront être centralisées dans des classes de validation dédiées.

# 21. PAGINATION, RECHERCHE ET FILTRES

Les endpoints retournant des collections devront prendre en charge la pagination.

## 21.1 Pagination

Exemple :

GET /api/v1/customers?page=1&per_page=20

Paramètres :

- page : numéro de page.
- per_page : nombre de résultats.

Une limite maximale devra être imposée.

Valeur recommandée :

20 résultats par défaut.

Maximum :

100 résultats par requête, sauf exception documentée.

## 21.2 Recherche

Exemple :

GET /api/v1/customers?search=Jean

## 21.3 Filtres

Exemple :

GET /api/v1/invoices?status=paid&customer_id=15

## 21.4 Tri

Exemple :

GET /api/v1/products?sort_by=name&sort_direction=asc

Les champs autorisés pour les filtres et le tri devront être explicitement définis afin d'éviter les requêtes arbitraires.

# 22. GESTION DES PERMISSIONS API

ServiceFlow utilisera un système RBAC : Role-Based Access Control.

Chaque endpoint protégé devra vérifier les permissions nécessaires.

Exemples :

customers.view
customers.create
customers.update
customers.delete

invoices.view
invoices.create
invoices.update
invoices.validate
invoices.cancel

products.view
products.create
products.update
products.delete

stock.view
stock.adjust
stock.transfer

projects.view
projects.create
projects.update
projects.delete

users.view
users.create
users.update
users.delete

subscriptions.view
subscriptions.manage

## 22.1 Middleware

Les permissions pourront être vérifiées à travers des middlewares Laravel.

Exemple conceptuel :

auth:sanctum
permission:invoices.create

## 22.2 Contrôle au niveau des ressources

Le fait de disposer d'une permission générale ne suffira pas toujours.

Le backend devra également vérifier :

- L'appartenance à l'entreprise.
- L'appartenance à l'agence lorsque nécessaire.
- Les relations avec la ressource.
- Les restrictions propres à l'utilisateur.
- Les règles métier.

Les Policies Laravel seront utilisées pour les autorisations liées aux ressources.

# 23. ISOLATION MULTI-TENANT

L'isolation des entreprises est une exigence fondamentale de ServiceFlow.

Chaque entreprise devra accéder exclusivement à ses propres données.

## 23.1 Identification de l'entreprise

L'entreprise active devra être déterminée à partir du contexte d'authentification et des relations autorisées.

Le backend ne devra jamais faire confiance à un company_id librement fourni par le frontend.

## 23.2 Filtrage automatique

Toutes les requêtes métier devront être limitées au tenant autorisé.

Exemple conceptuel :

Customer::where('company_id', $currentCompanyId)->get();

## 23.3 Protection

Les règles suivantes seront obligatoires :

- Vérification du tenant.
- Filtrage des ressources.
- Vérification des relations.
- Protection des opérations de lecture.
- Protection des opérations de modification.
- Protection des fichiers.
- Protection des exports.
- Tests d'isolation multi-tenant.

Une entreprise ne devra jamais pouvoir accéder aux factures, clients, produits ou utilisateurs d'une autre entreprise.

# 24. SÉCURITÉ DES API

Les API devront intégrer les protections suivantes.

## 24.1 HTTPS

Toutes les communications en production devront utiliser HTTPS.

## 24.2 CORS

Les origines autorisées seront explicitement définies.

Aucun accès CORS général ne devra être activé sans justification.

## 24.3 CSRF

Les endpoints utilisant une authentification par cookie devront bénéficier de la protection CSRF appropriée.

## 24.4 Rate Limiting

Des limites seront définies selon la sensibilité des endpoints.

Exemples :

- Connexion.
- Inscription.
- Réinitialisation du mot de passe.
- Recherche.
- Export.
- Envoi de notifications.
- Création de paiements.

Les limites devront tenir compte de l'utilisateur, de l'adresse IP et du contexte applicable.

## 24.5 Protection contre les attaques

Le backend devra intégrer des protections contre :

- Injection SQL.
- XSS.
- CSRF.
- IDOR.
- Brute force.
- Mass Assignment.
- Accès non autorisés.
- Manipulation des identifiants.
- Abus des endpoints.

## 24.6 Journalisation

Les opérations sensibles devront être enregistrées.

Les journaux ne devront pas contenir de secrets ou de données personnelles inutiles.

# 25. TRANSACTIONS ET COHÉRENCE DES DONNÉES

Les opérations impliquant plusieurs modifications liées devront utiliser des transactions de base de données.

Exemples :

- Création d'une facture et de ses lignes.
- Enregistrement d'un paiement et actualisation du solde.
- Validation d'une réception de marchandises.
- Transfert de stock.
- Conversion d'un devis en facture.

Une opération échouée ne devra pas laisser la base de données dans un état incohérent.

Les traitements critiques devront également prévoir des mécanismes de concurrence et de prévention des doubles opérations.

# 26. IDEMPOTENCE DES OPÉRATIONS SENSIBLES

Certaines requêtes pourront être envoyées plusieurs fois à cause d'une connexion instable ou d'une répétition côté frontend.

Pour éviter les doublons, les opérations critiques devront prendre en charge une clé d'idempotence.

Exemple :

Idempotency-Key: unique-operation-identifier

Cette fonctionnalité sera particulièrement importante pour :

- Les paiements.
- La création des factures.
- Les transferts de stock.
- Les opérations de souscription.
- Les webhooks.

Une même opération répétée avec la même clé ne devra pas provoquer plusieurs traitements métier.

# 27. API ET PWA : FONCTIONNEMENT HORS LIGNE

ServiceFlow étant une Progressive Web Application, certaines fonctionnalités devront prendre en charge une connectivité limitée.

## 27.1 Fonctionnement en ligne

Les données seront récupérées directement depuis les API Laravel.

## 27.2 Fonctionnement hors ligne

Le frontend pourra conserver certaines données non sensibles dans un stockage local approprié.

Exemples :

- Préférences d'interface.
- Données de consultation autorisées.
- Brouillons.
- Éléments nécessaires à une reprise de saisie.

## 27.3 Synchronisation

Lors du retour de la connexion :

1. Le frontend détecte le réseau.
2. Il identifie les opérations locales en attente.
3. Il vérifie la validité de la session.
4. Il transmet les opérations autorisées.
5. Le backend valide chaque opération.
6. Le frontend reçoit le résultat.
7. Les données locales sont synchronisées.

Les opérations sensibles telles que les paiements et la validation définitive des factures ne devront pas être considérées comme validées tant que le serveur ne les a pas confirmées.

## 27.4 Conflits de synchronisation

En cas de modification concurrente :

- Le backend vérifie la version des données.
- Le conflit est identifié.
- La modification est refusée si nécessaire.
- Le frontend reçoit une erreur structurée.
- L'utilisateur peut résoudre le conflit.

# 28. API TEMPS RÉEL

Certaines fonctionnalités nécessiteront une actualisation en temps réel.

Exemples :

- Notifications.
- Messages.
- Mise à jour des tâches.
- Changements de statut.
- Événements importants.

Laravel Broadcasting et un service compatible WebSockets pourront être utilisés.

Les événements devront respecter les permissions et l'isolation multi-tenant.

Exemples d'événements :

notification.created
message.received
task.updated
invoice.paid
project.updated

Les événements temps réel ne remplaceront jamais la vérification des données par les API.

# 29. WEBHOOKS ET INTÉGRATIONS EXTERNES

ServiceFlow devra pouvoir communiquer avec des services externes.

Les webhooks entrants et sortants devront être gérés séparément des endpoints métier classiques.

## 29.1 Webhooks entrants

Exemples :

- Confirmation de paiement.
- Notification d'une passerelle.
- Événement d'un service externe.

## 29.2 Webhooks sortants

Exemples :

- Facture créée.
- Paiement confirmé.
- Client créé.
- Projet terminé.

## 29.3 Sécurité

Les webhooks devront intégrer :

- Vérification de signature.
- Protection contre les répétitions malveillantes.
- Validation des données.
- Journalisation.
- Traitement asynchrone lorsque nécessaire.
- Gestion des tentatives.
- Déduplication des événements.

# 30. GESTION DES EXPORTS ET RAPPORTS

Les rapports volumineux ne devront pas bloquer les requêtes API classiques.

Base :

/api/v1/reports

Endpoints :

- GET /reports/dashboard
- GET /reports/sales
- GET /reports/purchases
- GET /reports/expenses
- GET /reports/stock
- GET /reports/financial

Les exports pourront être exécutés en arrière-plan.

Exemple :

POST /api/v1/reports/exports

Réponse :

{
"success": true,
"message": "Export accepté.",
"data": {
"export_id": "EXP-2026-001",
"status": "processing"
}
}

Consultation :

GET /api/v1/reports/exports/{id}

Téléchargement :

GET /api/v1/reports/exports/{id}/download

L'accès aux exports devra respecter les mêmes règles de permissions et d'isolation que les données originales.

# 31. DOCUMENTATION SWAGGER / OPENAPI

Toutes les API devront être documentées.

La documentation sera basée sur le standard OpenAPI.

## 31.1 Informations obligatoires

Chaque endpoint devra préciser :

- Nom.
- Description.
- Méthode HTTP.
- URL.
- Authentification.
- Permissions nécessaires.
- Paramètres.
- Corps de requête.
- Champs obligatoires.
- Champs facultatifs.
- Réponse réussie.
- Erreurs possibles.
- Exemples JSON.

## 31.2 Organisation

La documentation sera divisée par domaines :

1. Authentication.
2. Users.
3. Companies.
4. Customers.
5. Suppliers.
6. Products.
7. Inventory.
8. Invoices.
9. Payments.
10. Expenses.
11. Projects.
12. Tasks.
13. Employees.
14. Notifications.
15. Subscriptions.
16. Super Admin.
17. Integrations.

## 31.3 Accès à Swagger

La documentation interactive pourra être accessible sur une adresse dédiée.

Exemple :

api.serviceflow.com/docs

En production, son accès pourra être restreint selon les besoins de sécurité.

# 32. ARCHITECTURE INTERNE LARAVEL

Le code des API devra être organisé de manière modulaire.

Structure recommandée :

app/
│
├── Http/
│ ├── Controllers/
│ │ └── Api/
│ │ └── V1/
│ │ ├── Auth/
│ │ ├── Users/
│ │ ├── Companies/
│ │ ├── Customers/
│ │ ├── Suppliers/
│ │ ├── Products/
│ │ ├── Stock/
│ │ ├── Invoices/
│ │ ├── Payments/
│ │ ├── Projects/
│ │ ├── Tasks/
│ │ └── SuperAdmin/
│ │
│ ├── Requests/
│ │ └── Api/
│ │
│ ├── Resources/
│ │ └── Api/
│ │
│ └── Middleware/
│
├── Models/
│
├── Services/
│
├── Actions/
│
├── Policies/
│
├── Events/
│
├── Listeners/
│
├── Jobs/
│
├── Notifications/
│
└── Exceptions/

## 32.1 Controllers

Les Controllers devront rester légers.

Ils seront responsables de :

- Recevoir les requêtes.
- Déclencher les validations.
- Appeler les services métier.
- Retourner les réponses.

## 32.2 Services

Les Services contiendront les règles métier.

Exemples :

InvoiceService
PaymentService
StockService
CustomerService
SubscriptionService

## 32.3 Form Requests

Les Form Requests centraliseront les validations.

Exemples :

StoreCustomerRequest
UpdateCustomerRequest
StoreInvoiceRequest
CreatePaymentRequest

## 32.4 API Resources

Les API Resources définiront précisément les structures JSON retournées.

Exemples :

CustomerResource
InvoiceResource
PaymentResource

## 32.5 Policies

Les Policies géreront les autorisations sur les ressources.

# 33. PERFORMANCE ET OPTIMISATION

Les API devront être optimisées pour supporter une utilisation simultanée par plusieurs entreprises.

Les optimisations comprendront :

- Indexation SQL.
- Eager Loading.
- Réduction des requêtes N+1.
- Pagination.
- Cache.
- Jobs asynchrones.
- Compression HTTP.
- Optimisation des ressources JSON.
- Limitation des réponses volumineuses.

Les données mises en cache devront être isolées par entreprise et respecter les règles d'autorisation.

Les données sensibles ne devront pas être mises en cache dans des espaces partagés non sécurisés.

# 34. TESTS DES API

Chaque domaine fonctionnel devra disposer de tests automatisés.

## 34.1 Tests unitaires

Ils vérifieront les règles métier.

## 34.2 Tests fonctionnels

Ils vérifieront le fonctionnement des endpoints.

## 34.3 Tests d'authentification

Ils vérifieront :

- Connexion.
- Déconnexion.
- Sessions.
- Tokens.
- Révocation.
- Expiration.

## 34.4 Tests de permissions

Ils vérifieront que chaque rôle dispose uniquement des autorisations prévues.

## 34.5 Tests multi-tenant

Ils vérifieront qu'une entreprise ne peut pas accéder aux données d'une autre.

## 34.6 Tests de validation

Ils vérifieront le comportement des API lorsque les données sont invalides.

## 34.7 Tests de performance

Ils mesureront :

- Temps de réponse.
- Nombre de requêtes simultanées.
- Charge serveur.
- Utilisation de la mémoire.
- Temps d'exécution des opérations complexes.

# 35. ENVIRONNEMENTS API

ServiceFlow disposera de plusieurs environnements.

## Développement

Utilisé par les développeurs.

## Staging

Utilisé pour les tests avant production.

## Production

Utilisé par les entreprises clientes.

Chaque environnement devra disposer de ses propres :

- Variables d'environnement.
- Identifiants de services.
- Bases de données.
- Clés API.
- Configurations.
- Journaux.

Aucun secret de production ne devra être intégré au code source.

# 36. CONVENTIONS DE NOMMAGE

Les règles suivantes seront appliquées :

- Routes en minuscules.
- Ressources au pluriel.
- Noms de paramètres cohérents.
- Identifiants homogènes.
- Réponses JSON standardisées.
- Dates au format ISO 8601.
- Dates stockées en UTC.
- Fuseau horaire appliqué lors de l'affichage.

Exemples :

/api/v1/customers
/api/v1/invoices
/api/v1/projects

Les méthodes HTTP devront respecter leur sémantique :

GET : consultation.

POST : création ou déclenchement d'une opération.

PUT : remplacement complet.

PATCH : modification partielle.

DELETE : suppression ou désactivation selon le contrat documenté.

# 37. EXIGENCES DE QUALITÉ ET DE MAINTENABILITÉ

Le développement des API devra respecter les exigences suivantes :

1. Code modulaire.
2. Responsabilités clairement séparées.
3. Absence de duplication inutile.
4. Validation centralisée.
5. Gestion centralisée des erreurs.
6. Documentation systématique.
7. Tests automatisés.
8. Respect des conventions Laravel.
9. Contrôle des dépendances.
10. Compatibilité avec les évolutions futures.

Aucun endpoint ne devra être considéré comme terminé sans documentation et tests appropriés.

# 38. CRITÈRES D'ACCEPTATION

Le document sera considéré comme correctement implémenté lorsque :

- Toutes les API principales seront disponibles.
- Les routes seront versionnées.
- L'authentification sera fonctionnelle.
- Les permissions seront appliquées.
- L'isolation multi-tenant sera vérifiée.
- Les réponses JSON seront normalisées.
- Les erreurs seront correctement gérées.
- La pagination sera fonctionnelle.
- Les filtres seront sécurisés.
- Les opérations sensibles seront transactionnelles.
- Les API critiques seront idempotentes.
- Les intégrations externes seront sécurisées.
- Les API seront documentées avec OpenAPI.
- Les tests automatisés seront opérationnels.
- La PWA communiquera correctement avec Laravel.

# 39. DÉCISIONS TECHNIQUES FINALES

Les décisions suivantes constituent les références de développement de ServiceFlow.

| Élément                    | Décision                         |
| -------------------------- | -------------------------------- |
| Architecture               | REST API                         |
| Backend                    | Laravel                          |
| Frontend                   | PWA                              |
| Format                     | JSON                             |
| Protocole                  | HTTPS                            |
| Version initiale           | v1                               |
| Préfixe                    | /api/v1/                         |
| Authentification web       | Laravel Sanctum avec sessions    |
| Authentification par token | Laravel Sanctum                  |
| Autorisations              | RBAC                             |
| Contrôle des ressources    | Laravel Policies                 |
| Validation                 | Form Requests                    |
| Réponses                   | API Resources                    |
| Traitements asynchrones    | Laravel Queues                   |
| Temps réel                 | Laravel Broadcasting             |
| Documentation              | OpenAPI / Swagger                |
| Tests                      | PHPUnit ou Pest                  |
| Base de données            | Conforme au document 21          |
| Isolation                  | Multi-tenant                     |
| Pagination                 | Obligatoire pour les collections |
| Sécurité                   | HTTPS, CSRF, CORS, Rate Limiting |

# 40. RELATION AVEC LES AUTRES DOCUMENTS DE SERVICEFLOW

Ce document devra être utilisé conjointement avec les documents précédents.

Documents particulièrement importants :

**Document 07 — TECHNICAL ARCHITECTURE**

Définit l'architecture technique générale.

**Document 14 — DEPLOYMENT AND DEVOPS SPECIFICATIONS**

Définit les environnements et le déploiement.

**Document 15 — INTEGRATIONS AND EXTERNAL SERVICES SPECIFICATIONS**

Définit les intégrations externes.

**Document 16 — SUBSCRIPTION AND SAAS BILLING SPECIFICATIONS**

Définit la gestion commerciale des abonnements.

**Document 17 — SUPER ADMIN AND PLATFORM MANAGEMENT SPECIFICATIONS**

Définit les fonctionnalités d'administration centrale.

**Document 18 — ONBOARDING AND COMPANY REGISTRATION SPECIFICATIONS**

Définit l'inscription et la création des entreprises.

**Document 19 — NOTIFICATION AND COMMUNICATION SYSTEM SPECIFICATIONS**

Définit les mécanismes de communication.

**Document 20 — SECURITY AND ACCESS CONTROL SPECIFICATIONS**

Définit les exigences de sécurité.

**Document 21 — DATABASE AND DATA MODEL SPECIFICATIONS**

Définit les structures de données utilisées par les API.

Le document 22 complète ces références en définissant les interfaces de communication avec le backend.

---

# FIN DU DOCUMENT 22

**SERVICEFLOW — API ARCHITECTURE AND ENDPOINTS SPECIFICATIONS**

Version : 1.0

Statut : Référence technique pour le développement.

Ce document constitue la base de conception des API Laravel de ServiceFlow.

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant défini **22 grands documents de référence pour ServiceFlow**.

Je recommande de passer au :
