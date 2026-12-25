# 21 — DATABASE_AND_DATA_MODEL_SPECIFICATIONS

Ce sera l'un des documents les plus techniques et les plus importants du projet.

Il définira précisément :

1. L'architecture de la base de données.
2. La liste complète des tables.
3. Les colonnes de chaque table.
4. Les types de données.
5. Les clés primaires.
6. Les clés étrangères.
7. Les relations entre les tables.
8. La structure multi-tenant.
9. Les index et contraintes.
10. La gestion des utilisateurs et permissions.
11. La gestion des clients et fournisseurs.
12. La gestion des produits et services.
13. La gestion des factures et paiements.
14. La gestion des stocks.
15. La gestion des projets et tâches.
16. La gestion des notifications.
17. La gestion des abonnements SaaS.
18. La gestion des journaux et audits.
19. Les migrations Laravel.
20. Les stratégies d'optimisation des performances.

**Mon conseil :** le document 21 mérite une attention particulière. Il devra traduire les 20 documents précédents en une véritable structure de base de données exploitable par les développeurs Laravel.

Nous devons éviter de commencer le développement avec une base de données improvisée.

Nous passons maintenant au **document 21 de référence de ServiceFlow**.

Ce document est particulièrement stratégique : il constituera le pont entre les spécifications fonctionnelles et le développement réel de l'application avec Laravel.

Je vais le concevoir comme un véritable cahier des charges technique destiné aux développeurs Backend, aux architectes logiciels et aux administrateurs de bases de données.

L'objectif est simple : **un développeur doit pouvoir comprendre, créer et maintenir la base de données de ServiceFlow sans devoir improviser la structure des tables.**

# 21 — DATABASE_AND_DATA_MODEL_SPECIFICATIONS

**Projet :** ServiceFlow  
**Catégorie :** Architecture technique et base de données  
**Version :** 1.0  
**Statut :** Document de référence  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Architecture :** SaaS multi-tenant  
**Base de données cible :** PostgreSQL 16+  
**Format des identifiants :** UUID  
**Langue du document :** Français

---

# 1. OBJECTIFS DU DOCUMENT

Ce document définit l'architecture complète de stockage et d'organisation des données de ServiceFlow.

Il doit permettre de :

1. Centraliser les informations de toutes les entreprises clientes.
2. Garantir l'isolation des données entre entreprises.
3. Assurer la cohérence des relations entre les différentes entités.
4. Faciliter les opérations CRUD.
5. Garantir la sécurité des informations.
6. Prévenir les doublons et incohérences.
7. Optimiser les performances.
8. Faciliter les évolutions futures.
9. Assurer la compatibilité avec Laravel Eloquent ORM.
10. Permettre la maintenance et les migrations de la base de données.

La base de données doit pouvoir accompagner ServiceFlow depuis son lancement jusqu'à plusieurs milliers d'entreprises clientes.

# 2. ARCHITECTURE GÉNÉRALE DE LA BASE DE DONNÉES

## 2.1. Principe architectural

ServiceFlow utilisera une architecture :

**Single Database — Shared Schema — Multi-Tenant.**

Cela signifie :

- Une base de données centrale.
- Un schéma relationnel partagé.
- Plusieurs entreprises clientes.
- Des données séparées logiquement par entreprise.
- Des utilisateurs pouvant disposer de permissions différentes.

Chaque entreprise possède un identifiant unique `company_id`.

Toutes les données appartenant à une entreprise doivent être associées à cet identifiant lorsque cela est pertinent.

Exemple :

| ID       | company_id | name             |
| -------- | ---------- | ---------------- |
| UUID-001 | COMPANY-A  | Entreprise Alpha |
| UUID-002 | COMPANY-A  | Entreprise Beta  |
| UUID-003 | COMPANY-B  | Entreprise Gamma |

Une entreprise ne doit jamais pouvoir consulter les données d'une autre entreprise.

## 2.2. Organisation logique

La base de données sera organisée en plusieurs domaines fonctionnels :

1. Platform Management.
2. Authentication & Users.
3. Companies & Organizations.
4. Roles & Permissions.
5. Customers.
6. Suppliers.
7. Products & Services.
8. Inventory Management.
9. Sales Management.
10. Invoicing.
11. Payments.
12. Expenses.
13. Projects.
14. Tasks.
15. Human Resources.
16. Notifications.
17. Subscription & Billing.
18. Documents & Files.
19. Reports & Analytics.
20. Audit & Activity Logs.
21. Integrations.

Chaque domaine devra être indépendant sur le plan fonctionnel tout en conservant des relations cohérentes avec les autres domaines.

# 3. CONVENTIONS DE NOMMAGE

Toutes les tables utiliseront les conventions Laravel.

## 3.1. Tables

- Noms en anglais.
- Minuscules.
- Snake_case.
- Noms au pluriel.
- Pas d'espaces ni de caractères spéciaux.

Exemples :

```text
users
companies
customers
suppliers
products
invoices
payments
projects
tasks
notifications
subscriptions
```

## 3.2. Colonnes

Les colonnes utiliseront également le format `snake_case`.

Exemples :

```text
first_name
last_name
company_id
created_at
updated_at
deleted_at
```

## 3.3. Identifiants

Toutes les principales entités utiliseront des UUID.

Exemple :

```text
id UUID PRIMARY KEY
```

Les UUID seront générés côté application ou par la base de données, selon la stratégie retenue.

Avantages :

- Identifiants difficiles à deviner.
- Facilité de synchronisation.
- Compatibilité avec les systèmes distribués.
- Réduction des conflits lors des imports.

Les identifiants ne constituent cependant pas un mécanisme de sécurité : les permissions doivent toujours être vérifiées.

## 3.4. Colonnes communes

Les tables principales devront utiliser les colonnes suivantes lorsqu'elles sont pertinentes :

| Colonne    | Type           | Description                       |
| ---------- | -------------- | --------------------------------- |
| id         | UUID           | Identifiant principal             |
| company_id | UUID           | Entreprise propriétaire           |
| created_at | TIMESTAMP      | Date de création                  |
| updated_at | TIMESTAMP      | Dernière modification             |
| deleted_at | TIMESTAMP NULL | Suppression logique               |
| created_by | UUID NULL      | Utilisateur créateur              |
| updated_by | UUID NULL      | Dernier utilisateur ayant modifié |

Les tables techniques et les tables de liaison ne devront pas recevoir automatiquement toutes ces colonnes.

# 4. ARCHITECTURE MULTI-TENANT

C'est l'une des parties les plus importantes de ServiceFlow.

## 4.1. Principe

Chaque entreprise constitue un espace de travail indépendant.

Exemple :

```text
SERVICEFLOW
    |
    |--- COMPANY A
    |       |--- Users
    |       |--- Customers
    |       |--- Suppliers
    |       |--- Products
    |       |--- Invoices
    |       |--- Payments
    |
    |--- COMPANY B
    |       |--- Users
    |       |--- Customers
    |       |--- Suppliers
    |       |--- Products
    |       |--- Invoices
    |       |--- Payments
    |
    |--- COMPANY C
            |--- Users
            |--- Customers
            |--- Suppliers
            |--- Products
            |--- Invoices
            |--- Payments
```

## 4.2. Règles fondamentales

1. Chaque entreprise possède un UUID unique.
2. Chaque utilisateur métier appartient à une ou plusieurs entreprises selon son organisation d'accès.
3. Chaque ressource métier doit être associée à son entreprise.
4. Toutes les requêtes métier doivent appliquer le filtrage tenant.
5. Les relations entre ressources doivent vérifier la cohérence du `company_id`.
6. Un utilisateur ne peut pas modifier arbitrairement son `company_id`.
7. Les Super Admins disposent d'un accès central contrôlé.
8. Les opérations interentreprises doivent être explicitement autorisées.

## 4.3. Isolation au niveau PostgreSQL

Il est recommandé d'utiliser PostgreSQL Row Level Security (RLS) comme couche de protection supplémentaire.

Cependant, RLS ne remplace pas les contrôles d'accès Laravel.

L'architecture doit combiner :

- Middleware de résolution du tenant.
- Policies Laravel.
- Vérification des permissions.
- Scopes Eloquent.
- Contraintes relationnelles.
- RLS lorsque son intégration avec les connexions et transactions Laravel est correctement configurée.

**Règle absolue :** aucune donnée d'une entreprise ne doit être accessible à une autre entreprise par une simple modification d'identifiant dans une URL ou une requête API.

# 5. STRUCTURE DES TABLES — PLATFORM MANAGEMENT

Ces tables appartiennent à l'administration centrale de ServiceFlow.

Elles sont généralement globales et ne doivent pas être filtrées par `company_id`.

## 5.1. Table `platform_settings`

Configuration globale de la plateforme.

| Colonne     | Type         | Description             |
| ----------- | ------------ | ----------------------- |
| id          | UUID         | Identifiant             |
| key         | VARCHAR(150) | Clé de configuration    |
| value       | JSONB        | Valeur                  |
| description | TEXT NULL    | Description             |
| is_public   | BOOLEAN      | Accessible publiquement |
| created_at  | TIMESTAMP    | Création                |
| updated_at  | TIMESTAMP    | Modification            |

Contrainte : `key` unique.

## 5.2. Table `system_announcements`

Annonces globales de la plateforme.

| Colonne    | Type           | Description          |
| ---------- | -------------- | -------------------- |
| id         | UUID           | Identifiant          |
| title      | VARCHAR(255)   | Titre                |
| content    | TEXT           | Contenu              |
| type       | VARCHAR(50)    | Type d'annonce       |
| status     | VARCHAR(30)    | Statut               |
| starts_at  | TIMESTAMP NULL | Début                |
| ends_at    | TIMESTAMP NULL | Fin                  |
| created_by | UUID           | Super Admin créateur |
| created_at | TIMESTAMP      | Création             |
| updated_at | TIMESTAMP      | Modification         |

