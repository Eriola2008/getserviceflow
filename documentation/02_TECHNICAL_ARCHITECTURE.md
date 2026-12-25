# 02 — TECHNICAL ARCHITECTURE

> **Portée :** MVP V1 (fondations), extensible sans réécriture majeure pour V2/V3.
>
> **Statut :** Document de référence technique **unique et définitif**, résultat de l'arbitrage de Phase 2. Il remplace et annule les deux versions précédentes et contradictoires :
>
> - `archive/00_idee_saas_ORIGINAL_BACKUP.md` (section embarquée « React + Inertia.js + PostgreSQL »)
> - `archive/07_TECHNICAL_ARCHITECTURE_vuejs_rejected.md` (« Vue.js 3 + REST + Sanctum + MySQL/Postgres indécis »)
>
> Toute décision ci-dessous a été validée explicitement par le porteur du projet (décisions D1 à D12 du rapport d'arbitrage architectural).

---

## 1. Décisions structurantes (table de référence)

| Sujet                                                         | Décision retenue                                                                   | Rejeté                                                                    |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| Backend                                                       | Laravel 13, PHP 8.3+                                                               | —                                                                         |
| Frontend                                                      | React 19 + TypeScript + Inertia.js 3 + Tailwind CSS 4 + shadcn/ui                  | Vue.js 3 + REST découplé                                                  |
| API publique                                                  | REST `/api/v1`, différée en V2+, Sanctum (tokens)                                  | API comme couche obligatoire dès le MVP                                   |
| Base de données                                               | PostgreSQL 16+                                                                     | MySQL, choix indécis                                                      |
| Authentification                                              | Laravel Sanctum, mode cookie/session pour l'app Inertia (first-party)              | Sessions Laravel sans Sanctum                                             |
| Architecture                                                  | Monolithe modulaire (Modular Monolith)                                             | Microservices                                                             |
| Multi-tenant                                                  | Base partagée, schéma partagé, colonne `organization_id`                           | `tenant_id`, `company_id`                                                 |
| Entité « entreprise cliente »                                 | `organizations` / `organization_members`                                           | `companies`/`company_users`, `tenants`/`tenant_users`                     |
| Entité « client final »                                       | `customers`                                                                        | `clients`                                                                 |
| RBAC                                                          | 3 rôles fixes (`owner`/`manager`/`employee`) + guard séparé Super Admin plateforme | Les 7 autres nomenclatures de rôles trouvées dans la documentation source |
| Identifiants                                                  | BIGINT par défaut ; UUID uniquement si exposition publique sans compte             | UUID partout                                                              |
| Stockage fichiers                                             | Local (dev) / S3-compatible (prod), accès signé uniquement                         | —                                                                         |
| Cache / Queue                                                 | Driver `database` en V1 ; Redis différé à la preuve de besoin                      | Redis dès le MVP                                                          |
| Paiements en ligne                                            | Schéma compatible prévu, aucune intégration avant V3                               | Intégration dès le MVP                                                    |
| Facturation SaaS (abonnement des organisations à ServiceFlow) | Différée en V3+                                                                    | Dès le MVP                                                                |
| Tests                                                         | Pest                                                                               | —                                                                         |
| Déploiement                                                   | Linux + Nginx + HTTPS, Docker optionnel                                            | Sous-domaine par organisation                                             |

## 2. Principes fondamentaux

1. **Simplicité** : pas de complexité technique non justifiée par un besoin réel et validé.
2. **Sécurité par construction** : l'isolation multi-tenant est posée dès la Phase 2 du développement, jamais ajoutée après coup.
3. **Modularité** : séparation claire des responsabilités (Policies, Form Requests, Services/Actions, Models).
4. **Évolutivité** : les paliers V2/V3 doivent pouvoir s'ajouter sans réécriture du cœur applicatif.
5. **Vérification côté serveur systématique** : le frontend n'est jamais considéré comme une protection suffisante.

## 3. Stack technologique

| Couche                   | Technologie                               | Rôle                                                                 |
| ------------------------ | ----------------------------------------- | -------------------------------------------------------------------- |
| Backend                  | Laravel 13                                | Logique métier, sécurité, accès aux données                          |
| Langage backend          | PHP 8.3+                                  | Exécution                                                            |
| Frontend                 | React 19 + TypeScript                     | Interfaces interactives                                              |
| Liaison frontend/backend | Inertia.js 3                              | Communication Laravel ↔ React sans API séparée pour l'app principale |
| CSS                      | Tailwind CSS 4                            | Mise en page responsive                                              |
| Composants UI            | shadcn/ui                                 | Composants réutilisables                                             |
| Base de données          | PostgreSQL 16+                            | Stockage relationnel, contraintes composites multi-tenant            |
| Authentification         | Laravel Sanctum                           | Sessions cookie (app) + tokens (API future)                          |
| PWA                      | Web App Manifest + Service Worker         | Installation, cache des ressources statiques, page hors-ligne        |
| Cache / Queue (V1)       | Driver `database`                         | Suffisant au volume MVP                                              |
| Cache / Queue (V3+)      | Redis                                     | Si le volume le justifie                                             |
| Stockage fichiers        | Disque local (dev) / S3-compatible (prod) | Photos de rapport, documents                                         |
| Tests                    | Pest                                      | Tests automatisés backend                                            |
| Déploiement              | Nginx, HTTPS obligatoire, Linux           | Infrastructure de production                                         |

## 4. Architecture générale

```
UTILISATEURS (Owner · Manager · Employee)
            |
   PWA — React + Inertia.js + Tailwind
            |
   Inertia (rendu serveur des pages, pas d'API REST pour l'app principale)
            |
   APPLICATION LARAVEL
   (Middleware · Policies · Form Requests · Services)
            |
     +------+------+
     |             |
 PostgreSQL     Stockage fichiers
     |
 Queue (driver database en V1)
```

Monolithe modulaire : un seul déploiement Laravel, organisé en modules métier internes (voir section 7), pas de microservices.

## 5. Architecture multi-tenant (convention définitive)

### 5.1 Principe

Base PostgreSQL unique partagée. Toutes les tables à portée d'organisation comportent une colonne **`organization_id`**.

```
organizations
  id, name, slug, legal_name, email, phone, address, timezone, currency, status, timestamps

organization_members
  id, organization_id, user_id, role (enum: owner|manager|employee), job_title, status, joined_at, timestamps

customers
  id, organization_id, name, email, phone, address, notes, status, timestamps
```

### 5.2 Règles obligatoires

1. Chaque donnée métier appartient à une `organization`.
2. Chaque requête est exécutée dans le contexte de l'organisation active de l'utilisateur authentifié.
3. Aucun `organization_id` transmis par le client (frontend) n'est jamais considéré comme une preuve d'autorisation — il est toujours dérivé du contexte serveur authentifié.
4. Isolation renforcée par contraintes composites PostgreSQL sur les relations critiques :
    ```sql
    ALTER TABLE customers
    ADD CONSTRAINT customers_organization_id_id_unique
    UNIQUE (organization_id, id);

    ALTER TABLE appointments
    ADD CONSTRAINT appointments_customer_organization_fk
    FOREIGN KEY (organization_id, customer_id)
    REFERENCES customers (organization_id, id);
    ```
5. Isolation appliquée via : Global Scope Eloquent (`BelongsToOrganization`), Policies Laravel, middleware de résolution de contexte (`ResolveOrganizationContext`), middleware de vérification de statut (`EnsureOrganizationIsActive`).
6. Les fichiers sont isolés logiquement par organisation (`organizations/{id}/...`).
7. Tout nouveau module doit inclure un test d'isolation inter-organisation avant d'être considéré comme terminé.

## 6. RBAC (modèle définitif)

### 6.1 Niveau organisation

3 rôles fixes stockés comme `enum` sur `organization_members.role` — **pas de table `roles`/`permissions` générique en V1** :

| Rôle       | Responsabilité                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------- |
| `owner`    | Gestion complète de l'organisation ; au moins un owner actif obligatoire                                   |
| `manager`  | Clients, contrats, planning, employés, rapports, factures                                                  |
| `employee` | Ses missions, checklists, rapports, photos ; pas de données financières globales, pas de gestion des rôles |

Implémentation : Laravel **Policies** par ressource (`CustomerPolicy`, `AppointmentPolicy`, `InvoicePolicy`, etc.), pas de package de permissions générique (Spatie) en V1 — complexité non justifiée par 3 rôles fixes.

### 6.2 Niveau plateforme

Un rôle **Super Admin**, entièrement séparé du RBAC organisationnel (guard d'authentification distinct, table distincte). Gère les organisations (activation/suspension) et les incidents techniques — n'a pas vocation à consulter les données métier des organisations sauf cas de support exceptionnel et journalisé.

### 6.3 Évolution différée (V2+)

Rôles additionnels (Admin, Agent, Technician, Accountant, Viewer, Customer/portail client) et table `permissions` granulaire : introduits **uniquement** quand une fonctionnalité concrète le justifie, jamais par anticipation.

## 7. Organisation du backend Laravel

```
app/
├── Actions/            (opérations métier unitaires)
├── Enums/               (RoleEnum, AppointmentStatus, InvoiceStatus, ...)
├── Http/
│   ├── Controllers/
│   ├── Middleware/      (ResolveOrganizationContext, EnsureOrganizationIsActive)
│   └── Requests/
├── Models/
├── Policies/
├── Services/
└── Support/

resources/js/
├── components/
├── layouts/
├── pages/
│   ├── Dashboard/ Customers/ Employees/ Appointments/ Contracts/ Reports/ Invoices/
├── hooks/
├── types/
└── lib/

database/
├── migrations/
├── factories/
└── seeders/

tests/
├── Feature/
└── Unit/
```

## 8. Authentification et sécurité

- Laravel Sanctum, mode cookie/session (HttpOnly, Secure en production, SameSite adapté) pour l'app Inertia first-party.
- Mots de passe hachés (bcrypt, `BCRYPT_ROUNDS=12` minimum).
- CSRF activé pour tous les formulaires.
- Limitation des tentatives de connexion.
- HTTPS obligatoire en production.
- Journalisation des actions sensibles (`activity_logs`), sans jamais enregistrer de mots de passe ou secrets.
- Aucune confirmation de paiement (V3+) ne sera jamais considérée fiable uniquement parce qu'elle provient du navigateur — vérification de signature de webhook obligatoire le jour où ce module sera implémenté.

## 9. PWA

- Web App Manifest + Service Worker.
- Stratégie de cache : _Cache First_ pour les ressources statiques, _Network First_ pour les données métier (dashboard, listes), _Network Only_ pour les opérations sensibles (connexion, déconnexion, paramètres).
- Mode hors-ligne V1 : page hors-ligne, cache des ressources statiques uniquement. Aucune donnée privée ou financière n'est mise en cache. La consultation hors-ligne de données métier et la synchronisation différée sont V2+.

## 10. Tests

- Pest pour les tests backend (unitaires, fonctionnels).
- Tests d'isolation multi-tenant obligatoires avant qu'un module soit considéré terminé.
- Tests de permissions (owner/manager/employee) sur chaque endpoint sensible.

## 11. Déploiement (cible, non immédiat)

Linux + Nginx + HTTPS + PostgreSQL + queue worker (driver database) + scheduler + sauvegardes. CI/CD (GitHub Actions) différé à la phase de stabilisation (Phase 10 de `IMPLEMENTATION_ROADMAP.md`), pas nécessaire pour le développement initial en solo.

## 12. Évolutivité

Les paliers V2/V3 (devis, paiements en ligne, abonnements SaaS, super-admin, intégrations externes) s'ajoutent comme modules supplémentaires au sein du même monolithe modulaire, sans migration d'architecture. Une séparation en services distincts ne sera envisagée que si des contraintes réelles et mesurées de performance ou d'organisation l'exigent — pas par anticipation.
