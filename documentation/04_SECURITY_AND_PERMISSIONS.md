# 04 — SECURITY AND PERMISSIONS

> **Portée :** MVP V1 (cœur bloquant — ce document doit être implémenté avant tout module métier, Phase 2 de `IMPLEMENTATION_ROADMAP.md`).
>
> **Statut :** Document de référence **unique et définitif** pour la sécurité et les autorisations de ServiceFlow. Réécrit intégralement en Phase 4 (correction CRITIQUE de l'audit de Phase 3) pour remplacer l'ancienne matrice à 7 rôles (SUPER_ADMIN/OWNER/ADMIN/MANAGER/AGENT/TECHNICIAN/CUSTOMER), devenue incompatible avec le RBAC unifié décidé en Phase 2 (D5). L'ancienne version est conservée intégralement dans `archive/09_SECURITY_AND_ACCESS_CONTROL_duplicate.md` (et dans la sauvegarde complète `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`) à titre historique uniquement — **elle ne doit plus être consultée comme référence active.**

---

## 1. Principes fondamentaux

1. **Moindre privilège** : chaque rôle n'obtient que les permissions strictement nécessaires à sa fonction.
2. **Refus par défaut** : toute action non explicitement autorisée est refusée.
3. **Isolation multi-tenant absolue** : aucune donnée d'une organisation n'est jamais accessible à un membre d'une autre organisation, quel que soit son rôle.
4. **Vérification côté serveur systématique** : le frontend React/Inertia n'est jamais une protection — toute autorisation est revérifiée par une Policy Laravel à chaque requête.
5. **Séparation stricte des niveaux** : le rôle plateforme (Super Admin) et les rôles organisationnels (Owner/Manager/Employee) ne partagent ni table, ni guard d'authentification, ni logique de permission.
6. **Auditabilité** : toute action sensible (changement de rôle, suppression, accès financier) est journalisée dans `activity_logs`.

## 2. Les trois niveaux d'acteurs de ServiceFlow

ServiceFlow distingue **trois catégories d'acteurs**, à ne jamais confondre :

| Catégorie                      | Qui                                                                    | Où il est défini                              | Portée                                                              |
| ------------------------------ | ---------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------- |
| **Rôles organisationnels**     | Les 3 rôles internes à une organisation cliente                        | `organization_members.role`                   | V1 — section 3                                                      |
| **Super Admin plateforme**     | L'équipe ServiceFlow elle-même, qui exploite la plateforme             | `platform_admins` (table séparée)             | V1 minimal — section 4                                              |
| **Customers (clients finaux)** | Les clients des organisations (ex. les occupants des bureaux nettoyés) | `customers` (fiche de données, pas un compte) | V1 : aucune connexion. Portail client authentifié : V3+ — section 5 |

## 3. Rôles organisationnels V1 (RBAC officiel et définitif)

**Les trois rôles organisationnels officiels de la V1, et les seuls, sont :**

| Rôle (valeur enum) | Nom affiché | Principe                                           |
| ------------------ | ----------- | -------------------------------------------------- |
| `owner`            | Owner       | Propriétaire de l'organisation — autorité complète |
| `manager`          | Manager     | Gestion opérationnelle quotidienne                 |
| `employee`         | Employee    | Exécution des missions assignées                   |

Stockage : `organization_members.role`, colonne `enum` à 3 valeurs — **aucune table `roles`/`permissions`/`role_permissions` séparée en V1** (cohérent avec `03_DATABASE_SCHEMA.md` §3). Un `organization_member` a exactement un rôle à la fois.

**Règles de hiérarchie :**

- Une organisation doit toujours avoir au moins un `owner` actif. Le dernier `owner` ne peut pas être rétrogradé ni désactivé sans qu'un autre `owner` soit désigné au préalable.
- Un `manager` ou un `employee` ne peut jamais s'auto-attribuer un rôle supérieur.
- Seul un `owner` peut attribuer ou modifier le rôle d'un autre membre.

### 3.1 Matrice de permissions V1

Légende : **FULL** (créer/lire/modifier/supprimer dans l'organisation) · **MANAGE** (créer/lire/modifier, suppression restreinte ou absente) · **OWN** (uniquement ses propres ressources assignées) · **READ** (lecture seule) · **NONE** (aucun accès).

| Fonctionnalité                                                                                                  | Owner                                                                                           | Manager                                                | Employee                                                                                                                                                                                                                                                                                                                                                           |
| --------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------- | ------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Paramètres de l'organisation                                                                                    | FULL                                                                                            | READ                                                   | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Membres & rôles (`organization_members`)                                                                        | FULL                                                                                            | READ                                                   | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Gestion des clients (`customers`)                                                                               | FULL                                                                                            | FULL                                                   | READ (clients liés à ses interventions uniquement)                                                                                                                                                                                                                                                                                                                 |
| Gestion des contacts clients (`customer_contacts`, `customer_addresses`)                                        | FULL                                                                                            | FULL                                                   | READ (liés à ses interventions)                                                                                                                                                                                                                                                                                                                                    |
| Gestion des contrats (`contracts`, `contract_schedules`)                                                        | FULL                                                                                            | FULL                                                   | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Gestion du catalogue de services (`services`)                                                                   | FULL                                                                                            | MANAGE                                                 | READ                                                                                                                                                                                                                                                                                                                                                               |
| Gestion du planning (`appointments`)                                                                            | FULL                                                                                            | FULL                                                   | READ (ses propres interventions) + mise à jour de statut (`in_progress`/`completed`) sur ses interventions assignées                                                                                                                                                                                                                                               |
| Gestion des affectations (`appointment_assignments`)                                                            | FULL                                                                                            | FULL                                                   | NONE (consultation de ses propres affectations uniquement)                                                                                                                                                                                                                                                                                                         |
| Gestion des checklists (`checklists`, `checklist_items`)                                                        | FULL (création/modification/activation — jamais de suppression, même patron que `services`)     | MANAGE                                                 | READ                                                                                                                                                                                                                                                                                                                                                               |
| Gestion des rapports (`appointment_reports`, Phase 8 — décision B, append-only)                                 | FULL (créer pour toute intervention `completed` de l'organisation, consulter tout l'historique) | FULL (idem owner)                                      | OWN (créer/soumettre uniquement pour une intervention `completed` qui lui est assignée ; consulter l'historique de ses propres interventions) — **« FULL » ne signifie ici que la création et la consultation : aucun rôle, y compris owner, ne peut modifier ni supprimer un rapport déjà soumis** (seule une correction, nouveau rapport distinct, est possible) |
| Gestion des photos d'intervention (`appointment_photos`, Phase 7.1, étendue Phase 8 au rattachement de rapport) | FULL                                                                                            | FULL                                                   | OWN (déposer sur ses interventions assignées ; ne supprimer que ses propres dépôts)                                                                                                                                                                                                                                                                                |
| Gestion des employés (profils, invitation)                                                                      | FULL                                                                                            | MANAGE (hors attribution de rôle `owner`)              | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Gestion des factures (`invoices`, `invoice_items`)                                                              | FULL                                                                                            | FULL                                                   | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Gestion des paiements (`payments`)                                                                              | FULL                                                                                            | FULL                                                   | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Gestion des fichiers (`files`)                                                                                  | FULL                                                                                            | FULL                                                   | OWN (fichiers liés à ses propres rapports uniquement)                                                                                                                                                                                                                                                                                                              |
| Consultation du journal d'activité (`activity_logs`)                                                            | FULL                                                                                            | READ (hors actions administratives sensibles du Owner) | NONE                                                                                                                                                                                                                                                                                                                                                               |
| Notifications internes                                                                                          | FULL (toutes)                                                                                   | FULL (les siennes)                                     | FULL (les siennes)                                                                                                                                                                                                                                                                                                                                                 |

### 3.2 Permissions Laravel (déclaration `resource.action`)

```
customers.view        customers.create       customers.update       customers.delete
contracts.view        contracts.create       contracts.update       contracts.delete
services.view         services.create        services.update        services.delete
appointments.view     appointments.create    appointments.update    appointments.cancel
appointments.assign   appointments.updateStatus
reports.view          reports.submit         reports.update
invoices.view         invoices.create        invoices.update        invoices.cancel
payments.view         payments.record
members.view          members.invite         members.updateRole     members.deactivate
settings.view         settings.update
activity_logs.view
```

Chaque permission est vérifiée exclusivement via une **Laravel Policy** dédiée à la ressource (`CustomerPolicy`, `AppointmentPolicy`, `InvoicePolicy`, `PaymentPolicy`, `OrganizationMemberPolicy`, etc.), elle-même interrogée via `$this->authorize()` dans les contrôleurs/Form Requests — jamais de vérification de rôle codée en dur dans un contrôleur.

Les transitions de statut d'un contrat (`active`/`paused`/`ended`/`cancelled`, voir `06_BUSINESS_LOGIC.md` §6.6) sont vérifiées via la permission `contracts.update` existante — aucune permission dédiée séparée n'est créée pour les transitions.

## 4. Super Admin (administration de plateforme)

Le **Super Admin appartient exclusivement à l'administration centrale de ServiceFlow** (l'équipe qui exploite la plateforme elle-même) — **il n'est jamais ajouté à la liste des rôles organisationnels** et n'apparaît jamais dans `organization_members.role`.

**Séparation architecturale obligatoire :**

- Table dédiée : `platform_admins` (voir `03_DATABASE_SCHEMA.md` §3), distincte de `organization_members`.
- Guard d'authentification Laravel séparé (ex. `auth:platform`), avec ses propres routes (`/admin/*`), jamais mélangées aux routes applicatives des organisations (`/app/*`).
- Permissions propres au Super Admin : activer/suspendre une organisation, consulter les incidents techniques de la plateforme — **pas d'accès de principe aux données métier des organisations** (clients, factures, rapports). Un accès de support exceptionnel, s'il devient nécessaire, doit être explicitement journalisé et distinct de la navigation normale.
- Le Super Admin ne peut jamais « devenir » un membre d'une organisation sans passer par le processus normal d'invitation — aucun bypass RBAC.

V1 minimal : un seul compte Super Admin suffit pour exploiter la plateforme pendant la phase pilote. L'extension vers plusieurs profils d'administration plateforme (Finance Admin, Support Admin, etc.) est différée en V3+ (voir `12_SUPER_ADMIN_AND_PLATFORM_MANAGEMENT.md`).

## 5. Customers (clients finaux des organisations)

**Un `customer` n'est pas un rôle organisationnel et n'a, en V1, aucun compte ni aucune authentification.** C'est une fiche de données gérée par l'organisation (nom, adresse, contact), au même titre qu'une ligne dans un carnet de clients.

- En **V1**, un `customer` n'a aucun accès au système : aucune connexion, aucune permission, aucune policy ne le concerne en tant qu'utilisateur authentifié.
- Un **portail client authentifié** (le client final se connectant pour consulter ses propres factures/interventions) est une évolution **V3+** explicitement conditionnée à une validation de besoin (voir `01_MVP_SPECIFICATIONS.md` §3). Si ce palier est activé un jour, il nécessitera : un guard d'authentification séparé propre aux `customers` (ni `organization_members`, ni `platform_admins`), des Policies dédiées limitant strictement l'accès aux données appartenant à ce client précis (`OWN` uniquement, jamais `FULL`), et une isolation à la fois inter-organisation ET inter-client au sein d'une même organisation.

## 6. Authentification

- **Laravel Sanctum**, mode cookie/session (HttpOnly, Secure en production, SameSite adapté) pour l'application React + Inertia first-party.
- Mots de passe hachés (bcrypt, `BCRYPT_ROUNDS=12` minimum).
- Vérification d'adresse email, réinitialisation de mot de passe sécurisée, limitation des tentatives de connexion (throttle).
- Jetons personnels Sanctum réservés aux intégrations API futures (V2+), jamais utilisés par l'application principale en V1.
- Les comptes `users` sont globaux (un `user` peut en théorie appartenir à plusieurs `organizations` via plusieurs lignes `organization_members`), mais chaque session applicative opère dans le contexte d'**une seule organisation active** à la fois.

## 7. Implémentation Laravel (Policies, Gates, Middleware)

### 7.1 Middleware (ordre d'application)

```
auth:sanctum              → utilisateur authentifié
ResolveOrganizationContext → détermine l'organisation active à partir de l'adhésion de l'utilisateur
EnsureOrganizationIsActive → rejette si organizations.status ≠ active
EnsureAccountIsActive      → rejette si organization_members.status ≠ active
```

Aucun de ces middleware ne doit accepter un `organization_id` transmis par le client comme preuve d'appartenance — l'organisation active est toujours dérivée de la session authentifiée et de la table `organization_members`.

### 7.2 Policies (une par ressource métier)

`CustomerPolicy`, `ContractPolicy`, `ServicePolicy`, `AppointmentPolicy`, `AppointmentAssignmentPolicy`, `ChecklistPolicy`, `AppointmentReportPolicy`, `InvoicePolicy`, `PaymentPolicy`, `OrganizationMemberPolicy`, `OrganizationSettingPolicy`, `ActivityLogPolicy`, `FilePolicy`.

> Ajouté lors de l'architecture à trois portails (2026-12-25) : `AppointmentPhotoPolicy`, `PaymentProofPolicy` (FULL owner/FULL manager/NONE employee, Lot 8c) et `AppointmentInternalMessagePolicy` (owner/manager toujours, employé seulement sur une mission qui lui est assignée — fil de messages interne à l'équipe, jamais exposé au client, voir `06_BUSINESS_LOGIC.md` §28bis.7).

Chaque Policy doit, avant toute vérification de rôle, confirmer que la ressource appartient à l'organisation active de l'utilisateur (`$resource->organization_id === $user->activeOrganization->id`), puis appliquer la matrice de la section 3.1.

### 7.3 Gates globaux

```php
Gate::define('manage-organization', fn ($user) => $user->roleInActiveOrganization() === 'owner');
Gate::define('manage-financials', fn ($user) => in_array($user->roleInActiveOrganization(), ['owner', 'manager']));
```

### 7.4 Contrôle multi-tenant (rappel, détaillé dans `02_TECHNICAL_ARCHITECTURE.md` §5)

- Global Scope Eloquent `BelongsToOrganization` appliqué à tout modèle tenant-scoped.
- Contraintes composites PostgreSQL (`UNIQUE(organization_id, id)` + FK composite) sur les relations critiques.
- Tests d'isolation obligatoires avant qu'un module soit considéré terminé : un `owner`/`manager`/`employee` de l'organisation A ne doit jamais pouvoir lire ou modifier une ressource de l'organisation B, y compris par manipulation directe d'identifiant.

## 8. Journalisation

Événements obligatoirement journalisés dans `activity_logs` : connexion, échec de connexion, changement de rôle, invitation/désactivation d'un membre, création/modification/suppression de `customers`/`contracts`/`appointments`/`invoices`/`payments`, modification des paramètres de l'organisation. Aucun mot de passe, jeton ou secret n'est jamais journalisé.

## 9. Invitations de membres

> Ajouté en Phase 8 (architecture d'invitation — Option B, table dédiée `organization_invitations`, voir `03_DATABASE_SCHEMA.md`).

- **Qui peut inviter :** `owner` et `manager` (cohérent avec `invite()` de `OrganizationMemberPolicy`, déjà en vigueur). `employee` ne peut jamais inviter.
- **Rôles invitables :** `manager` ou `employee` uniquement. **`owner` est explicitement exclu** — aucune invitation ne peut créer ou promouvoir un propriétaire ; seul le mécanisme de création d'organisation (§3, attribution automatique au créateur) attribue ce rôle. Une tentative de spécifier `owner` dans une invitation doit être rejetée à la fois par la contrainte `CHECK` en base et par la validation applicative (défense en profondeur).
- **Token :** généré aléatoirement, jamais stocké en clair (seul son empreinte SHA-256 l'est), à usage unique, expiration configurable (`config('organization.invitation_ttl_days')`). Une invitation `revoked`/`expired`/`accepted` ne peut plus jamais être acceptée, même avec un token valide.
- **Vérification d'e-mail :** une adhésion effective (ligne `organization_members`) n'est créée qu'après preuve de possession de l'adresse e-mail invitée — soit par une session authentifiée correspondant exactement à cette adresse (compte existant, `email_verified_at` déjà renseigné), soit par la possession du lien signé reçu par e-mail (nouveau compte, preuve équivalente à une vérification).
- **Isolation multi-tenant :** la consultation/gestion des invitations d'une organisation est scopée comme toute ressource tenant-aware (`BelongsToOrganization`). La résolution d'une invitation par token au moment de l'acceptation s'effectue par l'échappatoire système auditée (`TenantContext::runAsSystem()`), jamais par un contournement direct du Global Scope.
- **Exception au canal de notification V1 :** l'envoi d'une invitation utilise le canal e-mail dès la V1, par exception explicite et limitée à ce seul usage (voir `14_NOTIFICATION_AND_COMMUNICATION.md`) — les autres notifications comportementales restent internes uniquement en V1.

## 9bis. Changement de rôle, désactivation et réactivation d'un membre

> Ajouté lors de l'implémentation de la gestion des collaborateurs (routes `organization-members.*`).

- **Changement de rôle :** réservé à `owner` (`OrganizationMemberPolicy::updateRole()`). La cible est restreinte à `manager`/`employee` par `UpdateMemberRoleRequest` — **aucune promotion vers `owner` par ce mécanisme** (voir point signalé dans `IMPLEMENTATION_ROADMAP.md`, Phase 5, à arbitrer explicitement si un transfert de propriété est un jour nécessaire). Le dernier `owner` actif ne peut jamais être rétrogradé, y compris par lui-même ; vérifié à la fois en Policy (lecture simple) et en Action (`UpdateOrganizationMemberRole`, verrou `lockForUpdate` sur les lignes `owner` actives de l'organisation, pour rester correct sous accès concurrents).
- **Désactivation :** `owner`/`manager` peuvent désactiver un membre non-`owner` ; désactiver un `owner` est réservé à un autre `owner`, et jamais si c'est le dernier actif. Un membre désactivé (`status = suspended`) perd immédiatement l'accès aux ressources protégées de l'organisation (vérifié par `EnsureAccountIsActive`, qui revalide le statut de l'adhésion à chaque requête, pas seulement à la connexion).
- **Réactivation :** symétrique de la désactivation (mêmes acteurs autorisés), mais seulement si le membre est effectivement `suspended` et si l'organisation elle-même est active. **Écart documentaire assumé :** `03_DATABASE_SCHEMA.md` ne définit aucun statut de suspension globale au niveau `users` (table `users` minimale, voir §2) ; la vérification « ne jamais réactiver un compte globalement suspendu » s'appuie donc sur le signal réel disponible — le statut de l'organisation (`active|suspended|archived`) — et non sur un champ utilisateur qui n'existe pas. Si un statut de compte utilisateur global est requis, il doit d'abord être ajouté à `03_DATABASE_SCHEMA.md`.
- **Journalisation :** chaque changement de rôle, désactivation et réactivation est journalisé dans `activity_logs` (`member.role_updated`, `member.deactivated`, `member.reactivated`).

## 10. Ce que ce document remplace définitivement

- L'ancienne matrice à 7 rôles (SUPER_ADMIN/OWNER/ADMIN/MANAGER/AGENT/TECHNICIAN/CUSTOMER) — **n'est plus applicable**.
- Le package de permissions générique (Spatie Laravel Permission) mentionné dans une version antérieure — **non retenu en V1** (3 rôles fixes codés en Policies, complexité d'un package générique non justifiée).
- Toute mention de `tenant_id` comme colonne d'isolation — remplacée par `organization_id` dans tout le projet.
