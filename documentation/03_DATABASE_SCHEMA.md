# 03 — DATABASE SCHEMA

> **Portée :** Schéma de référence **unique et définitif**. Les tables marquées `[V1]` sont à créer dès le MVP. Les tables marquées `[V2]`/`[V3+]` sont documentées mais **ne doivent pas être migrées avant** que le palier correspondant soit validé (voir `01_MVP_SPECIFICATIONS.md`).
>
> **Statut :** Remplace et annule les schémas concurrents trouvés dans la documentation source :
> - Schéma original le plus proche (base de ce document, corrigé) : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md` (document source 08)
> - Schéma ERP rejeté : `archive/08_DATABASE_SCHEMA_erp_scope_rejected.md` (document source 21 — stock/fournisseurs/achats/RH/projets, hors-scope)
>
> **Corrections appliquées par rapport à la version source :** SGBD MySQL → **PostgreSQL 16+** ; identifiants UUID → **BIGINT par défaut** (UUID réservé aux cas listés en note) ; RBAC à 6 rôles + tables `roles`/`permissions`/`role_permissions`/`member_roles` → **enum `role` à 3 valeurs sur `organization_members`** (voir `02_TECHNICAL_ARCHITECTURE.md` section 6) ; authentification « sessions sans Sanctum » → **Sanctum**.

---

## 1. Conventions techniques

- **SGBD :** PostgreSQL 16+.
- **Identifiants :** `BIGINT` auto-incrémenté (`bigserial`) par défaut pour toutes les tables. **Exception UUID** : uniquement pour une ressource destinée à être consultée publiquement sans compte (ex. un lien de facture partagé en V2+) — aucune table du MVP V1 n'a besoin d'UUID.
- **Colonne de tenant :** `organization_id` (`BIGINT`, `FOREIGN KEY → organizations.id`) sur toute table à portée d'organisation.
- **Montants :** `NUMERIC(12,2)` + colonne `currency CHAR(3)` (ISO 4217) explicite sur chaque table financière.
- **Dates :** `TIMESTAMPTZ`, stockées en UTC ; affichage converti selon `organizations.timezone`.
- **Statuts :** colonnes `VARCHAR` contraintes par `CHECK` ou enum PostgreSQL natif — une seule liste de valeurs par statut, définie ci-dessous, qui fait foi en cas de divergence avec d'autres documents.
- **Suppression :** `deleted_at` (soft delete) sur toute table avec historique financier ou métier significatif (`customers`, `contracts`, `appointments`, `invoices`) ; suppression physique directe pour les tables techniques sans valeur historique.
- **Colonnes communes :** `id`, `organization_id` (sauf tables globales), `created_at`, `updated_at`, `deleted_at` (si applicable).

## 2. `[V1]` Authentification et utilisateurs

```
users
  id, name, email (unique), email_verified_at, password, remember_token, timestamps

password_reset_tokens
  email (PK), token, created_at

sessions
  id (PK), user_id (FK nullable), ip_address, user_agent, payload, last_activity

personal_access_tokens        -- fourni par Sanctum, nécessaire dès V2+ (API publique)
  id, tokenable_type, tokenable_id, name, token, abilities, last_used_at, expires_at, timestamps
```

## 3. `[V1]` Organisations et multi-tenant

```
organizations
  id, name, slug (unique), legal_name, email, phone, address, city, postal_code,
  country_code, currency, timezone, status (active|suspended|archived),
  timestamps, deleted_at

organization_members
  id, organization_id (FK), user_id (FK), role (enum: owner|manager|employee),
  job_title, status (invited|active|suspended|removed), joined_at, timestamps
  UNIQUE(organization_id, user_id)

organization_settings
  id, organization_id (FK), setting_key, setting_value (JSONB), timestamps
  UNIQUE(organization_id, setting_key)