## 5.3. Table `platform_admins`

Comptes administrateurs de la plateforme.

| Colonne     | Type        | Description             |
| ----------- | ----------- | ----------------------- |
| id          | UUID        | Identifiant             |
| user_id     | UUID        | Utilisateur associé     |
| admin_level | VARCHAR(50) | Niveau d'administration |
| status      | VARCHAR(30) | Statut                  |
| created_at  | TIMESTAMP   | Création                |
| updated_at  | TIMESTAMP   | Modification            |

Contrainte : `user_id` unique.

## 5.4. Table `platform_activity_logs`

Journal des opérations administratives centrales.

| Colonne     | Type         | Description          |
| ----------- | ------------ | -------------------- |
| id          | UUID         | Identifiant          |
| admin_id    | UUID NULL    | Administrateur       |
| action      | VARCHAR(150) | Action               |
| entity_type | VARCHAR(150) | Type d'entité        |
| entity_id   | UUID NULL    | Identifiant concerné |
| old_values  | JSONB NULL   | Anciennes valeurs    |
| new_values  | JSONB NULL   | Nouvelles valeurs    |
| ip_address  | INET NULL    | Adresse IP           |
| user_agent  | TEXT NULL    | Navigateur           |
| created_at  | TIMESTAMP    | Date                 |

# 6. STRUCTURE DES TABLES — AUTHENTICATION & USERS

## 6.1. Table `users`

Table centrale des utilisateurs.

| Colonne           | Type              | Description            |
| ----------------- | ----------------- | ---------------------- |
| id                | UUID              | Identifiant            |
| first_name        | VARCHAR(100)      | Prénom                 |
| last_name         | VARCHAR(100)      | Nom                    |
| email             | VARCHAR(255)      | Adresse email          |
| phone             | VARCHAR(30) NULL  | Téléphone              |
| password          | VARCHAR(255)      | Mot de passe hashé     |
| avatar            | VARCHAR(500) NULL | Image de profil        |
| email_verified_at | TIMESTAMP NULL    | Vérification email     |
| phone_verified_at | TIMESTAMP NULL    | Vérification téléphone |
| status            | VARCHAR(30)       | Statut                 |
| locale            | VARCHAR(10)       | Langue                 |
| timezone          | VARCHAR(100)      | Fuseau horaire         |
| last_login_at     | TIMESTAMP NULL    | Dernière connexion     |
| created_at        | TIMESTAMP         | Création               |
| updated_at        | TIMESTAMP         | Modification           |
| deleted_at        | TIMESTAMP NULL    | Suppression logique    |

Contraintes :

- Email unique selon une règle de normalisation définie.
- Mot de passe obligatoirement hashé.
- Aucun mot de passe en clair.

## 6.2. Table `company_users`

Association entre utilisateurs et entreprises.

Cette table permet notamment à un utilisateur d'appartenir à plusieurs espaces de travail.

| Colonne    | Type           | Description             |
| ---------- | -------------- | ----------------------- |
| id         | UUID           | Identifiant             |
| company_id | UUID           | Entreprise              |
| user_id    | UUID           | Utilisateur             |
| status     | VARCHAR(30)    | Statut de participation |
| is_owner   | BOOLEAN        | Propriétaire principal  |
| joined_at  | TIMESTAMP NULL | Date d'adhésion         |
| invited_by | UUID NULL      | Utilisateur invitant    |
| created_at | TIMESTAMP      | Création                |
| updated_at | TIMESTAMP      | Modification            |

Contrainte : couple `company_id + user_id` unique.

## 6.3. Table `user_sessions`

Gestion des sessions utilisateur lorsque cette table est utilisée par le système d'authentification.

| Colonne            | Type         | Description         |
| ------------------ | ------------ | ------------------- |
| id                 | UUID         | Identifiant         |
| user_id            | UUID         | Utilisateur         |
| company_id         | UUID NULL    | Contexte entreprise |
| session_token_hash | VARCHAR(255) | Empreinte du jeton  |
| ip_address         | INET NULL    | Adresse IP          |
| user_agent         | TEXT NULL    | Navigateur          |
| last_activity_at   | TIMESTAMP    | Dernière activité   |
| expires_at         | TIMESTAMP    | Expiration          |
| created_at         | TIMESTAMP    | Création            |

Les jetons de session doivent être stockés sous une forme sécurisée.

## 6.4. Table `password_reset_tokens`

Gestion des demandes de réinitialisation.

| Colonne    | Type         | Description       |
| ---------- | ------------ | ----------------- |
| email      | VARCHAR(255) | Email utilisateur |
| token      | VARCHAR(255) | Jeton sécurisé    |
| created_at | TIMESTAMP    | Création          |

Cette table peut suivre le format du système de réinitialisation natif de Laravel.

## 6.5. Table `personal_access_tokens`

Gestion des tokens API avec Laravel Sanctum.

Colonnes principales :

- id
- tokenable_type
- tokenable_id
- name
- token
- abilities
- last_used_at
- expires_at
- created_at
- updated_at

## 6.6. Table `user_devices`

Gestion des appareils connectés.

| Colonne      | Type              | Description       |
| ------------ | ----------------- | ----------------- |
| id           | UUID              | Identifiant       |
| user_id      | UUID              | Utilisateur       |
| device_name  | VARCHAR(150)      | Nom appareil      |
| device_type  | VARCHAR(50)       | Type              |
| browser      | VARCHAR(100) NULL | Navigateur        |
| platform     | VARCHAR(100) NULL | Système           |
| last_seen_at | TIMESTAMP NULL    | Dernière activité |
| created_at   | TIMESTAMP         | Création          |

# 7. STRUCTURE DES TABLES — COMPANIES

## 7.1. Table `companies`

Table centrale des entreprises clientes.

| Colonne             | Type              | Description        |
| ------------------- | ----------------- | ------------------ |
| id                  | UUID              | Identifiant        |
| name                | VARCHAR(255)      | Nom entreprise     |
| legal_name          | VARCHAR(255) NULL | Raison sociale     |
| slug                | VARCHAR(150)      | Identifiant URL    |
| email               | VARCHAR(255)      | Email              |
| phone               | VARCHAR(30) NULL  | Téléphone          |
| website             | VARCHAR(255) NULL | Site web           |
| logo                | VARCHAR(500) NULL | Logo               |
| industry            | VARCHAR(150) NULL | Secteur            |
| country             | VARCHAR(100)      | Pays               |
| city                | VARCHAR(100) NULL | Ville              |
| address             | TEXT NULL         | Adresse            |
| tax_number          | VARCHAR(100) NULL | Identifiant fiscal |
| registration_number | VARCHAR(100) NULL | Registre légal     |
| currency            | CHAR(3)           | Devise             |
| timezone            | VARCHAR(100)      | Fuseau horaire     |
| status              | VARCHAR(30)       | Statut             |
| created_at          | TIMESTAMP         | Création           |
| updated_at          | TIMESTAMP         | Modification       |
| deleted_at          | TIMESTAMP NULL    | Suppression        |

## 7.2. Table `company_settings`

Paramètres propres à chaque entreprise.

| Colonne       | Type         | Description  |
| ------------- | ------------ | ------------ |
| id            | UUID         | Identifiant  |
| company_id    | UUID         | Entreprise   |
| setting_key   | VARCHAR(150) | Clé          |
| setting_value | JSONB        | Valeur       |
| created_at    | TIMESTAMP    | Création     |
| updated_at    | TIMESTAMP    | Modification |

Contrainte : `company_id + setting_key` unique.

## 7.3. Table `company_branches`

Gestion des établissements et succursales.

| Colonne    | Type              | Description        |
| ---------- | ----------------- | ------------------ |
| id         | UUID              | Identifiant        |
| company_id | UUID              | Entreprise         |
| name       | VARCHAR(255)      | Nom                |
| code       | VARCHAR(50)       | Code établissement |
| address    | TEXT NULL         | Adresse            |
| city       | VARCHAR(100) NULL | Ville              |
| country    | VARCHAR(100)      | Pays               |
| phone      | VARCHAR(30) NULL  | Téléphone          |
| manager_id | UUID NULL         | Responsable        |
| status     | VARCHAR(30)       | Statut             |
| created_at | TIMESTAMP         | Création           |
| updated_at | TIMESTAMP         | Modification       |

# 8. STRUCTURE DES TABLES — ROLES & PERMISSIONS

ServiceFlow utilisera une gestion centralisée des rôles et permissions.

## 8.1. Table `roles`

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| company_id  | UUID NULL    |
| name        | VARCHAR(100) |
| slug        | VARCHAR(100) |
| description | TEXT NULL    |
| is_system   | BOOLEAN      |
| created_at  | TIMESTAMP    |
| updated_at  | TIMESTAMP    |

Les rôles système peuvent être communs à plusieurs entreprises. Les rôles personnalisés sont associés à une entreprise.

## 8.2. Table `permissions`

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| name        | VARCHAR(150) |
| slug        | VARCHAR(150) |
| module      | VARCHAR(100) |
| description | TEXT NULL    |
| created_at  | TIMESTAMP    |
| updated_at  | TIMESTAMP    |

## 8.3. Table `role_permissions`

| Colonne       | Type      |
| ------------- | --------- |
| role_id       | UUID      |
| permission_id | UUID      |
| created_at    | TIMESTAMP |

Contrainte : couple `role_id + permission_id` unique.

## 8.4. Table `user_roles`

| Colonne     | Type      |
| ----------- | --------- |
| id          | UUID      |
| company_id  | UUID      |
| user_id     | UUID      |
| role_id     | UUID      |
| branch_id   | UUID NULL |
| assigned_by | UUID NULL |
| created_at  | TIMESTAMP |

Cette structure permet d'attribuer des rôles différents au même utilisateur selon l'entreprise ou l'établissement.

