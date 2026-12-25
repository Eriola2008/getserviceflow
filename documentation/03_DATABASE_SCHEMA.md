# 03 — DATABASE SCHEMA

> **Portée :** Schéma de référence **unique et définitif**. Les tables marquées `[V1]` sont à créer dès le MVP. Les tables marquées `[V2]`/`[V3+]` sont documentées mais **ne doivent pas être migrées avant** que le palier correspondant soit validé (voir `01_MVP_SPECIFICATIONS.md`).
>
> **Statut :** Remplace et annule les schémas concurrents trouvés dans la documentation source :
>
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
- **Suppression :** `deleted_at` (soft delete) sur toute table avec historique financier ou métier significatif (`customers`, `services`, `contracts`, `appointments`, `invoices`) ; suppression physique directe pour les tables techniques sans valeur historique.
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
  id, organization_id (FK), name, description, unit, default_price, default_tax_rate, currency,
  estimated_duration_minutes, is_active, timestamps, deleted_at

contracts
  id, organization_id (FK), customer_id (FK), service_id (FK), title,
  unit_price, tax_rate, currency,
  status (active|paused|ended|cancelled), start_date, end_date (nullable), notes,
  timestamps, deleted_at

contract_schedules
  id, organization_id (FK), contract_id (FK), frequency (once|daily|weekly|monthly),
  recurrence_rule (JSONB), start_date, end_date (nullable), start_time, is_active, timestamps
```

> **Décision Phase 6, point 1 (adresses clients) :** pas de colonne `address_id` sur `contracts`. Un contrat est associé directement au client (`customer_id`), sans adresse d'intervention distincte en V1 — cohérent avec l'absence de `customer_addresses` (décision Phase 4, non réintroduite ici). À réintroduire uniquement si un besoin multi-site est confirmé (V2+, jamais par anticipation — `DEVELOPMENT_RULES.md` règle 14).
>
> **Décision Phase 6, point 4 (prix contractuel) :** `contracts.unit_price`, `contracts.tax_rate` et `contracts.currency` sont des valeurs **propres au contrat**. À la création, ils sont pré-remplis depuis `services.default_price`/`default_tax_rate`/`currency` par commodité de saisie, puis totalement indépendants du catalogue. Une modification ultérieure de `services.default_price`/`default_tax_rate`/`currency` ne modifie jamais un contrat existant ; ces colonnes de `services` ne servent que de valeurs par défaut pour un **nouveau** contrat. Détail des règles : `06_BUSINESS_LOGIC.md` §6.5.
>
> **Décision Phase 6, point A (devise des services) :** `services.currency` (`CHAR(3)`, ISO 4217) est pré-remplie depuis `organizations.currency` à la création d'un service, modifiable (une organisation peut, de façon rare, cataloguer un service dans une autre devise que la sienne — aucune contrainte ne l'interdit). `contracts.currency` est pré-remplie depuis `services.currency` au moment de la création du contrat, puis indépendante au même titre que `unit_price`/`tax_rate` : une modification ultérieure de `services.currency` n'affecte aucun contrat existant. **Aucune conversion monétaire automatique n'est jamais effectuée** : si un contrat est enregistré dans une devise différente de celle du service, les montants numériques restent ceux saisis par l'utilisateur, sans recalcul — la cohérence entre devise et montant reste sous la responsabilité de l'utilisateur. Détail des règles : `06_BUSINESS_LOGIC.md` §6.5.
>
> **Décision Phase 6, point 2 (récurrence) :** structure stricte de `recurrence_rule` selon `frequency`, validée côté serveur (détail complet et règles de validation : `06_BUSINESS_LOGIC.md` §6.7) :
>
> ```jsonc
> // frequency = once
> { "date": "2026-03-15" }
>
> // frequency = daily
> { "interval": 1 }
>
> // frequency = weekly
> { "interval": 1, "days_of_week": [1, 3, 5] }   // ISO-8601 : 1 = lundi ... 7 = dimanche
>
> // frequency = monthly
> { "interval": 1, "day_of_month": 31 }
> ```
>
> Aucune clé additionnelle n'est acceptée. `interval` est un entier ≥ 1 (défaut 1 si omis). Pour `monthly`, si le mois cible ne comporte pas `day_of_month`, l'intervention est générée le **dernier jour disponible du mois** (règle fixe, non configurable en V1, validée explicitement) — ex. une règle fixée au 31 devient le 30 avril, ou le 28 (ou 29 en année bissextile) en février. `contract_schedules.start_time` est une heure locale : aucune colonne de fuseau horaire dédiée, le fuseau appliqué est celui d'`organizations.timezone` (cohérent avec la convention « Dates » ci-dessus). `contract_schedules.start_date` ne peut jamais précéder `contracts.start_date` ; `contract_schedules.end_date`, si définie, ne peut jamais dépasser `contracts.end_date` (si celui-ci est défini) et doit être ≥ `start_date`.
>
> **Décision Phase 6, point 5 (statuts) :** transitions autorisées et conséquences de chacune : `06_BUSINESS_LOGIC.md` §6.6. `ended` et `cancelled` sont terminaux (aucune transition sortante).
>
> **Décision Phase 6, point 6 (désactivation d'un service) :** `services.is_active = false` uniquement — aucune suppression physique depuis l'interface. Un service inactif reste référencé par ses contrats existants (`contracts.service_id` conserve son intégrité, aucune donnée contractuelle historique perdue) mais ne peut plus être sélectionné à la création d'un **nouveau** contrat.
>
> **Décision Phase 6, point 7 (limites de la phase) :** cette section ne couvre que le catalogue, les contrats et la définition des règles de récurrence. **Aucune génération d'intervention n'a lieu en Phase 6** — `contract_schedules` ne fait que stocker la règle ; la génération effective d'`appointments` relève exclusivement de la Phase 7 (voir §6 ci-dessous et `IMPLEMENTATION_ROADMAP.md`).
>
> Règle métier (inchangée) : les règles de récurrence (`contract_schedules`) sont stockées séparément des interventions déjà générées (`appointments`). Modifier une règle ne modifie jamais rétroactivement les interventions déjà créées.

## 6. `[V1]` Planning et interventions

> **Décision Phase 7.1 (autorisation explicite du 2026-12-15, suite à un audit lecture seule du parcours employé) :** ajout additif de `started_at`/`completed_at` sur `appointments` (heures RÉELLES, fixées côté serveur par `StartAppointment`/`CompleteAppointment` — distinctes de `scheduled_start_at`/`scheduled_end_at`, jamais modifiées par celles-ci). Ajout de la table `appointment_photos` (ci-dessous), rattachant les photos directement à l'intervention plutôt qu'à un `appointment_report` comme le prévoit §7 — un besoin opérationnel immédiat (upload terrain dès l'exécution d'une intervention, avant tout rapport) a précédé la Phase 8 ; cette table sera réutilisée telle quelle par `appointment_reports`/Phase 8 plutôt que dupliquée sous `report_photos`.

```
appointments
  id, organization_id (FK), customer_id (FK), contract_id (FK nullable), service_id (FK),
  address_id (FK nullable), title, description,
  scheduled_start_at, scheduled_end_at, started_at (nullable), completed_at (nullable),
  status (scheduled|confirmed|in_progress|completed|cancelled|no_show),
  cancellation_reason, created_by (FK users), timestamps, deleted_at