organization_invitations        -- [V1 ajouté Phase 8 : architecture d'invitation dédiée (Option B)]
  id, organization_id (FK), email, role (enum: manager|employee), invited_by (FK users),
  token_hash, status (pending|accepted|revoked|expired), expires_at,
  accepted_at (nullable), accepted_by (FK users, nullable), timestamps
  UNIQUE partiel (organization_id, lower(email)) WHERE status = 'pending'
```

**Règles de conception de `organization_invitations` :**
- `role` exclut volontairement `owner` par contrainte `CHECK` : aucune invitation ne peut créer de propriétaire — seul `02_TECHNICAL_ARCHITECTURE.md` §6.1 (attribution OWNER au premier utilisateur créateur) permet ce rôle.
- Le token n'est **jamais stocké en clair** : seul `token_hash` (SHA-256) est persisté. Le token en clair n'existe que dans l'e-mail envoyé, une seule fois.
- L'index unique partiel empêche deux invitations `pending` simultanées pour la même adresse e-mail (normalisée en minuscules) au sein d'une même organisation — une nouvelle tentative doit réutiliser/réémettre l'invitation existante plutôt que d'en créer une seconde.
- Aucune ligne `organization_members` n'est créée à l'invitation : elle n'est créée qu'à l'**acceptation**, directement avec `status = active`. La valeur `invited` du `CHECK` sur `organization_members.status` (ci-dessus) est conservée pour compatibilité future mais n'est plus utilisée par ce flux.
- La recherche d'une invitation par token lors de l'acceptation s'effectue **hors contexte tenant classique** (la personne qui accepte n'a pas encore d'appartenance) via l'échappatoire système documentée en `02_TECHNICAL_ARCHITECTURE.md` §5.2, jamais par un contournement ad hoc du scope.

> Note RBAC : pas de table `roles`/`permissions`/`role_permissions` en V1 (voir `02_TECHNICAL_ARCHITECTURE.md` §6.3). Un **Super Admin** plateforme est géré dans une table séparée, hors du périmètre multi-tenant :
```
platform_admins   -- [V1 minimal requis dès qu'un compte d'exploitation de la plateforme existe]
  id, user_id (FK), status, timestamps
```

## 4. `[V1]` Clients (customers)

```
customers
  id, organization_id (FK), customer_number, name, email, phone, address,
  notes, status (active|archived), created_by (FK users), timestamps, deleted_at
  UNIQUE(organization_id, customer_number)

customer_addresses        -- [V1 si un client a plusieurs sites d'intervention, sinon différable]
  id, organization_id (FK), customer_id (FK), label, address_line_1, address_line_2,
  city, postal_code, country_code, is_default, timestamps

customer_contacts          -- [V2 — différable si un seul contact par client suffit en V1]
  id, organization_id (FK), customer_id (FK), name, position, email, phone,
  is_primary, timestamps
```

## 5. `[V1]` Catalogue de services et contrats

```
services
  id, organization_id (FK), name, description, unit, default_price, default_tax_rate,
  estimated_duration_minutes, is_active, timestamps, deleted_at

contracts
  id, organization_id (FK), customer_id (FK), service_id (FK), title, address_id (FK nullable),
  status (active|paused|ended|cancelled), start_date, end_date (nullable), notes, timestamps, deleted_at

contract_schedules
  id, organization_id (FK), contract_id (FK), frequency (once|daily|weekly|monthly),
  recurrence_rule (JSONB), is_active, timestamps
```

> Règle métier : les règles de récurrence (`contract_schedules`) sont stockées séparément des interventions déjà générées (`appointments`). Modifier une règle ne modifie jamais rétroactivement les interventions déjà créées.

## 6. `[V1]` Planning et interventions

```
appointments
  id, organization_id (FK), customer_id (FK), contract_id (FK nullable), service_id (FK),
  address_id (FK nullable), title, description,
  scheduled_start_at, scheduled_end_at,
  status (scheduled|confirmed|in_progress|completed|cancelled|no_show),
  cancellation_reason, created_by (FK users), timestamps, deleted_at

appointment_assignments
  id, organization_id (FK), appointment_id (FK), organization_member_id (FK), assigned_at, created_at
  UNIQUE(appointment_id, organization_member_id)

appointment_status_history
  id, organization_id (FK), appointment_id (FK), old_status, new_status, changed_by (FK users),
  comment, created_at
```

**Statut unique de référence pour `appointments.status`** (remplace les 2 cycles de vie concurrents trouvés dans la documentation source) :
`scheduled → confirmed → in_progress → completed`, avec embranchements possibles vers `cancelled` ou `no_show` depuis `scheduled`/`confirmed`. Une fois `completed`, aucune transition retour n'est autorisée sans passer par un processus de correction tracé.

## 7. `[V1]` Checklists et rapports

```
checklists
  id, organization_id (FK), service_id (FK nullable), name, is_active, timestamps

checklist_items
  id, organization_id (FK), checklist_id (FK), label, position, timestamps

appointment_reports
  id, organization_id (FK), appointment_id (FK), submitted_by (FK users), notes,
  checklist_answers (JSONB), submitted_at, timestamps

report_photos
  id, organization_id (FK), appointment_report_id (FK), file_id (FK), position, created_at
```

## 8. `[V1]` Facturation (suivi manuel, pas de paiement en ligne)

```
invoices
  id, organization_id (FK), customer_id (FK), appointment_id (FK nullable), contract_id (FK nullable),
  invoice_number, status (draft|issued|sent|paid|overdue|cancelled),
  issue_date, due_date, subtotal, tax_amount, total_amount, currency,
  notes, created_by (FK users), issued_at, sent_at, timestamps, deleted_at
  UNIQUE(organization_id, invoice_number)

invoice_items
  id, organization_id (FK), invoice_id (FK), service_id (FK nullable), description,
  quantity, unit_price, tax_rate, line_total, position, timestamps

payments                    -- [V1 : suivi manuel uniquement — pas d'intégration de paiement réelle]
  id, organization_id (FK), customer_id (FK), invoice_id (FK), payment_reference,
  amount, currency, payment_method (cash|bank_transfer|cheque|mobile_money|other),
  paid_at, received_by (FK users), notes, timestamps

document_sequences
  id, organization_id (FK), document_type (invoice), year, current_number, timestamps
  UNIQUE(organization_id, document_type, year)
```

**Statut unique de référence pour `invoices.status`** : `draft → issued → sent → paid`, avec `overdue` calculé dynamiquement (jamais stocké en dur) quand `due_date < now()` et statut ≠ `paid`/`cancelled`. `cancelled` accessible depuis tout statut avant `paid`.

> **Note V2+ :** la table `quotes`/`quote_items` (devis) documentée dans les sources n'est pas incluse en V1 (voir `01_MVP_SPECIFICATIONS.md` §3). Si activée en V2, `invoices.quote_id` sera ajouté sans migration destructive.

> **Décision documentée (correction Phase 4, audit Phase 3 §9 point 8) — absence de `payment_allocations` en V1 :** le schéma source original prévoyait une table `payment_allocations` permettant de répartir un même paiement sur plusieurs factures (relation N:N `payments` ↔ `invoices`). Cette table est **volontairement absente du périmètre V1** : le modèle retenu associe chaque `payment` à une seule `invoice` via `payments.invoice_id`, ce qui couvre le cas d'usage réel du MVP (un responsable enregistre un règlement reçu pour une facture donnée). C'est une simplification délibérée, cohérente avec le principe « pas de code inutile » (`01_MVP_SPECIFICATIONS.md` §4) — pas un oubli. **Si le pilote confirme un besoin réel de règlements groupés** (un client réglant plusieurs factures en une seule fois), la gestion avancée de répartition (réintroduction de `payment_allocations`, `payments.invoice_id` devenant nullable) sera étudiée en V2, sans remise en cause du reste du schéma V1.

## 9. `[V1]` Fichiers

```
files
  id, organization_id (FK), uploaded_by (FK users), disk, path, original_name,
  mime_type, size_bytes, checksum_sha256, visibility (private), created_at, deleted_at

file_attachments
  id, organization_id (FK), file_id (FK), attachable_type, attachable_id, created_at
```

Règle : aucune URL publique permanente. Accès via endpoint authentifié ou URL signée temporaire.

## 10. `[V1]` Notifications et journal d'activité

```
notifications                 -- canal interne uniquement en V1
  id, organization_id (FK), type, notifiable_type, notifiable_id, data (JSONB), read_at, timestamps

activity_logs
  id, organization_id (FK), user_id (FK nullable), action, subject_type, subject_id,
  description, properties (JSONB), ip_address, created_at
```

> Note : `audit_logs` (doublon trouvé dans la documentation source) est écarté — `activity_logs` est la table unique de référence.

## 11. `[V2]` Devis

```
quotes
  id, organization_id (FK), customer_id (FK), quote_number, status (draft|sent|accepted|rejected|expired|converted),
  issue_date, valid_until, subtotal, tax_amount, total_amount, currency, notes,
  created_by (FK users), timestamps, deleted_at

quote_items
  id, organization_id (FK), quote_id (FK), service_id (FK), description,
  quantity, unit_price, tax_rate, line_total, position, timestamps
```

## 12. `[V3+]` Abonnements SaaS (facturation de la plateforme — différé après le pilote, voir D9)

```
plans
  id, name, slug (unique), price_monthly, price_yearly, currency, trial_days, is_active, timestamps

subscriptions
  id, organization_id (FK), plan_id (FK), status (trialing|active|past_due|paused|cancelled|expired),
  billing_interval (monthly|yearly), amount, currency, trial_ends_at,
  current_period_start, current_period_end, cancelled_at, timestamps

subscription_payments
  id, organization_id (FK), subscription_id (FK), amount, currency, provider,
  provider_reference, status (pending|succeeded|failed|refunded), paid_at, timestamps
```

## 13. `[V3+]` Paiements en ligne (clients finaux — différé, voir D8)

Le schéma `payments` (section 8) prévoit déjà `payment_method = mobile_money` pour ne pas nécessiter de migration destructive le jour où une intégration réelle (FedaPay/KKiaPay/CinetPay/Flutterwave ou équivalent) est ajoutée. Aucune table de webhook/intégration n'est créée avant ce palier.

## 14. Relations essentielles (V1)

```
organizations ─┬─ organization_members ─── users
               ├─ customers ─┬─ customer_addresses / customer_contacts
               │             ├─ contracts ── contract_schedules
               │             ├─ appointments ─┬─ appointment_assignments
               │             │                ├─ appointment_status_history
               │             │                └─ appointment_reports ── report_photos
               │             └─ invoices ── invoice_items
               │                    └─ payments
               ├─ services (référencé par contracts / appointments / invoice_items)
               ├─ files (polymorphique via file_attachments)
               ├─ notifications / activity_logs (transverses)
               └─ checklists ── checklist_items
```

## 15. Index et contraintes minimaux (V1)

- Index sur toute colonne `organization_id` (chaque table tenant-scoped).
- Index composite `(organization_id, status)` sur `appointments` et `invoices` (filtres fréquents).
- Contrainte `UNIQUE(organization_id, customer_number)`, `UNIQUE(organization_id, invoice_number)`.
- Contraintes composites `FOREIGN KEY (organization_id, customer_id) REFERENCES customers (organization_id, id)` sur `appointments`, `invoices`, `contracts` — renforcement de l'isolation au niveau base (voir `02_TECHNICAL_ARCHITECTURE.md` §5.2).

## 16. Tests obligatoires de ce schéma

- Isolation : un `organization_member` de l'organisation A ne doit jamais pouvoir lire/écrire une ligne dont `organization_id` ≠ son organisation active, y compris via une tentative de contournement par identifiant direct.
- Transition de statut : vérifier que `appointments.status` et `invoices.status` suivent strictement les machines d'état définies en sections 6 et 8.
- Contraintes financières : `invoices.total_amount` cohérent avec la somme de `invoice_items.line_total` ; `payments.amount` ne doit jamais dépasser le solde restant dû de la facture associée.
