# IMPLEMENTATION ROADMAP — ServiceFlow

> Ordre de développement, dépendances et état d'avancement. À tenir à jour à chaque phase complétée. Référence de périmètre : `documentation/01_MVP_SPECIFICATIONS.md`. Référence technique : `documentation/02_TECHNICAL_ARCHITECTURE.md` et `documentation/03_DATABASE_SCHEMA.md`.

## État global actuel

> Mis à jour après l'implémentation de l'architecture d'invitation dédiée (« Phase 8 » au sens des commits — sans rapport avec la Phase 8 numérotée ci-dessous, « Checklists et rapports » ; ne pas confondre les deux), l'ajout de la gestion des rôles/désactivation/réactivation des membres, la création d'organisation en self-service, et une refonte visuelle complète du frontend.

Le dépôt est initialisé (Git, 1962552 et commits suivants), avec React 19 + Inertia 3 + Tailwind 4 + shadcn/ui installés et PostgreSQL configuré. Phase -1 (arbitrage documentaire) est **terminée**. Phases 1 et 2 sont **substantiellement terminées**. Phase 3 et Phase 5 sont **partiellement avancées** (voir détail de chaque phase ci-dessous) — aucune n'est entièrement close, le reste du périmètre V1 (4, 6-9) n'est pas commencé.

| Phase | Nom | Statut | Dépend de |
|---|---|---|---|
| -1 | Arbitrage et consolidation documentaire | ✅ Terminée | — |
| 0 | Validation du besoin (entretiens entreprises pilotes) | ⬜ Non commencée | -1 |
| 1 | Préparation du projet (Git, starter kit React+Inertia, PostgreSQL) | ✅ Terminée | 0 (recommandé, non bloquant techniquement) |
| 2 | Architecture et sécurité (multi-tenant, RBAC, policies) | ✅ Terminée | 1 |
| 3 | Authentification et organisations | 🟡 Avancée | 2 |
| 4 | Gestion des clients (customers) | ⬜ Non commencée | 3 |
| 5 | Employés et rôles | 🟡 Avancée | 3 |
| 6 | Contrats/services et récurrence | ⬜ Non commencée | 4 |
| 7 | Planning et interventions | ⬜ Non commencée | 4, 5, 6 |
| 8 | Checklists et rapports | ⬜ Non commencée | 7 |
| 9 | Factures et tableau de bord | ⬜ Non commencée | 4, 7 |
| 10 | PWA, tests et stabilisation | ⬜ Non commencée | 2-9 |
| 11 | Pilote et lancement | ⬜ Non commencée | 10 |

## Détail des phases V1

### Phase 0 — Validation du besoin
Entretiens avec ≥8 entreprises de nettoyage, confirmation de ≥3 problèmes récurrents, ≥2 entreprises intéressées par un pilote. Critères détaillés : `documentation/01_MVP_SPECIFICATIONS.md` §5. **Bloquant avant tout investissement de développement significatif.**

### Phase 1 — Préparation du projet
- Initialiser Git (actuellement absent).
- Installer le starter kit Laravel officiel React + Inertia + TypeScript + Tailwind.
- Configurer PostgreSQL (remplacer SQLite par défaut dans `.env`).
- Installer Laravel Sanctum.
- Vérifier que l'application démarre localement, que les tests Pest s'exécutent.

### Phase 2 — Architecture et sécurité (bloquante)
- Migrations : `organizations`, `organization_members`, `organization_settings`, `platform_admins`, `activity_logs`.
- Middleware de résolution du contexte organisation + vérification de statut.
- Global Scope Eloquent `BelongsToOrganization`.
- Policies de base.
- Tests d'isolation multi-tenant. **Aucun module métier ne doit être considéré comme prêt sans isolation vérifiée.**

### Phase 3 — Authentification et organisations
Inscription, connexion, réinitialisation mot de passe, création d'organisation, invitation de membres, attribution de rôle (`owner`/`manager`/`employee`).

**Fait :** inscription/connexion/réinitialisation (Fortify), création d'organisation en self-service (`OrganizationCreationController`, `CreateOrganization`) avec attribution automatique du rôle `owner` au créateur — jamais d'adhésion à une organisation existante par simple identifiant —, invitation de membres (architecture dédiée `organization_invitations`, voir `03_DATABASE_SCHEMA.md` §3), page de gestion de l'organisation.