**Important :** les permissions doivent toujours être vérifiées dans le contexte de l'entreprise active.

---

# 9. STRUCTURE DES TABLES — CUSTOMERS

## 9.1. Table `customers`

| Colonne       | Type              | Description            |
| ------------- | ----------------- | ---------------------- |
| id            | UUID              | Identifiant            |
| company_id    | UUID              | Entreprise             |
| customer_code | VARCHAR(50)       | Code client            |
| customer_type | VARCHAR(30)       | Individu ou entreprise |
| name          | VARCHAR(255)      | Nom                    |
| email         | VARCHAR(255) NULL | Email                  |
| phone         | VARCHAR(30) NULL  | Téléphone              |
| tax_number    | VARCHAR(100) NULL | Identifiant fiscal     |
| address       | TEXT NULL         | Adresse                |
| city          | VARCHAR(100) NULL | Ville                  |
| country       | VARCHAR(100) NULL | Pays                   |
| credit_limit  | DECIMAL(18,2)     | Plafond de crédit      |
| payment_terms | INTEGER NULL      | Délai de paiement      |
| notes         | TEXT NULL         | Notes                  |
| status        | VARCHAR(30)       | Statut                 |
| created_at    | TIMESTAMP         | Création               |
| updated_at    | TIMESTAMP         | Modification           |
| deleted_at    | TIMESTAMP NULL    | Suppression            |

Contrainte : `company_id + customer_code` unique.

## 9.2. Table `customer_contacts`

Gestion des contacts associés aux clients professionnels.

| Colonne     | Type              |
| ----------- | ----------------- |
| id          | UUID              |
| company_id  | UUID              |
| customer_id | UUID              |
| name        | VARCHAR(255)      |
| position    | VARCHAR(150) NULL |
| email       | VARCHAR(255) NULL |
| phone       | VARCHAR(30) NULL  |
| is_primary  | BOOLEAN           |
| created_at  | TIMESTAMP         |
| updated_at  | TIMESTAMP         |

## 9.3. Table `customer_addresses`

Gestion de plusieurs adresses par client.

| Colonne     | Type             |
| ----------- | ---------------- |
| id          | UUID             |
| company_id  | UUID             |
| customer_id | UUID             |
| label       | VARCHAR(100)     |
| address     | TEXT             |
| city        | VARCHAR(100)     |
| country     | VARCHAR(100)     |
| postal_code | VARCHAR(30) NULL |
| is_default  | BOOLEAN          |
| created_at  | TIMESTAMP        |
| updated_at  | TIMESTAMP        |

# 10. STRUCTURE DES TABLES — SUPPLIERS

## 10.1. Table `suppliers`

| Colonne       | Type              | Description         |
| ------------- | ----------------- | ------------------- |
| id            | UUID              | Identifiant         |
| company_id    | UUID              | Entreprise          |
| supplier_code | VARCHAR(50)       | Code fournisseur    |
| name          | VARCHAR(255)      | Nom                 |
| email         | VARCHAR(255) NULL | Email               |
| phone         | VARCHAR(30) NULL  | Téléphone           |
| tax_number    | VARCHAR(100) NULL | Identifiant fiscal  |
| address       | TEXT NULL         | Adresse             |
| country       | VARCHAR(100) NULL | Pays                |
| payment_terms | INTEGER NULL      | Conditions paiement |
| notes         | TEXT NULL         | Notes               |
| status        | VARCHAR(30)       | Statut              |
| created_at    | TIMESTAMP         | Création            |
| updated_at    | TIMESTAMP         | Modification        |
| deleted_at    | TIMESTAMP NULL    | Suppression         |

Contrainte : `company_id + supplier_code` unique.

## 10.2. Table `supplier_contacts`

| Colonne     | Type              |
| ----------- | ----------------- |
| id          | UUID              |
| company_id  | UUID              |
| supplier_id | UUID              |
| name        | VARCHAR(255)      |
| email       | VARCHAR(255) NULL |
| phone       | VARCHAR(30) NULL  |
| position    | VARCHAR(150) NULL |
| created_at  | TIMESTAMP         |
| updated_at  | TIMESTAMP         |

---

# 11. STRUCTURE DES TABLES — PRODUCTS & SERVICES

## 11.1. Table `product_categories`

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| company_id  | UUID         |
| parent_id   | UUID NULL    |
| name        | VARCHAR(150) |
| description | TEXT NULL    |
| status      | VARCHAR(30)  |
| created_at  | TIMESTAMP    |
| updated_at  | TIMESTAMP    |

Permet de créer des catégories hiérarchiques.

## 11.2. Table `products`

| Colonne         | Type              | Description        |
| --------------- | ----------------- | ------------------ |
| id              | UUID              | Identifiant        |
| company_id      | UUID              | Entreprise         |
| category_id     | UUID NULL         | Catégorie          |
| sku             | VARCHAR(100)      | Référence          |
| barcode         | VARCHAR(100) NULL | Code-barres        |
| name            | VARCHAR(255)      | Nom                |
| description     | TEXT NULL         | Description        |
| product_type    | VARCHAR(30)       | Produit ou service |
| purchase_price  | DECIMAL(18,2)     | Prix achat         |
| selling_price   | DECIMAL(18,2)     | Prix vente         |
| tax_rate        | DECIMAL(7,4)      | Taux de taxe       |
| unit            | VARCHAR(50)       | Unité              |
| track_inventory | BOOLEAN           | Suivi du stock     |
| status          | VARCHAR(30)       | Statut             |
| created_at      | TIMESTAMP         | Création           |
| updated_at      | TIMESTAMP         | Modification       |
| deleted_at      | TIMESTAMP NULL    | Suppression        |

Contrainte : `company_id + sku` unique.

## 11.3. Table `product_variants`

Gestion des variantes.

| Colonne          | Type          |
| ---------------- | ------------- |
| id               | UUID          |
| company_id       | UUID          |
| product_id       | UUID          |
| sku              | VARCHAR(100)  |
| name             | VARCHAR(255)  |
| attributes       | JSONB         |
| price_adjustment | DECIMAL(18,2) |
| status           | VARCHAR(30)   |
| created_at       | TIMESTAMP     |
| updated_at       | TIMESTAMP     |

## 11.4. Table `product_images`

| Colonne    | Type         |
| ---------- | ------------ |
| id         | UUID         |
| company_id | UUID         |
| product_id | UUID         |
| file_path  | VARCHAR(500) |
| is_primary | BOOLEAN      |
| sort_order | INTEGER      |
| created_at | TIMESTAMP    |

---

# 12. STRUCTURE DES TABLES — INVENTORY MANAGEMENT

Le système de stock doit prendre en charge plusieurs établissements, les entrées, les sorties, les transferts et les ajustements.

## 12.1. Table `warehouses`

| Colonne    | Type         |
| ---------- | ------------ |
| id         | UUID         |
| company_id | UUID         |
| branch_id  | UUID NULL    |
| name       | VARCHAR(150) |
| code       | VARCHAR(50)  |
| address    | TEXT NULL    |
| status     | VARCHAR(30)  |
| created_at | TIMESTAMP    |
| updated_at | TIMESTAMP    |

## 12.2. Table `inventory_stocks`

État courant du stock par produit et entrepôt.

| Colonne           | Type          |
| ----------------- | ------------- |
| id                | UUID          |
| company_id        | UUID          |
| warehouse_id      | UUID          |
| product_id        | UUID          |
| variant_id        | UUID NULL     |
| quantity_on_hand  | DECIMAL(18,4) |
| quantity_reserved | DECIMAL(18,4) |
| reorder_level     | DECIMAL(18,4) |
| updated_at        | TIMESTAMP     |

Contrainte : unicité de `company_id + warehouse_id + product_id + variant_id`.

## 12.3. Table `stock_movements`

Historique des mouvements.

| Colonne        | Type               |
| -------------- | ------------------ |
| id             | UUID               |
| company_id     | UUID               |
| warehouse_id   | UUID               |
| product_id     | UUID               |
| variant_id     | UUID NULL          |
| movement_type  | VARCHAR(50)        |
| quantity       | DECIMAL(18,4)      |
| reference_type | VARCHAR(100) NULL  |
| reference_id   | UUID NULL          |
| unit_cost      | DECIMAL(18,2) NULL |
| notes          | TEXT NULL          |
| performed_by   | UUID               |
| created_at     | TIMESTAMP          |

Les mouvements validés ne doivent pas être supprimés arbitrairement.

Une correction doit produire un mouvement inverse ou une écriture corrective traçable.

## 12.4. Table `stock_transfers`

| Colonne                  | Type           |
| ------------------------ | -------------- |
| id                       | UUID           |
| company_id               | UUID           |
| transfer_number          | VARCHAR(50)    |
| source_warehouse_id      | UUID           |
| destination_warehouse_id | UUID           |
| status                   | VARCHAR(30)    |
| requested_by             | UUID           |
| approved_by              | UUID NULL      |
| transferred_at           | TIMESTAMP NULL |
| received_at              | TIMESTAMP NULL |
| created_at               | TIMESTAMP      |
| updated_at               | TIMESTAMP      |

## 12.5. Table `stock_transfer_items`

| Colonne           | Type          |
| ----------------- | ------------- |
| id                | UUID          |
| company_id        | UUID          |
| transfer_id       | UUID          |
| product_id        | UUID          |
| variant_id        | UUID NULL     |
| quantity          | DECIMAL(18,4) |
| received_quantity | DECIMAL(18,4) |
| created_at        | TIMESTAMP     |

## 12.6. Table `stock_adjustments`

| Colonne           | Type        |
| ----------------- | ----------- |
| id                | UUID        |
| company_id        | UUID        |
| warehouse_id      | UUID        |
| adjustment_number | VARCHAR(50) |
| reason            | TEXT        |
| status            | VARCHAR(30) |
| created_by        | UUID        |
| approved_by       | UUID NULL   |
| created_at        | TIMESTAMP   |
| updated_at        | TIMESTAMP   |