appointment_assignments
  id, organization_id (FK), appointment_id (FK), organization_member_id (FK), assigned_at, created_at
  UNIQUE(appointment_id, organization_member_id)

appointment_status_history
  id, organization_id (FK), appointment_id (FK), old_status, new_status, changed_by (FK users),
  comment, created_at

appointment_photos                                            -- [Phase 7.1 ; appointment_report_id ajouté en Phase 8]
  id, organization_id (FK), appointment_id (FK), appointment_report_id (FK nullable),
  uploaded_by (FK users nullable), disk, path, original_filename, mime_type, size_bytes, created_at
```

**Statut unique de référence pour `appointments.status`** (remplace les 2 cycles de vie concurrents trouvés dans la documentation source) :
`scheduled → confirmed → in_progress → completed`, avec embranchements possibles vers `cancelled` ou `no_show` depuis `scheduled`/`confirmed`. Une fois `completed`, aucune transition retour n'est autorisée sans passer par un processus de correction tracé.

## 7. `[V1]` Checklists et rapports

> **Décisions Phase 8 (autorisation explicite du 2026-12-15, consolidant l'audit lecture seule de Phase 8 préalable) :**
>
> **Décision A — Réponses binaires.** Chaque élément de checklist (`checklist_items`) n'admet qu'une réponse booléenne : `true` = vérifié et conforme, `false` = vérifié et non conforme. Aucune réponse textuelle ni à choix multiples en V1. `checklist_answers` (JSONB) est un tableau d'objets `{checklist_item_id, checked, comment}` (`comment` optionnel, jamais de clé supplémentaire). Validée côté serveur par une Rule dédiée (`App\Rules\ValidChecklistAnswers`) vérifiant : structure du tableau, appartenance de chaque `checklist_item_id` à l'organisation **et** à la checklist désignée, absence de doublon, type strict du booléen, et exhaustivité (une réponse — ni plus, ni moins — par élément actif de la checklist utilisée).
>
> **Décision B — Rapports append-only.** `appointment_reports` n'admet ni `UPDATE` ni `DELETE` depuis l'application une fois créé (aucune route ne les expose). Plusieurs rapports peuvent exister pour la même intervention (pas de `UNIQUE(appointment_id)`). Une correction crée un nouveau rapport référençant l'ancien via `corrects_report_id` (FK composite auto-référencée, nullable). Les anciens rapports restent lisibles indéfiniment — jamais écrasés, jamais supprimés.
>
> **Décision C — Historique des checklists.** `appointment_reports` porte `checklist_id` (nullable — un rapport peut être soumis sans checklist, notes/photos seules), `checklist_snapshot` (JSONB, copie figée de `{id, label, position}` de chaque élément actif de la checklist au moment de la soumission) et `checklist_answers`. Le snapshot garantit qu'une modification ou désactivation ultérieure de la checklist (`is_active = false`) ne rend jamais un ancien rapport illisible : l'affichage d'un rapport relit toujours `checklist_snapshot`, jamais `checklist_items` en direct.
>
> **Décision D — Photos.** Aucune table `report_photos` ni table de fichiers polymorphique. `appointment_photos` (Phase 7.1) reçoit une colonne additive `appointment_report_id` (nullable, FK composite vers `appointment_reports`, `nullOnDelete` — cohérent avec la conservation des photos même si un rapport venait à disparaître). Les photos déjà existantes (`appointment_report_id` NULL) restent valides et inchangées ; le rattachement à un rapport est optionnel et se fait au moment de la soumission.

```
checklists
  id, organization_id (FK), service_id (FK nullable), name, is_active, timestamps
  UNIQUE(organization_id, id)