**Non fait / écart documentaire constaté :** `13_ONBOARDING_AND_COMPANY_REGISTRATION.md` décrit un parcours bien plus riche (secteur d'activité, informations fiscales, abonnement/essai, multi-établissement, statut initial `ONBOARDING`) qui ne correspond ni au schéma réel (`organizations.status` n'admet que `active|suspended|archived` — aucun état `ONBOARDING`, `03_DATABASE_SCHEMA.md` fait foi par `PROJECT_MASTER_CONTEXT.md` §4) ni au périmètre V1 (abonnement/essai = V3+, multi-établissement = V2+). La création d'organisation implémentée ici se limite donc volontairement aux champs réels du schéma (nom, e-mail, téléphone, adresse) ; le reste de ce document doit être révisé/corrigé avant toute implémentation ultérieure plutôt que d'être pris tel quel.

### Phase 4 — Clients (customers)
CRUD complet, recherche, archivage. Table `customers` (+ `customer_addresses`/`customer_contacts` si besoin confirmé).

### Phase 5 — Employés et rôles
Liste des membres, invitation, attribution/changement de rôle, vérification des permissions dans routes/contrôleurs/policies.

**Fait :** liste des membres avec rôle/statut, invitation, changement de rôle (`UpdateOrganizationMemberRole`), désactivation/réactivation (`DeactivateOrganizationMember`/`ReactivateOrganizationMember`) — toutes trois transactionnelles avec verrouillage de ligne (`lockForUpdate`) pour rester correctes sous accès concurrents, protection du dernier `owner` actif vérifiée à la fois en Policy et en Action (défense en profondeur), journalisation (`activity_logs`) de chaque changement.

**Point signalé (règle métier non documentée) :** aucune règle écrite n'interdit à un `owner` de promouvoir un autre membre `owner` (`04_SECURITY_AND_PERMISSIONS.md` §3 ne restreint pas la cible du changement de rôle). Une consigne reçue hors documentation demandait explicitement qu'« un manager ne puisse jamais devenir owner » et qu'aucun mécanisme de transfert de propriété non documenté ne soit créé. Résolution appliquée : la Policy `OrganizationMemberPolicy::updateRole()` reste inchangée (elle autoriserait techniquement la promotion), mais `UpdateMemberRoleRequest` restreint la validation à `manager`/`employee` uniquement — même pattern de défense en profondeur que l'exclusion du rôle `owner` sur les invitations. **À valider explicitement** : si un transfert de propriété doit un jour être possible, il doit être spécifié comme mécanisme dédié et documenté, pas réintroduit silencieusement via ce endpoint.

**Non fait :** profil collaborateur détaillé (disponibilités, activité autorisée — `07_UI_UX_SPECIFICATIONS.md` §14.3), vue dédiée de gestion des permissions par module (§14.4 — non applicable telle quelle au RBAC à 3 rôles fixes sans permissions personnalisées, cf. `02_TECHNICAL_ARCHITECTURE.md` §6.3).

### Phase 6 — Contrats et prestations
Tables `services`, `contracts`, `contract_schedules`. Génération d'interventions depuis une règle de récurrence sans doublon.

### Phase 7 — Planning et interventions (cœur fonctionnel)
Tables `appointments`, `appointment_assignments`, `appointment_status_history`. Vue jour/semaine, filtres, affectation d'employés, machine d'état des statuts (`03_DATABASE_SCHEMA.md` §6).

### Phase 8 — Checklists et rapports
Tables `checklists`, `checklist_items`, `appointment_reports`, `report_photos`. Stockage de fichiers isolé par organisation.

### Phase 9 — Factures et tableau de bord
Tables `invoices`, `invoice_items`, `payments` (suivi manuel), `document_sequences`. Indicateurs du dashboard calculés à partir de données réelles filtrées par organisation.

### Phase 10 — PWA, tests et stabilisation
Manifest, Service Worker, page hors-ligne, tests fonctionnels des parcours complets, tests de sécurité (isolation, rôles, fichiers), tests sur mobile réel.

### Phase 11 — Pilote et lancement
Déploiement chez 2-3 entreprises pilotes, collecte de retours, corrections priorisées (sécurité > bugs bloquants > erreurs de données > UX mobile), décision commerciale.