## 12.7. Table `stock_adjustment_items`

| Colonne          | Type          |
| ---------------- | ------------- |
| id               | UUID          |
| company_id       | UUID          |
| adjustment_id    | UUID          |
| product_id       | UUID          |
| variant_id       | UUID NULL     |
| system_quantity  | DECIMAL(18,4) |
| counted_quantity | DECIMAL(18,4) |
| difference       | DECIMAL(18,4) |
| created_at       | TIMESTAMP     |

---

# 13. STRUCTURE DES TABLES — SALES MANAGEMENT

## 13.1. Table `quotes`

Devis commerciaux.

| Colonne        | Type          |
| -------------- | ------------- |
| id             | UUID          |
| company_id     | UUID          |
| customer_id    | UUID          |
| quote_number   | VARCHAR(50)   |
| issue_date     | DATE          |
| expiry_date    | DATE NULL     |
| subtotal       | DECIMAL(18,2) |
| discount_total | DECIMAL(18,2) |
| tax_total      | DECIMAL(18,2) |
| total          | DECIMAL(18,2) |
| currency       | CHAR(3)       |
| status         | VARCHAR(30)   |
| notes          | TEXT NULL     |
| created_by     | UUID          |
| created_at     | TIMESTAMP     |
| updated_at     | TIMESTAMP     |

## 13.2. Table `quote_items`

| Colonne         | Type          |
| --------------- | ------------- |
| id              | UUID          |
| company_id      | UUID          |
| quote_id        | UUID          |
| product_id      | UUID NULL     |
| description     | TEXT          |
| quantity        | DECIMAL(18,4) |
| unit_price      | DECIMAL(18,2) |
| discount_amount | DECIMAL(18,2) |
| tax_rate        | DECIMAL(7,4)  |
| line_total      | DECIMAL(18,2) |
| created_at      | TIMESTAMP     |

## 13.3. Table `sales_orders`

| Colonne        | Type          |
| -------------- | ------------- |
| id             | UUID          |
| company_id     | UUID          |
| customer_id    | UUID          |
| order_number   | VARCHAR(50)   |
| quote_id       | UUID NULL     |
| order_date     | DATE          |
| delivery_date  | DATE NULL     |
| subtotal       | DECIMAL(18,2) |
| tax_total      | DECIMAL(18,2) |
| discount_total | DECIMAL(18,2) |
| total          | DECIMAL(18,2) |
| currency       | CHAR(3)       |
| status         | VARCHAR(30)   |
| created_by     | UUID          |
| created_at     | TIMESTAMP     |
| updated_at     | TIMESTAMP     |

## 13.4. Table `sales_order_items`

| Colonne        | Type          |
| -------------- | ------------- |
| id             | UUID          |
| company_id     | UUID          |
| sales_order_id | UUID          |
| product_id     | UUID NULL     |
| description    | TEXT          |
| quantity       | DECIMAL(18,4) |
| unit_price     | DECIMAL(18,2) |
| tax_rate       | DECIMAL(7,4)  |
| line_total     | DECIMAL(18,2) |
| created_at     | TIMESTAMP     |

---

# 14. STRUCTURE DES TABLES — INVOICING

La facturation doit être conçue pour conserver une trace fiable de chaque document commercial.

## 14.1. Table `invoices`

| Colonne        | Type           | Description   |
| -------------- | -------------- | ------------- |
| id             | UUID           | Identifiant   |
| company_id     | UUID           | Entreprise    |
| customer_id    | UUID           | Client        |
| sales_order_id | UUID NULL      | Commande      |
| invoice_number | VARCHAR(50)    | Numéro        |
| invoice_type   | VARCHAR(30)    | Type          |
| issue_date     | DATE           | Date émission |
| due_date       | DATE NULL      | Échéance      |
| subtotal       | DECIMAL(18,2)  | Sous-total    |
| discount_total | DECIMAL(18,2)  | Remises       |
| tax_total      | DECIMAL(18,2)  | Taxes         |
| total          | DECIMAL(18,2)  | Total         |
| amount_paid    | DECIMAL(18,2)  | Montant payé  |
| amount_due     | DECIMAL(18,2)  | Solde         |
| currency       | CHAR(3)        | Devise        |
| status         | VARCHAR(30)    | Statut        |
| notes          | TEXT NULL      | Notes         |
| created_by     | UUID           | Créateur      |
| issued_at      | TIMESTAMP NULL | Émission      |
| created_at     | TIMESTAMP      | Création      |
| updated_at     | TIMESTAMP      | Modification  |

Les informations d'identité du vendeur et du client doivent également être conservées sous forme d'instantanés documentaires lors de l'émission.

Cela évite qu'une modification ultérieure des coordonnées du client altère les anciennes factures.

## 14.2. Table `invoice_items`

| Colonne         | Type          |
| --------------- | ------------- |
| id              | UUID          |
| company_id      | UUID          |
| invoice_id      | UUID          |
| product_id      | UUID NULL     |
| description     | TEXT          |
| quantity        | DECIMAL(18,4) |
| unit_price      | DECIMAL(18,2) |
| discount_amount | DECIMAL(18,2) |
| tax_rate        | DECIMAL(7,4)  |
| tax_amount      | DECIMAL(18,2) |
| line_total      | DECIMAL(18,2) |
| created_at      | TIMESTAMP     |

## 14.3. Table `invoice_sequences`

Gestion des numérotations.

| Colonne       | Type         |
| ------------- | ------------ |
| id            | UUID         |
| company_id    | UUID         |
| document_type | VARCHAR(50)  |
| fiscal_year   | INTEGER      |
| prefix        | VARCHAR(30)  |
| next_number   | BIGINT       |
| number_format | VARCHAR(100) |
| created_at    | TIMESTAMP    |
| updated_at    | TIMESTAMP    |

Contrainte : unicité de `company_id + document_type + fiscal_year`.

La génération des numéros doit être transactionnelle pour éviter les doublons.

## 14.4. Table `credit_notes`

Gestion des avoirs.

| Colonne            | Type          |
| ------------------ | ------------- |
| id                 | UUID          |
| company_id         | UUID          |
| invoice_id         | UUID          |
| customer_id        | UUID          |
| credit_note_number | VARCHAR(50)   |
| issue_date         | DATE          |
| reason             | TEXT          |
| subtotal           | DECIMAL(18,2) |
| tax_total          | DECIMAL(18,2) |
| total              | DECIMAL(18,2) |
| status             | VARCHAR(30)   |
| created_by         | UUID          |
| created_at         | TIMESTAMP     |
| updated_at         | TIMESTAMP     |

## 14.5. Table `credit_note_items`

| Colonne         | Type          |
| --------------- | ------------- |
| id              | UUID          |
| company_id      | UUID          |
| credit_note_id  | UUID          |
| invoice_item_id | UUID NULL     |
| description     | TEXT          |
| quantity        | DECIMAL(18,4) |
| unit_price      | DECIMAL(18,2) |
| tax_rate        | DECIMAL(7,4)  |
| line_total      | DECIMAL(18,2) |
| created_at      | TIMESTAMP     |

---

# 15. STRUCTURE DES TABLES — PAYMENTS

## 15.1. Table `payments`

| Colonne               | Type              |
| --------------------- | ----------------- |
| id                    | UUID              |
| company_id            | UUID              |
| customer_id           | UUID NULL         |
| supplier_id           | UUID NULL         |
| payment_number        | VARCHAR(50)       |
| payment_type          | VARCHAR(30)       |
| payment_method        | VARCHAR(50)       |
| amount                | DECIMAL(18,2)     |
| currency              | CHAR(3)           |
| transaction_reference | VARCHAR(255) NULL |
| payment_date          | TIMESTAMP         |
| status                | VARCHAR(30)       |
| notes                 | TEXT NULL         |
| created_by            | UUID              |
| created_at            | TIMESTAMP         |
| updated_at            | TIMESTAMP         |

## 15.2. Table `payment_allocations`

Association entre les paiements et les documents financiers.

| Colonne          | Type          |
| ---------------- | ------------- |
| id               | UUID          |
| company_id       | UUID          |
| payment_id       | UUID          |
| invoice_id       | UUID NULL     |
| supplier_bill_id | UUID NULL     |
| allocated_amount | DECIMAL(18,2) |
| created_at       | TIMESTAMP     |

Une allocation ne doit pas dépasser le montant disponible du paiement ni le solde du document.

## 15.3. Table `payment_transactions`

Historique des transactions avec les prestataires de paiement.

| Colonne                 | Type              |
| ----------------------- | ----------------- |
| id                      | UUID              |
| company_id              | UUID              |
| payment_id              | UUID              |
| provider                | VARCHAR(100)      |
| provider_reference      | VARCHAR(255) NULL |
| provider_transaction_id | VARCHAR(255) NULL |
| status                  | VARCHAR(50)       |
| request_data            | JSONB NULL        |
| response_data           | JSONB NULL        |
| processed_at            | TIMESTAMP NULL    |
| created_at              | TIMESTAMP         |
| updated_at              | TIMESTAMP         |

Les données sensibles de paiement ne doivent jamais être enregistrées sans protection appropriée.

## 15.4. Table `payment_methods`

| Colonne    | Type         |
| ---------- | ------------ |
| id         | UUID         |
| company_id | UUID         |
| name       | VARCHAR(100) |
| code       | VARCHAR(50)  |
| is_active  | BOOLEAN      |
| created_at | TIMESTAMP    |
| updated_at | TIMESTAMP    |

---

# 16. STRUCTURE DES TABLES — EXPENSES & PURCHASES