checklist_items
  id, organization_id (FK), checklist_id (FK), label, position, timestamps

appointment_reports
  id, organization_id (FK), appointment_id (FK), checklist_id (FK nullable),
  corrects_report_id (FK nullable, auto-référencée), submitted_by (FK users), notes,
  checklist_snapshot (JSONB nullable), checklist_answers (JSONB nullable),
  submitted_at, created_at
  UNIQUE(organization_id, id)
```

`report_photos` n'existe pas (voir Décision D ci-dessus) : les photos de rapport sont les mêmes lignes `appointment_photos` que celles de l'intervention (§6), simplement rattachées via `appointment_photos.appointment_report_id` lorsqu'un rapport les référence.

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

> **Décision Phase 9 (autorisation explicite, consolidant l'audit documentaire préalable) — résolution d'une contradiction de statuts :** `06_BUSINESS_LOGIC.md` §10.1 liste un statut `partially_paid` absent de l'énumération ci-dessus (qui porte en revanche `sent`, absent de §10.1). Même précédence déjà appliquée pour `appointments.status` en Phase 7 (`PROJECT_MASTER_CONTEXT.md` §4, schéma prioritaire sur 04-21) : l'énumération stockée ci-dessus fait foi. « Partiellement payée » devient un indicateur **calculé** (comme `overdue`), dérivé de `SUM(payments.amount)` comparé à `total_amount`, jamais une valeur stockée dans `invoices.status`. `status` ne passe à `paid` que lorsque ce cumul atteint `total_amount` (transition automatique déclenchée par l'enregistrement du paiement qui complète le solde, jamais un bouton « marquer payée » manuel).
>
> **Décision Phase 9 — hors périmètre V1, confirmé par absence de support schéma (même principe que `payment_allocations` ci-dessus) :** remboursements (`07_UI_UX_SPECIFICATIONS.md` §12.4, aucune colonne `refunded_amount`/statut de remboursement nulle part) ; génération de PDF (§11.3/§11.4, aucune bibliothèque PDF déjà installée) ; remises sur ligne de facture (§11.2 « Remises », aucune colonne `discount` sur `invoice_items`) ; facture rectificative/avoir (§10.6, aucune table dédiée). Seule la transition `cancelled` existe comme procédure d'annulation documentée au niveau schéma.
>
> **Note V2+ :** la table `quotes`/`quote_items` (devis) documentée dans les sources n'est pas incluse en V1 (voir `01_MVP_SPECIFICATIONS.md` §3). Si activée en V2, `invoices.quote_id` sera ajouté sans migration destructive. Par voie de conséquence, aucune facture ne peut être créée « à partir d'un devis accepté » (`06_BUSINESS_LOGIC.md` §10.2) en V1 — uniquement manuellement, ou en référence optionnelle à un rendez-vous/contrat existant.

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

> **Écart signalé (`DEVELOPMENT_RULES.md` règle 23) :** un scaffolding Paddle a été implémenté hors séquence, par autorisation explicite (« Mission Paddle », voir `IMPLEMENTATION_ROADMAP.md`), avant que ce palier V3+ soit activé par le pilote. Le schéma réellement créé diverge volontairement de celui ci-dessous : une seule table `subscriptions` (`organization_id` unique, `paddle_subscription_id`/`paddle_customer_id`/`status` dont les valeurs sont `none|active|past_due|paused|canceled` — ni `trialing` ni `expired`, aucun essai gratuit géré par ServiceFlow — `price_id`, `current_period_end`, **aucun montant/devise stocké**) et `paddle_webhook_events` (déduplication). Pas de table `plans` (un seul plan implicite via `config('paddle.price_id')`), pas de `subscription_payments` (Paddle reste l'unique registre des paiements ; aucune donnée financière dupliquée côté ServiceFlow). Ce schéma ci-dessous reste la référence si ce palier est un jour activé pleinement ; il n'a pas été suivi tel quel pour ce scaffolding minimal.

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

**Contraintes Phase 6 (explicitement requises avant migration — correction de la vérification de réutilisation du patron multi-tenant Phase 4) :**

`customers (organization_id, id)` porte déjà `UNIQUE(organization_id, id)` depuis la Phase 4 (migration `2026_12_13_120000_create_customers_table.php`) — table cible déjà prête, aucune action requise dessus. `services` et `contracts` doivent recevoir la même contrainte avant de pouvoir servir de cible à une FK composite :

```sql
ALTER TABLE services
ADD CONSTRAINT services_organization_id_id_unique
UNIQUE (organization_id, id);