## Paliers V2 / V3+ (non planifiés dans le détail — à spécifier au moment de leur activation)

- **V2** (si confirmé par le pilote) : devis (`quotes`/`quote_items`), notifications email, export PDF, recherche avancée, import/export.
- **V3+** (si traction commerciale réelle) : paiements en ligne, abonnements SaaS (facturation plateforme), portail client, super-admin plateforme, intégrations externes.
- **Hors-scope sauf pivot stratégique validé** : automatisation workflow no-code, extension ERP (stock/fournisseurs/achats/RH/projets), support/helpdesk.

Chacun de ces modules dispose déjà d'une spécification dans `documentation/10_` à `21_` (avec corrections de nommage appliquées) mais **ne doit pas être implémenté avant que son palier soit explicitement activé**.

## Stratégie de versionnement logiciel

> Réintégré en Phase 4 (correction de l'audit Phase 3, finding MOYEN #5) — ce contenu existait dans `archive/00_idee_saas_ORIGINAL_BACKUP.md` §20 mais n'avait pas été reporté dans la documentation active lors de la réorganisation de Phase 2. Il est indicatif : les numéros sont attribués lorsque les fonctionnalités correspondantes sont réellement validées, pas par anticipation.

- `0.1.0` : fondations et authentification (Phases 1-2).
- `0.2.0` : organisations, membres et clients (Phase 3-4).
- `0.3.0` : contrats et planning (Phase 6).
- `0.4.0` : interventions et affectations (Phase 7).
- `0.5.0` : checklists et rapports (Phase 8).
- `0.6.0` : factures et tableau de bord (Phase 9).
- `0.7.0` : PWA et stabilisation (Phase 10).
- `0.8.0` : version pilote (Phase 11).
- **`1.0.0`** : **version initiale de première commercialisation**, uniquement après validation du pilote (critères de succès : `01_MVP_SPECIFICATIONS.md` §7).

## Tableau des risques du projet

> Réintégré en Phase 4 (contenu original, `archive/00_idee_saas_ORIGINAL_BACKUP.md` §21).

| Risque | Mesure préventive |
|---|---|
| Mauvaise validation du marché | Entretiens et pilote avant commercialisation (Phase 0) |
| Complexité multi-tenant | Tests d'isolation dès le départ (Phase 2, bloquante) |
| Trop de fonctionnalités | Respect strict du périmètre V1 (`01_MVP_SPECIFICATIONS.md` §3) |
| Coûts d'hébergement | Infrastructure simple et suivi des dépenses |
| Photos trop volumineuses | Limites et compression adaptée (module fichiers) |
| Mauvaise expérience mobile | Tests sur téléphone dès les premières interfaces |
| Perte de données | Sauvegardes et tests de restauration |
| Dépendance à une technologie | Dépendances maintenues, architecture monolithe modulaire simple |
| Difficulté d'adoption | Interface simple et accompagnement des entreprises pilotes |
| Manque de temps | Développement par petites étapes validées (une phase à la fois) |
| *(risque documentaire, identifié en Phase 1-3)* | Spécifications normalisées et auditées avant développement (ce document et `documentation/`) |

## Indicateurs de suivi du projet

> Réintégré en Phase 4 (contenu original, `archive/00_idee_saas_ORIGINAL_BACKUP.md` §22). Aucun indicateur ne doit être interprété sans tenir compte de son contexte et de la taille de l'échantillon (particulièrement pendant la phase pilote, où les volumes sont faibles).

**Indicateurs produit**
- Nombre d'organisations actives.
- Nombre d'utilisateurs actifs.
- Nombre d'interventions créées.
- Pourcentage d'interventions terminées.
- Nombre de rapports soumis.
- Nombre de clients (customers) enregistrés.
- Nombre de factures suivies.

**Indicateurs qualité**
- Nombre de bugs bloquants.
- Nombre de problèmes critiques de sécurité (en particulier isolation multi-tenant).
- Taux de réussite des tests (Pest).
- Temps de chargement des pages principales.
- Échecs de soumission de rapport.

**Indicateurs commerciaux**
- Organisations intéressées.
- Organisations pilotes.
- Organisations qui continuent à utiliser le produit après le pilote.
- Organisations disposées à payer.
- Coût d'acquisition et coût de fonctionnement, une fois ces données disponibles.