## 16.1. Table `expense_categories`

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| company_id  | UUID         |
| name        | VARCHAR(150) |
| description | TEXT NULL    |
| created_at  | TIMESTAMP    |
| updated_at  | TIMESTAMP    |

## 16.2. Table `expenses`

| Colonne        | Type          |
| -------------- | ------------- |
| id             | UUID          |
| company_id     | UUID          |
| category_id    | UUID          |
| supplier_id    | UUID NULL     |
| expense_number | VARCHAR(50)   |
| description    | TEXT          |
| amount         | DECIMAL(18,2) |
| tax_amount     | DECIMAL(18,2) |
| currency       | CHAR(3)       |
| expense_date   | DATE          |
| payment_status | VARCHAR(30)   |
| status         | VARCHAR(30)   |
| created_by     | UUID          |
| created_at     | TIMESTAMP     |
| updated_at     | TIMESTAMP     |

## 16.3. Table `purchase_orders`

| Colonne                | Type          |
| ---------------------- | ------------- |
| id                     | UUID          |
| company_id             | UUID          |
| supplier_id            | UUID          |
| purchase_order_number  | VARCHAR(50)   |
| order_date             | DATE          |
| expected_delivery_date | DATE NULL     |
| subtotal               | DECIMAL(18,2) |
| tax_total              | DECIMAL(18,2) |
| total                  | DECIMAL(18,2) |
| status                 | VARCHAR(30)   |
| created_by             | UUID          |
| created_at             | TIMESTAMP     |
| updated_at             | TIMESTAMP     |

## 16.4. Table `purchase_order_items`

| Colonne           | Type          |
| ----------------- | ------------- |
| id                | UUID          |
| company_id        | UUID          |
| purchase_order_id | UUID          |
| product_id        | UUID          |
| quantity          | DECIMAL(18,4) |
| unit_cost         | DECIMAL(18,2) |
| tax_rate          | DECIMAL(7,4)  |
| line_total        | DECIMAL(18,2) |
| created_at        | TIMESTAMP     |

## 16.5. Table `supplier_bills`

Factures reçues des fournisseurs.

| Colonne                 | Type              |
| ----------------------- | ----------------- |
| id                      | UUID              |
| company_id              | UUID              |
| supplier_id             | UUID              |
| purchase_order_id       | UUID NULL         |
| bill_number             | VARCHAR(50)       |
| supplier_invoice_number | VARCHAR(100) NULL |
| issue_date              | DATE              |
| due_date                | DATE NULL         |
| subtotal                | DECIMAL(18,2)     |
| tax_total               | DECIMAL(18,2)     |
| total                   | DECIMAL(18,2)     |
| currency                | CHAR(3)           |
| status                  | VARCHAR(30)       |
| created_at              | TIMESTAMP         |
| updated_at              | TIMESTAMP         |

---

# 17. STRUCTURE DES TABLES — PROJECT MANAGEMENT

## 17.1. Table `projects`

| Colonne      | Type               |
| ------------ | ------------------ |
| id           | UUID               |
| company_id   | UUID               |
| project_code | VARCHAR(50)        |
| name         | VARCHAR(255)       |
| description  | TEXT NULL          |
| customer_id  | UUID NULL          |
| manager_id   | UUID NULL          |
| start_date   | DATE NULL          |
| end_date     | DATE NULL          |
| budget       | DECIMAL(18,2) NULL |
| currency     | CHAR(3)            |
| priority     | VARCHAR(30)        |
| status       | VARCHAR(30)        |
| progress     | DECIMAL(5,2)       |
| created_by   | UUID               |
| created_at   | TIMESTAMP          |
| updated_at   | TIMESTAMP          |
| deleted_at   | TIMESTAMP NULL     |

## 17.2. Table `project_members`

| Colonne      | Type         |
| ------------ | ------------ |
| id           | UUID         |
| company_id   | UUID         |
| project_id   | UUID         |
| user_id      | UUID         |
| project_role | VARCHAR(100) |
| joined_at    | TIMESTAMP    |
| created_at   | TIMESTAMP    |

Contrainte : `project_id + user_id` unique.

## 17.3. Table `tasks`

| Colonne         | Type              |
| --------------- | ----------------- |
| id              | UUID              |
| company_id      | UUID              |
| project_id      | UUID NULL         |
| parent_task_id  | UUID NULL         |
| title           | VARCHAR(255)      |
| description     | TEXT NULL         |
| assigned_to     | UUID NULL         |
| created_by      | UUID              |
| priority        | VARCHAR(30)       |
| status          | VARCHAR(30)       |
| start_date      | TIMESTAMP NULL    |
| due_date        | TIMESTAMP NULL    |
| completed_at    | TIMESTAMP NULL    |
| estimated_hours | DECIMAL(8,2) NULL |
| actual_hours    | DECIMAL(8,2) NULL |
| created_at      | TIMESTAMP         |
| updated_at      | TIMESTAMP         |
| deleted_at      | TIMESTAMP NULL    |

## 17.4. Table `task_comments`

| Colonne    | Type      |
| ---------- | --------- |
| id         | UUID      |
| company_id | UUID      |
| task_id    | UUID      |
| user_id    | UUID      |
| content    | TEXT      |
| created_at | TIMESTAMP |
| updated_at | TIMESTAMP |

## 17.5. Table `task_attachments`

| Colonne     | Type      |
| ----------- | --------- |
| id          | UUID      |
| company_id  | UUID      |
| task_id     | UUID      |
| file_id     | UUID      |
| uploaded_by | UUID      |
| created_at  | TIMESTAMP |

## 17.6. Table `project_activities`

| Colonne       | Type         |
| ------------- | ------------ |
| id            | UUID         |
| company_id    | UUID         |
| project_id    | UUID         |
| user_id       | UUID         |
| activity_type | VARCHAR(100) |
| description   | TEXT         |
| metadata      | JSONB NULL   |
| created_at    | TIMESTAMP    |

---

# 18. STRUCTURE DES TABLES — HUMAN RESOURCES

Ce domaine permettra la gestion des collaborateurs.

## 18.1. Table `employees`

| Colonne           | Type              |
| ----------------- | ----------------- |
| id                | UUID              |
| company_id        | UUID              |
| user_id           | UUID NULL         |
| employee_number   | VARCHAR(50)       |
| branch_id         | UUID NULL         |
| department_id     | UUID NULL         |
| job_title         | VARCHAR(150) NULL |
| hire_date         | DATE NULL         |
| employment_status | VARCHAR(30)       |
| manager_id        | UUID NULL         |
| created_at        | TIMESTAMP         |
| updated_at        | TIMESTAMP         |

## 18.2. Table `departments`

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| company_id  | UUID         |
| name        | VARCHAR(150) |
| description | TEXT NULL    |
| manager_id  | UUID NULL    |
| created_at  | TIMESTAMP    |
| updated_at  | TIMESTAMP    |

## 18.3. Table `leave_requests`

| Colonne     | Type        |
| ----------- | ----------- |
| id          | UUID        |
| company_id  | UUID        |
| employee_id | UUID        |
| leave_type  | VARCHAR(50) |
| start_date  | DATE        |
| end_date    | DATE        |
| reason      | TEXT NULL   |
| status      | VARCHAR(30) |
| approved_by | UUID NULL   |
| created_at  | TIMESTAMP   |
| updated_at  | TIMESTAMP   |

## 18.4. Table `attendance_records`

| Colonne         | Type           |
| --------------- | -------------- |
| id              | UUID           |
| company_id      | UUID           |
| employee_id     | UUID           |
| check_in_at     | TIMESTAMP NULL |
| check_out_at    | TIMESTAMP NULL |
| attendance_date | DATE           |
| status          | VARCHAR(30)    |
| notes           | TEXT NULL      |
| created_at      | TIMESTAMP      |
| updated_at      | TIMESTAMP      |

---

# 19. STRUCTURE DES TABLES — NOTIFICATIONS

## 19.1. Table `notifications`

Centre de notifications.

| Colonne    | Type           |
| ---------- | -------------- |
| id         | UUID           |
| company_id | UUID NULL      |
| user_id    | UUID           |
| type       | VARCHAR(100)   |
| title      | VARCHAR(255)   |
| message    | TEXT           |
| data       | JSONB NULL     |
| channel    | VARCHAR(50)    |
| read_at    | TIMESTAMP NULL |
| created_at | TIMESTAMP      |

## 19.2. Table `notification_preferences`

| Colonne           | Type         |
| ----------------- | ------------ |
| id                | UUID         |
| user_id           | UUID         |
| company_id        | UUID NULL    |
| notification_type | VARCHAR(100) |
| channel           | VARCHAR(50)  |
| is_enabled        | BOOLEAN      |
| created_at        | TIMESTAMP    |
| updated_at        | TIMESTAMP    |

## 19.3. Table `notification_templates`

| Colonne      | Type              |
| ------------ | ----------------- |
| id           | UUID              |
| company_id   | UUID NULL         |
| template_key | VARCHAR(150)      |
| channel      | VARCHAR(50)       |
| subject      | VARCHAR(255) NULL |
| content      | TEXT              |
| language     | VARCHAR(10)       |
| variables    | JSONB NULL        |
| is_active    | BOOLEAN           |
| created_at   | TIMESTAMP         |
| updated_at   | TIMESTAMP         |

## 19.4. Table `notification_deliveries`

Historique des envois.

| Colonne            | Type              |
| ------------------ | ----------------- |
| id                 | UUID              |
| company_id         | UUID NULL         |
| notification_id    | UUID NULL         |
| user_id            | UUID NULL         |
| channel            | VARCHAR(50)       |
| recipient          | VARCHAR(255)      |
| provider           | VARCHAR(100) NULL |
| provider_reference | VARCHAR(255) NULL |
| status             | VARCHAR(30)       |
| error_message      | TEXT NULL         |
| sent_at            | TIMESTAMP NULL    |
| delivered_at       | TIMESTAMP NULL    |
| created_at         | TIMESTAMP         |