ALTER TABLE contracts
ADD CONSTRAINT contracts_organization_id_id_unique
UNIQUE (organization_id, id);

ALTER TABLE contracts
ADD CONSTRAINT contracts_customer_organization_fk
FOREIGN KEY (organization_id, customer_id)
REFERENCES customers (organization_id, id)
ON DELETE RESTRICT;

ALTER TABLE contracts
ADD CONSTRAINT contracts_service_organization_fk
FOREIGN KEY (organization_id, service_id)
REFERENCES services (organization_id, id)
ON DELETE RESTRICT;

ALTER TABLE contract_schedules
ADD CONSTRAINT contract_schedules_contract_organization_fk
FOREIGN KEY (organization_id, contract_id)
REFERENCES contracts (organization_id, id)
ON DELETE CASCADE;
```

Justification des clauses `ON DELETE` (conservation historique) :

- `contracts → customers` et `contracts → services` : `RESTRICT` — aucun client ni service ne peut être supprimé physiquement tant qu'un contrat le référence. Cohérent avec l'absence de suppression physique déjà établie pour `customers` (Phase 4) et pour `services` (`06_BUSINESS_LOGIC.md` §6.3) : ni l'un ni l'autre n'est jamais réellement supprimé depuis l'interface (seuls l'archivage et la désactivation existent), cette contrainte est donc une garantie défensive au niveau base, jamais sollicitée en usage normal.
- `contract_schedules → contracts` : `CASCADE` — une règle de récurrence n'a aucune existence indépendante de son contrat, contrairement à la relation contrat/client ou contrat/service qui relie deux ressources métier autonomes. Si un contrat était un jour supprimé physiquement, ses règles de récurrence doivent disparaître avec lui.

Noms de contraintes alignés sur la convention déjà utilisée en `02_TECHNICAL_ARCHITECTURE.md` §5.2 : `{table}_organization_id_id_unique` pour les clés uniques, `{table}_{ressource}_organization_fk` pour les clés étrangères composites.

Compatibilité PostgreSQL : une clé étrangère composite ne peut référencer que des colonnes couvertes par une contrainte `UNIQUE`/`PRIMARY KEY` correspondante — d'où la nécessité des deux premières contraintes avant les trois suivantes. PostgreSQL 16+ supporte nativement les clés étrangères multi-colonnes, sans limitation particulière.

## 16. Tests obligatoires de ce schéma

- Isolation : un `organization_member` de l'organisation A ne doit jamais pouvoir lire/écrire une ligne dont `organization_id` ≠ son organisation active, y compris via une tentative de contournement par identifiant direct.
- Transition de statut : vérifier que `appointments.status` et `invoices.status` suivent strictement les machines d'état définies en sections 6 et 8.
- Contraintes financières : `invoices.total_amount` cohérent avec la somme de `invoice_items.line_total` ; `payments.amount` ne doit jamais dépasser le solde restant dû de la facture associée.
