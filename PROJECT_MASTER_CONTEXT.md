# PROJECT MASTER CONTEXT — ServiceFlow

> Document de pilotage destiné à tout agent IA (Claude Code, Copilot, etc.) intervenant sur ce dépôt. Résume l'essentiel ; les détails font foi dans `documentation/`.

## 1. Qu'est-ce que ServiceFlow ?

SaaS B2B multi-tenant de gestion d'opérations pour petites entreprises de services, démarrant par une spécialisation unique : **les entreprises de nettoyage professionnel**. Objectif V1 : remplacer Excel/WhatsApp/cahiers papier pour gérer clients, contrats, planning, interventions, employés, rapports de réalisation et facturation (suivi manuel).

Détails complets : `documentation/00_PRODUCT_VISION.md` et `documentation/01_MVP_SPECIFICATIONS.md`.

## 2. Décisions architecturales définitives (ne pas rouvrir sans validation explicite)

| Sujet                                                         | Décision                                                                                                                                                                                                               |
| ------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Backend                                                       | Laravel 13, PHP 8.3+                                                                                                                                                                                                   |
| Frontend                                                      | React 19 + TypeScript + Inertia.js 3 + Tailwind CSS 4 + shadcn/ui                                                                                                                                                      |
| Base de données                                               | PostgreSQL 16+                                                                                                                                                                                                         |
| Authentification                                              | Laravel Sanctum (cookie/session pour l'app)                                                                                                                                                                            |
| Architecture                                                  | Monolithe modulaire — pas de microservices                                                                                                                                                                             |
| Multi-tenant                                                  | Base partagée, colonne `organization_id` sur chaque table à portée d'organisation                                                                                                                                      |
| Entité entreprise cliente                                     | `organizations` / `organization_members`                                                                                                                                                                               |
| Entité client final                                           | `customers`                                                                                                                                                                                                            |
| RBAC                                                          | 3 rôles fixes : `owner` / `manager` / `employee` (enum, pas de table permissions en V1) + guard séparé `Super Admin` plateforme                                                                                        |
| Identifiants                                                  | `BIGINT` par défaut (pas d'UUID sauf besoin public explicite)                                                                                                                                                          |
| Paiements en ligne                                            | Différés en V3+ (suivi manuel uniquement en V1)                                                                                                                                                                        |
| Facturation SaaS (abonnement des organisations à ServiceFlow) | Différée en V3+ dans son principe ; un scaffolding Paddle minimal a été implémenté par autorisation explicite hors séquence (« Mission Paddle » — voir `IMPLEMENTATION_ROADMAP.md`), jamais validé avec un compte réel |
| Langue de la page publique (landing page) | **Français**, langue par défaut — décision définitive du 2026-12-27, motivée par une clientèle francophone. Ceci **annule et remplace** le retour à l'anglais du 2026-12-24 (qui ne corrigeait qu'une mauvaise consigne initiale, jamais un choix produit délibéré sur la langue par défaut). L'anglais reste disponible dans le code comme option secondaire future (`landingTranslations.en` dans `resources/js/data/landing-translations.ts`, jamais supprimé), mais ne redevient jamais la langue par défaut sans nouvelle validation explicite du porteur du projet — ne pas répéter le revirement du 24 décembre. Le reste de l'application authentifiée (tableau de bord, espace client, etc.) n'est pas concerné par cette décision et reste en anglais sauf demande explicite séparée. |

Détails et justification complète de chaque décision : `documentation/02_TECHNICAL_ARCHITECTURE.md`.

## 3. Périmètre MVP V1 — ce qui est dans le scope actuel

Dashboard, Customers, Contrats/Services (avec récurrence), Planning/Interventions, Employés, Checklists & Rapports (photos), Factures (suivi manuel), Notifications internes, PWA basique.

**Explicitement hors-scope tant qu'aucune validation n'a eu lieu :** paiement en ligne, comptabilité complète, app mobile native, IA, extension ERP (stock/fournisseurs/achats/RH/projets), automatisation workflow no-code, API publique, multi-établissements, portail client.

Détail complet : `documentation/01_MVP_SPECIFICATIONS.md` section 3.

## 4. Organisation de la documentation

```
documentation/
├── 00_PRODUCT_VISION.md
├── 01_MVP_SPECIFICATIONS.md
├── 02_TECHNICAL_ARCHITECTURE.md
├── 03_DATABASE_SCHEMA.md                              [V1 — schéma de référence, fait foi en cas de doute]
├── 04_SECURITY_AND_PERMISSIONS.md                     [V1 — cœur bloquant]
├── 05_API_SPECIFICATIONS.md                           [V1 routes internes · V2+ API publique]
├── 06_BUSINESS_LOGIC.md                                [V1]
├── 07_UI_UX_SPECIFICATIONS.md                          [V1]
├── 08_TESTING_AND_QA.md                                [V1, transversal]
├── 09_DEPLOYMENT_AND_DEVOPS.md                         [V1, CI/CD avancé différé]
├── 10_INTEGRATIONS_AND_EXTERNAL_SERVICES.md            [V3+ paiements/Mobile Money · V2 email simple possible]
├── 11_SUBSCRIPTION_AND_SAAS_BILLING.md                 [V3+]
├── 12_SUPER_ADMIN_AND_PLATFORM_MANAGEMENT.md           [V3+]
├── 13_ONBOARDING_AND_COMPANY_REGISTRATION.md           [V1 simplifié · multi-sites différé V2+]
├── 14_NOTIFICATION_AND_COMMUNICATION.md                [V1 canal interne · email/SMS/push V2+]
├── 15_ADMINISTRATION_SETTINGS_AND_CONFIGURATION.md     [V2+ · paramètres de base inclus en V1]
├── 16_SEARCH_AND_FILTERING.md                          [V2+]
├── 17_ACTIVITY_LOG_AND_AUDIT_TRAIL.md                  [V1 minimal · audit avancé V2+]
├── 18_FILE_STORAGE_AND_DOCUMENT_MANAGEMENT.md          [V1 — cœur, photos de rapport]
├── 19_IMPORT_EXPORT_AND_DATA_TRANSFER.md               [V2+]
├── 20_AUTOMATION_WORKFLOW_ENGINE.md                    [Hors-scope sauf pivot validé]
├── 21_CUSTOMER_SUPPORT_AND_HELPDESK.md                 [V3+ — document incomplet/brouillon]
└── archive/                                            [versions rejetées/dupliquées, traçabilité uniquement]
```

**Chaque document a sa propre portée réelle — ne jamais présumer qu'un numéro élevé signifie automatiquement V2/V3+.** Notamment, `13`, `14`, `17` et `18` contiennent du périmètre V1 malgré leur position dans la liste. La portée exacte de chaque document est indiquée dans son propre bandeau « Portée » en en-tête — cette table n'est qu'un résumé, se référer au document lui-même en cas de doute.

Chaque document 04 à 21 porte un bandeau « Portée » (V1/V2/V3+/hors-scope) et une « Note d'harmonisation » signalant les corrections de nommage appliquées par rapport à sa source originale. **En cas de contradiction entre un document 04-21 et `03_DATABASE_SCHEMA.md` ou `02_TECHNICAL_ARCHITECTURE.md`, ces deux derniers font foi.**

## 5. Règles de collaboration

Voir `DEVELOPMENT_RULES.md` pour les règles détaillées. Résumé : ne jamais développer une fonctionnalité sans consulter la spécification correspondante ; ne jamais introduire une table/colonne hors du schéma `03_DATABASE_SCHEMA.md` sans validation ; ne jamais construire un module marqué V2/V3+/hors-scope sans validation explicite préalable ; isolation multi-tenant vérifiée côté serveur sur toute fonctionnalité touchant des données d'organisation.

## 6. Ordre de développement

Voir `IMPLEMENTATION_ROADMAP.md`.