---

# 20. STRUCTURE DES TABLES — SUBSCRIPTION & SAAS BILLING

Ces tables gèrent les revenus de la plateforme ServiceFlow.

Elles doivent être distinctes de la facturation commerciale des entreprises clientes.

## 20.1. Table `subscription_plans`

| Colonne       | Type          |
| ------------- | ------------- |
| id            | UUID          |
| name          | VARCHAR(150)  |
| slug          | VARCHAR(100)  |
| description   | TEXT NULL     |
| price_monthly | DECIMAL(18,2) |
| price_yearly  | DECIMAL(18,2) |
| currency      | CHAR(3)       |
| trial_days    | INTEGER       |
| is_active     | BOOLEAN       |
| created_at    | TIMESTAMP     |
| updated_at    | TIMESTAMP     |

## 20.2. Table `plan_features`

| Colonne       | Type         |
| ------------- | ------------ |
| id            | UUID         |
| plan_id       | UUID         |
| feature_key   | VARCHAR(150) |
| feature_name  | VARCHAR(150) |
| limit_value   | BIGINT NULL  |
| is_enabled    | BOOLEAN      |
| configuration | JSONB NULL   |
| created_at    | TIMESTAMP    |
| updated_at    | TIMESTAMP    |

## 20.3. Table `subscriptions`

| Colonne              | Type           |
| -------------------- | -------------- |
| id                   | UUID           |
| company_id           | UUID           |
| plan_id              | UUID           |
| billing_cycle        | VARCHAR(30)    |
| status               | VARCHAR(30)    |
| starts_at            | TIMESTAMP      |
| trial_ends_at        | TIMESTAMP NULL |
| current_period_start | TIMESTAMP      |
| current_period_end   | TIMESTAMP      |
| canceled_at          | TIMESTAMP NULL |
| created_at           | TIMESTAMP      |
| updated_at           | TIMESTAMP      |

## 20.4. Table `subscription_invoices`

| Colonne         | Type           |
| --------------- | -------------- |
| id              | UUID           |
| company_id      | UUID           |
| subscription_id | UUID           |
| invoice_number  | VARCHAR(50)    |
| subtotal        | DECIMAL(18,2)  |
| tax_total       | DECIMAL(18,2)  |
| total           | DECIMAL(18,2)  |
| currency        | CHAR(3)        |
| status          | VARCHAR(30)    |
| issued_at       | TIMESTAMP      |
| due_at          | TIMESTAMP NULL |
| paid_at         | TIMESTAMP NULL |
| created_at      | TIMESTAMP      |

## 20.5. Table `subscription_payments`

| Colonne                 | Type              |
| ----------------------- | ----------------- |
| id                      | UUID              |
| company_id              | UUID              |
| subscription_invoice_id | UUID              |
| provider                | VARCHAR(100)      |
| transaction_reference   | VARCHAR(255) NULL |
| amount                  | DECIMAL(18,2)     |
| currency                | CHAR(3)           |
| status                  | VARCHAR(30)       |
| paid_at                 | TIMESTAMP NULL    |
| created_at              | TIMESTAMP         |
| updated_at              | TIMESTAMP         |

## 20.6. Table `subscription_usage`

Suivi des consommations.

| Colonne       | Type         |
| ------------- | ------------ |
| id            | UUID         |
| company_id    | UUID         |
| feature_key   | VARCHAR(150) |
| usage_value   | BIGINT       |
| period_start  | DATE         |
| period_end    | DATE         |
| calculated_at | TIMESTAMP    |

Contrainte : unicité selon `company_id + feature_key + period_start + period_end`.

## 20.7. Table `subscription_events`

Historique des changements d'abonnement.

| Colonne         | Type         |
| --------------- | ------------ |
| id              | UUID         |
| company_id      | UUID         |
| subscription_id | UUID         |
| event_type      | VARCHAR(100) |
| previous_values | JSONB NULL   |
| new_values      | JSONB NULL   |
| created_by      | UUID NULL    |
| created_at      | TIMESTAMP    |

---

# 21. STRUCTURE DES TABLES — DOCUMENTS & FILES

## 21.1. Table `files`

Référentiel des fichiers.

| Colonne       | Type              |
| ------------- | ----------------- |
| id            | UUID              |
| company_id    | UUID NULL         |
| uploaded_by   | UUID              |
| original_name | VARCHAR(255)      |
| stored_name   | VARCHAR(255)      |
| disk          | VARCHAR(100)      |
| path          | VARCHAR(1000)     |
| mime_type     | VARCHAR(150)      |
| extension     | VARCHAR(20)       |
| size          | BIGINT            |
| checksum      | VARCHAR(128) NULL |
| visibility    | VARCHAR(30)       |
| created_at    | TIMESTAMP         |
| deleted_at    | TIMESTAMP NULL    |

## 21.2. Table `document_attachments`

Association des fichiers aux documents métier.

| Colonne       | Type         |
| ------------- | ------------ |
| id            | UUID         |
| company_id    | UUID         |
| file_id       | UUID         |
| document_type | VARCHAR(100) |
| document_id   | UUID         |
| created_at    | TIMESTAMP    |

L'association polymorphique doit être encadrée par une validation stricte de l'appartenance au tenant.

## 21.3. Table `document_versions`

| Colonne            | Type      |
| ------------------ | --------- |
| id                 | UUID      |
| company_id         | UUID      |
| file_id            | UUID      |
| version_number     | INTEGER   |
| uploaded_by        | UUID      |
| change_description | TEXT NULL |
| created_at         | TIMESTAMP |

---

# 22. STRUCTURE DES TABLES — AUDIT & ACTIVITY LOGS

## 22.1. Table `audit_logs`

Historique des actions sensibles.

| Colonne     | Type         |
| ----------- | ------------ |
| id          | UUID         |
| company_id  | UUID NULL    |
| user_id     | UUID NULL    |
| action      | VARCHAR(150) |
| entity_type | VARCHAR(150) |
| entity_id   | UUID NULL    |
| old_values  | JSONB NULL   |
| new_values  | JSONB NULL   |
| ip_address  | INET NULL    |
| user_agent  | TEXT NULL    |
| request_id  | UUID NULL    |
| created_at  | TIMESTAMP    |

Les journaux d'audit doivent être protégés contre les modifications et suppressions non autorisées.

## 22.2. Table `activity_logs`

Historique des activités métier.

| Colonne       | Type              |
| ------------- | ----------------- |
| id            | UUID              |
| company_id    | UUID              |
| user_id       | UUID NULL         |
| activity_type | VARCHAR(100)      |
| description   | TEXT              |
| subject_type  | VARCHAR(150) NULL |
| subject_id    | UUID NULL         |
| properties    | JSONB NULL        |
| created_at    | TIMESTAMP         |

## 22.3. Table `failed_jobs`

Gestion des tâches asynchrones échouées.

Structure compatible avec Laravel :

- id
- uuid
- connection
- queue
- payload
- exception
- failed_at

## 22.4. Table `jobs`

Gestion des tâches en file d'attente.

Structure compatible avec le système de queues Laravel :

- id
- queue
- payload
- attempts
- reserved_at
- available_at
- created_at

---

# 23. STRUCTURE DES TABLES — INTEGRATIONS

## 23.1. Table `integrations`

| Colonne               | Type              |
| --------------------- | ----------------- |
| id                    | UUID              |
| company_id            | UUID NULL         |
| provider              | VARCHAR(100)      |
| integration_type      | VARCHAR(100)      |
| configuration         | JSONB             |
| credentials_reference | VARCHAR(255) NULL |
| status                | VARCHAR(30)       |
| connected_at          | TIMESTAMP NULL    |
| created_at            | TIMESTAMP         |
| updated_at            | TIMESTAMP         |

Les secrets ne doivent pas être conservés en clair dans la colonne JSONB.

Ils doivent être stockés dans un gestionnaire de secrets ou un système de chiffrement approprié.

## 23.2. Table `webhook_endpoints`

| Colonne     | Type          |
| ----------- | ------------- |
| id          | UUID          |
| company_id  | UUID          |
| url         | VARCHAR(1000) |
| secret_hash | VARCHAR(255)  |
| events      | JSONB         |
| status      | VARCHAR(30)   |
| created_at  | TIMESTAMP     |
| updated_at  | TIMESTAMP     |

## 23.3. Table `webhook_deliveries`

| Colonne             | Type           |
| ------------------- | -------------- |
| id                  | UUID           |
| company_id          | UUID           |
| webhook_endpoint_id | UUID           |
| event_name          | VARCHAR(150)   |
| payload             | JSONB          |
| response_code       | INTEGER NULL   |
| status              | VARCHAR(30)    |
| attempts            | INTEGER        |
| next_retry_at       | TIMESTAMP NULL |
| delivered_at        | TIMESTAMP NULL |
| created_at          | TIMESTAMP      |

## 23.4. Table `idempotency_keys`

Gestion des requêtes devant être exécutées une seule fois.

| Colonne         | Type         |
| --------------- | ------------ |
| id              | UUID         |
| company_id      | UUID         |
| idempotency_key | VARCHAR(255) |
| request_hash    | VARCHAR(128) |
| response_code   | INTEGER NULL |
| response_body   | JSONB NULL   |
| expires_at      | TIMESTAMP    |
| created_at      | TIMESTAMP    |

Contrainte : unicité de `company_id + idempotency_key`.

---

# 24. RELATIONS ENTRE LES TABLES

Les relations suivantes doivent être implémentées dans Laravel Eloquent.

| Entité principale | Relation      | Entité associée    |
| ----------------- | ------------- | ------------------ |
| Company           | HasMany       | CompanyUsers       |
| User              | BelongsToMany | Companies          |
| Company           | HasMany       | Customers          |
| Company           | HasMany       | Suppliers          |
| Company           | HasMany       | Products           |
| Company           | HasMany       | Invoices           |
| Company           | HasMany       | Projects           |
| Company           | HasMany       | Employees          |
| Customer          | HasMany       | CustomerContacts   |
| Customer          | HasMany       | CustomerAddresses  |
| Supplier          | HasMany       | SupplierContacts   |
| Product           | BelongsTo     | ProductCategory    |
| Product           | HasMany       | ProductVariants    |
| Product           | HasMany       | StockMovements     |
| Warehouse         | HasMany       | InventoryStocks    |
| Invoice           | HasMany       | InvoiceItems       |
| Invoice           | BelongsTo     | Customer           |
| Invoice           | HasMany       | PaymentAllocations |
| Payment           | HasMany       | PaymentAllocations |
| Project           | HasMany       | Tasks              |
| Project           | BelongsToMany | Users              |
| Task              | HasMany       | TaskComments       |
| User              | BelongsToMany | Roles              |
| Role              | BelongsToMany | Permissions        |
| Company           | HasMany       | Subscriptions      |
| Subscription      | BelongsTo     | SubscriptionPlan   |

Toutes ces relations doivent également respecter l'appartenance à l'entreprise concernée.

# 25. CLÉS ÉTRANGÈRES ET CONTRAINTES

## 25.1. Clés primaires

Toutes les tables principales doivent disposer d'une clé primaire.

Format :

```sql
id UUID PRIMARY KEY
```

## 25.2. Clés étrangères

Exemple :

```sql
FOREIGN KEY (customer_id)
REFERENCES customers(id)
```

## 25.3. Contraintes multi-tenant

Une simple clé étrangère sur `customer_id` ne suffit pas à garantir que le client appartient à la même entreprise que la facture.

Il faut donc privilégier les clés étrangères composites lorsque cela est pertinent.

Exemple conceptuel :

```sql
ALTER TABLE customers
ADD CONSTRAINT customers_company_id_id_unique
UNIQUE (company_id, id);

ALTER TABLE invoices
ADD CONSTRAINT invoices_customer_company_fk
FOREIGN KEY (company_id, customer_id)
REFERENCES customers(company_id, id);
```

Cette règle doit être appliquée aux relations métier sensibles.

## 25.4. Suppression des données

Politique recommandée :

| Type de données     | Politique                     |
| ------------------- | ----------------------------- |
| Utilisateurs        | Soft Delete selon le contexte |
| Clients             | Soft Delete                   |
| Fournisseurs        | Soft Delete                   |
| Produits            | Soft Delete                   |
| Factures émises     | Conservation                  |
| Paiements confirmés | Conservation                  |
| Mouvements de stock | Conservation                  |
| Journaux d'audit    | Conservation protégée         |
| Notifications       | Suppression selon rétention   |
| Sessions expirées   | Nettoyage automatique         |

Les documents financiers ne doivent pas être supprimés simplement parce qu'un client ou un utilisateur est supprimé.

---

# 26. INDEXATION ET OPTIMISATION

L'indexation est indispensable pour conserver de bonnes performances lorsque ServiceFlow accueillera de nombreuses entreprises.

## 26.1. Index multi-tenant

Toutes les principales tables métier devront posséder un index sur `company_id`.

Exemple :

```sql
CREATE INDEX invoices_company_id_idx
ON invoices(company_id);
```

## 26.2. Index composites

Exemples :

```sql
CREATE INDEX invoices_company_status_idx
ON invoices(company_id, status);

CREATE INDEX invoices_company_date_idx
ON invoices(company_id, issue_date);

CREATE INDEX customers_company_name_idx
ON customers(company_id, name);

CREATE INDEX tasks_company_status_idx
ON tasks(company_id, status);

CREATE INDEX products_company_category_idx
ON products(company_id, category_id);
```

## 26.3. Index uniques

Exemples :

```sql
CREATE UNIQUE INDEX companies_slug_unique
ON companies(slug);

CREATE UNIQUE INDEX customers_company_code_unique
ON customers(company_id, customer_code);

CREATE UNIQUE INDEX products_company_sku_unique
ON products(company_id, sku);
```

Les contraintes d'unicité doivent tenir compte des règles de suppression logique et de réutilisation éventuelle des identifiants métier.

## 26.4. Index supplémentaires

Prévoir des index sur :

- `created_at`.
- `updated_at`.
- `status`.
- `customer_id`.
- `supplier_id`.
- `product_id`.
- `invoice_number`.
- `payment_date`.
- `due_date`.
- `project_id`.
- `assigned_to`.

Il faudra éviter de multiplier inutilement les index, car ils augmentent le coût des écritures.

# 27. GESTION DES TYPES DE DONNÉES

Les types suivants sont recommandés.

| Donnée                   | Type PostgreSQL |
| ------------------------ | --------------- |
| Identifiant              | UUID            |
| Nom                      | VARCHAR         |
| Description              | TEXT            |
| Montant financier        | NUMERIC(18,2)   |
| Quantité                 | NUMERIC(18,4)   |
| Pourcentage              | NUMERIC(7,4)    |
| Date                     | DATE            |
| Date et heure            | TIMESTAMPTZ     |
| Vrai/Faux                | BOOLEAN         |
| Configuration structurée | JSONB           |
| Adresse IP               | INET            |
| Compteur                 | BIGINT          |
| Code devise              | CHAR(3)         |

**Important :** les calculs financiers ne doivent jamais utiliser les types `FLOAT` ou `REAL`.

Tous les montants doivent être associés à une devise explicite.

# 28. MIGRATIONS LARAVEL

Toutes les structures de données doivent être créées au moyen des migrations Laravel.

## 28.1. Organisation des migrations

Exemple :

```text
database/
    migrations/
        0001_create_users_table.php
        0002_create_companies_table.php
        0003_create_company_users_table.php
        0004_create_roles_table.php
        0005_create_permissions_table.php
        0006_create_customers_table.php
        0007_create_suppliers_table.php
        0008_create_products_table.php
        0009_create_invoices_table.php
        0010_create_payments_table.php
```

Cette liste est illustrative. Les migrations réelles devront être ordonnées selon les dépendances des clés étrangères.

## 28.2. Exemple de migration

```php
Schema::create('customers', function (Blueprint $table) {
    $table->uuid('id')->primary();

    $table->foreignUuid('company_id')
        ->constrained('companies')
        ->restrictOnDelete();

    $table->string('customer_code', 50);
    $table->string('name');
    $table->string('email')->nullable();
    $table->string('phone', 30)->nullable();

    $table->string('customer_type', 30);
    $table->text('address')->nullable();

    $table->string('status', 30)
        ->default('active');

    $table->timestamps();
    $table->softDeletes();

    $table->unique([
        'company_id',
        'customer_code'
    ]);

    $table->index([
        'company_id',
        'name'
    ]);
});
```

## 28.3. Règles de migration

1. Chaque migration doit avoir un objectif précis.
2. Les migrations doivent être versionnées avec Git.
3. Les contraintes doivent être définies explicitement.
4. Les migrations doivent être testées avant production.
5. Les modifications destructrices doivent être évitées.
6. Les migrations volumineuses doivent être planifiées.
7. Les migrations de production doivent disposer d'une procédure de retour arrière ou de récupération.
8. Les modifications de schéma doivent être compatibles avec les déploiements progressifs.

## 28.4. Seeders

Les seeders permettront d'insérer les données initiales.

Exemples :

```text
DatabaseSeeder
PlatformSettingsSeeder
DefaultRolesSeeder
PermissionsSeeder
SubscriptionPlansSeeder
DefaultNotificationTemplatesSeeder
```

Les comptes Super Admin ne doivent pas être créés avec des identifiants ou mots de passe de production codés en dur dans les seeders.

---

# 29. TRANSACTIONS ET INTÉGRITÉ DES DONNÉES

Certaines opérations nécessitent plusieurs écritures simultanées.

Exemple : validation d'une facture avec sortie de stock.

Le processus doit être transactionnel.

```php
DB::transaction(function () use ($invoiceData) {

    // Création de la facture.

    // Création des lignes de facture.

    // Enregistrement des mouvements de stock.

    // Mise à jour des quantités disponibles.

    // Enregistrement de l'activité.

});
```

Si une étape échoue, l'ensemble de la transaction doit être annulé.

Les opérations financières et les mouvements de stock doivent également utiliser des mécanismes de verrouillage appropriés pour éviter les modifications concurrentes incohérentes.

# 30. SAUVEGARDE ET RESTAURATION

La base de données doit disposer d'une stratégie de sauvegarde.

## 30.1. Sauvegardes

Prévoir :

- Sauvegardes automatiques quotidiennes.
- Sauvegardes incrémentales lorsque l'infrastructure le permet.
- Archivage sécurisé.
- Chiffrement des sauvegardes.
- Sauvegardes hors du serveur principal.
- Conservation selon une politique définie.

## 30.2. Restauration

La procédure doit permettre :

1. De restaurer une sauvegarde.
2. De vérifier l'intégrité des données.
3. De contrôler les relations.
4. De vérifier la disponibilité de l'application.
5. De reprendre le service.

## 30.3. Objectifs de récupération

Objectifs initiaux recommandés :

| Indicateur | Objectif           |
| ---------- | ------------------ |
| RPO        | 15 minutes maximum |
| RTO        | 4 heures maximum   |

Ces objectifs devront être validés selon le coût de l'infrastructure et les capacités réelles du système de sauvegarde.

# 31. OPTIMISATION DES PERFORMANCES

Les développeurs devront appliquer les principes suivants :

### 31.1. Backend

- Utiliser Eloquent avec parcimonie.
- Éviter le problème N+1.
- Utiliser l'Eager Loading.
- Paginer les grandes listes.
- Limiter les colonnes retournées.
- Utiliser des transactions.
- Exploiter les index adaptés.

### 31.2. Cache

Redis pourra être utilisé pour :

- Les sessions.
- Le cache applicatif.
- Les permissions fréquemment consultées.
- Les paramètres des entreprises.
- Les données de tableaux de bord.
- Les files d'attente.

Les clés de cache métier doivent inclure le contexte tenant.

### 31.3. Traitements asynchrones

Les opérations lourdes devront être exécutées via les queues Laravel.

Exemples :

- Génération PDF.
- Envoi de factures par email.
- Notifications.
- Exports Excel.
- Imports massifs.
- Rapports volumineux.

### 31.4. Archivage

Lorsque les volumes augmenteront, ServiceFlow pourra mettre en place :

- Archivage des anciens journaux.
- Partitionnement des grandes tables.
- Archivage des notifications anciennes.
- Politique de rétention des fichiers.

Le partitionnement PostgreSQL devra être introduit uniquement après mesure des volumes et validation de son intérêt.

---

# 32. SÉCURITÉ DES DONNÉES

La base de données devra respecter les exigences du document 20 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS.

Principes obligatoires :

1. Chiffrement des communications avec TLS.
2. Chiffrement des sauvegardes.
3. Gestion sécurisée des secrets.
4. Protection des informations sensibles.
5. Principe du moindre privilège.
6. Isolation stricte des tenants.
7. Protection contre les injections SQL.
8. Audit des opérations sensibles.
9. Gestion des accès administratifs.
10. Politique de conservation et suppression des données.

Les informations de paiement, les mots de passe et les secrets d'intégration doivent bénéficier de traitements spécifiques.

La base de données ne doit jamais être directement accessible depuis le navigateur PWA.

Seul le backend Laravel doit communiquer avec elle.

# 33. STRATÉGIE DE TEST DE LA BASE DE DONNÉES

Avant la mise en production, les éléments suivants doivent être testés.

| Test                   | Objectif                 |
| ---------------------- | ------------------------ |
| Création des tables    | Vérifier les migrations  |
| Clés étrangères        | Vérifier les relations   |
| Contraintes uniques    | Éviter les doublons      |
| Isolation multi-tenant | Empêcher les fuites      |
| Transactions           | Garantir la cohérence    |
| Suppression logique    | Vérifier Soft Delete     |
| Index                  | Mesurer les performances |
| Sauvegardes            | Vérifier la récupération |
| Concurrence            | Éviter les conflits      |
| Permissions            | Vérifier les accès       |

Un test particulièrement important consiste à vérifier qu'un utilisateur de l'entreprise A ne peut pas récupérer une facture appartenant à l'entreprise B, même en connaissant son UUID.

---

# 34. STRUCTURE FINALE DES DOMAINES ET TABLES

Voici le récapitulatif de l'organisation prévue.

| N°  | Domaine                | Tables principales                                                                                                 |
| --- | ---------------------- | ------------------------------------------------------------------------------------------------------------------ |
| 01  | Platform Management    | platform_settings, platform_admins, system_announcements, platform_activity_logs                                   |
| 02  | Authentication         | users, user_sessions, user_devices, password_reset_tokens, personal_access_tokens                                  |
| 03  | Companies              | companies, company_users, company_settings, company_branches                                                       |
| 04  | Permissions            | roles, permissions, role_permissions, user_roles                                                                   |
| 05  | Customers              | customers, customer_contacts, customer_addresses                                                                   |
| 06  | Suppliers              | suppliers, supplier_contacts                                                                                       |
| 07  | Products               | products, product_categories, product_variants, product_images                                                     |
| 08  | Inventory              | warehouses, inventory_stocks, stock_movements, stock_transfers, stock_adjustments                                  |
| 09  | Sales                  | quotes, quote_items, sales_orders, sales_order_items                                                               |
| 10  | Invoicing              | invoices, invoice_items, invoice_sequences, credit_notes                                                           |
| 11  | Payments               | payments, payment_allocations, payment_transactions, payment_methods                                               |
| 12  | Purchases              | purchase_orders, purchase_order_items, supplier_bills                                                              |
| 13  | Expenses               | expenses, expense_categories                                                                                       |
| 14  | Projects               | projects, project_members, tasks, task_comments, project_activities                                                |
| 15  | HR                     | employees, departments, leave_requests, attendance_records                                                         |
| 16  | Notifications          | notifications, notification_preferences, notification_templates, notification_deliveries                           |
| 17  | SaaS Billing           | subscription_plans, plan_features, subscriptions, subscription_invoices, subscription_payments, subscription_usage |
| 18  | Documents              | files, document_attachments, document_versions                                                                     |
| 19  | Audit                  | audit_logs, activity_logs                                                                                          |
| 20  | Integrations           | integrations, webhook_endpoints, webhook_deliveries, idempotency_keys                                              |
| 21  | Laravel Infrastructure | jobs, failed_jobs                                                                                                  |

Cette structure constitue le socle initial. Les tables supplémentaires nécessaires aux autres fonctionnalités des documents précédents devront être intégrées avant la validation définitive du schéma.

# 35. RÈGLES DE GESTION DES DONNÉES

Les règles suivantes sont obligatoires pour tous les développeurs.

### 35.1. Données financières

- Ne jamais utiliser FLOAT pour les montants.
- Conserver la devise de chaque transaction.
- Ne jamais modifier silencieusement une facture émise.
- Conserver les historiques de paiements.
- Utiliser des transactions SQL pour les opérations financières.

### 35.2. Données commerciales

- Les clients et fournisseurs appartiennent à une entreprise.
- Les produits appartiennent à une entreprise.
- Les références commerciales doivent être uniques dans leur périmètre.
- Les anciennes transactions doivent conserver leurs informations historiques.

### 35.3. Données utilisateurs

- Un utilisateur peut avoir plusieurs rôles selon son contexte.
- Les permissions doivent être contrôlées côté serveur.
- Les sessions doivent pouvoir être révoquées.
- Les actions sensibles doivent être journalisées.

### 35.4. Données multi-tenant

- Aucun accès interentreprises non autorisé.
- Aucun filtrage tenant uniquement basé sur le frontend.
- Toutes les relations doivent être vérifiées.
- Les traitements asynchrones doivent transporter explicitement le contexte de l'entreprise.

# 36. ÉVOLUTIVITÉ DE L'ARCHITECTURE

La base de données doit pouvoir évoluer sans nécessiter une reconstruction complète.

Les évolutions futures pourront intégrer :

1. Comptabilité avancée.
2. Gestion des contrats.
3. Gestion des ressources matérielles.
4. Gestion des interventions techniques.
5. Gestion des rendez-vous.
6. Gestion des équipes commerciales.
7. Gestion des commissions.
8. Gestion des achats avancés.
9. Gestion des abonnements supplémentaires.
10. Intelligence artificielle et analyses prédictives.

Ces fonctionnalités devront pouvoir être ajoutées par de nouvelles migrations sans compromettre les données existantes.

# 37. DÉCISIONS TECHNIQUES À RESPECTER

Les décisions suivantes constituent les orientations de référence pour les développeurs.

| Élément                 | Décision                         |
| ----------------------- | -------------------------------- |
| SGBD                    | PostgreSQL 16+                   |
| Architecture            | Base partagée, schéma partagé    |
| Multi-tenant            | Isolation logique par company_id |
| Identifiants            | UUID                             |
| ORM                     | Laravel Eloquent                 |
| Migrations              | Laravel Migrations               |
| Données structurées     | JSONB                            |
| Montants                | NUMERIC(18,2)                    |
| Quantités               | NUMERIC(18,4)                    |
| Dates                   | TIMESTAMPTZ pour les instants    |
| Suppression             | Soft Delete lorsque pertinent    |
| Cache                   | Redis                            |
| Files d'attente         | Laravel Queues                   |
| Sécurité supplémentaire | PostgreSQL RLS                   |
| Sauvegardes             | Automatiques et chiffrées        |

**Point important :** PostgreSQL est ici le choix architectural recommandé. Il faudra confirmer sa compatibilité avec l'environnement d'hébergement et les autres décisions techniques du document 07 avant de figer les migrations.

# 38. CONDITIONS DE VALIDATION DU DOCUMENT

Le document 21 sera considéré comme techniquement validé lorsque :

- [ ] Toutes les entités métier auront été identifiées.
- [ ] Toutes les tables auront été définies.
- [ ] Toutes les colonnes auront un type précis.
- [ ] Les clés primaires seront définies.
- [ ] Les clés étrangères seront définies.
- [ ] Les relations seront documentées.
- [ ] L'isolation multi-tenant sera garantie.
- [ ] Les index seront définis.
- [ ] Les contraintes d'intégrité seront établies.
- [ ] Les règles financières seront respectées.
- [ ] Les migrations Laravel seront organisées.
- [ ] Les sauvegardes seront configurées.
- [ ] Les tests de sécurité et de performance seront prévus.
- [ ] La compatibilité avec les documents précédents sera vérifiée.

---

# 39. CONCLUSION GÉNÉRALE

La base de données constitue le cœur technique de ServiceFlow.

Une mauvaise architecture de données pourrait entraîner des problèmes majeurs :

- Fuite de données entre entreprises.
- Factures incohérentes.
- Mauvaise gestion des paiements.
- Erreurs de stock.
- Problèmes de permissions.
- Difficultés d'évolution.
- Ralentissements lorsque le nombre d'utilisateurs augmentera.

C'est pourquoi ServiceFlow adoptera une architecture relationnelle structurée, sécurisée, évolutive et adaptée à son modèle SaaS multi-tenant.

L'ensemble des tables devra être développé avec Laravel Migrations et contrôlé par des tests automatisés.

**Ce document devient la référence de conception de la base de données de ServiceFlow.**

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant préparé le document 21.

Je recommande de passer au :
