# 06 — BUSINESS LOGIC AND WORKFLOWS

> **Portée :** MVP V1 (cœur)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Les statuts (abonnement, paiement, rendez-vous) listés ici doivent être lus comme une des variantes proposées : le statut final retenu est celui du document 03_DATABASE_SCHEMA.md, qui fait foi en cas de divergence. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 11 — BUSINESS_LOGIC_AND_WORKFLOWS)_

## ServiceFlow — Spécifications fonctionnelles et règles métier

**Version :** 1.0  
**Statut :** Document de référence pour le développement  
**Application :** ServiceFlow  
**Architecture :** Laravel + PWA  
**Type de produit :** SaaS multi-tenant  
**Objectif :** Définir précisément les règles métier, les traitements internes, les workflows, les automatisations et les interactions entre les différents modules de ServiceFlow.

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit le fonctionnement interne de ServiceFlow.

Les documents précédents décrivent notamment :

- L'architecture technique.
- La structure de la base de données.
- Les rôles et permissions.
- Les routes API et leurs paramètres.

Le présent document complète ces spécifications en définissant ce qui doit réellement se produire lorsqu'un utilisateur effectue une action.

Exemple :

Lorsqu'un utilisateur confirme un rendez-vous, ServiceFlow doit :

1. Vérifier ses permissions.
2. Vérifier que le rendez-vous existe dans son entreprise.
3. Vérifier que le rendez-vous peut être confirmé.
4. Vérifier les éventuelles contraintes de disponibilité.
5. Modifier son statut.
6. Enregistrer l'historique de l'opération.
7. Déclencher les notifications nécessaires.
8. Mettre à jour les indicateurs concernés.

Ces traitements doivent être cohérents, sécurisés et exécutés sans créer de doublons ou de données contradictoires.

## 1.1 Principes fondamentaux

Toutes les règles métier doivent respecter les principes suivants :

1. **Isolation multi-tenant :** aucune entreprise ne peut consulter ou modifier les données d'une autre entreprise.
2. **Cohérence des données :** une opération doit préserver l'intégrité de l'ensemble des modules concernés.
3. **Traçabilité :** les actions importantes doivent être historisées.
4. **Sécurité :** chaque opération doit vérifier les permissions de l'utilisateur.
5. **Fiabilité :** les traitements critiques doivent être transactionnels.
6. **Automatisation :** les événements métier doivent pouvoir déclencher des traitements automatiques.
7. **Évolutivité :** les règles doivent permettre l'ajout de nouveaux modules.
8. **Prévisibilité :** chaque action doit avoir un résultat clairement défini.

---

# 2. ORGANISATION GÉNÉRALE DE LA LOGIQUE MÉTIER

ServiceFlow est organisé autour des modules suivants :

| Module                  | Responsabilité                                       |
| ----------------------- | ---------------------------------------------------- |
| Gestion des entreprises | Gestion des espaces professionnels                   |
| Utilisateurs            | Gestion des comptes                                  |
| Équipe                  | Gestion des employés                                 |
| Clients                 | Gestion des clients                                  |
| Services                | Catalogue des prestations                            |
| Rendez-vous             | Planification et suivi                               |
| Devis                   | Création et validation des propositions commerciales |
| Factures                | Gestion de la facturation                            |
| Paiements               | Encaissements et remboursements                      |
| Dépenses                | Suivi des dépenses professionnelles                  |
| Notifications           | Communication avec les utilisateurs                  |
| Rapports                | Indicateurs et statistiques                          |
| Abonnements             | Gestion commerciale du SaaS                          |
| Paramètres              | Configuration de chaque entreprise                   |

## 2.1 Architecture des traitements métier

Chaque action métier doit suivre une organisation logique :

1. Réception de la demande.
2. Authentification.
3. Vérification du tenant.
4. Vérification des permissions.
5. Validation des données.
6. Vérification des règles métier.
7. Exécution du traitement.
8. Enregistrement en base de données.
9. Création des événements métier.
10. Déclenchement des traitements secondaires.

Les opérations critiques doivent être exécutées dans une transaction de base de données lorsque plusieurs modifications doivent rester cohérentes.

Les notifications et traitements externes doivent être déclenchés après validation de la transaction.

---

# 3. RÈGLES MÉTIER DU MODULE ENTREPRISES

## 3.1 Création d'une entreprise

Lorsqu'un nouvel utilisateur crée une entreprise :

1. Vérifier que les informations obligatoires sont présentes.
2. Vérifier la validité des informations.
3. Créer l'entreprise.
4. Générer son identifiant unique.
5. Associer le créateur à l'entreprise.
6. Attribuer au créateur le rôle de propriétaire (`owner`).
7. Initialiser les paramètres par défaut.
8. Initialiser les préférences de notification.
9. Initialiser les paramètres de facturation.
10. Initialiser les informations d'abonnement.
11. Enregistrer l'événement `company.created`.

L'entreprise doit disposer de son propre espace de données.

## 3.2 Modification d'une entreprise

Seuls les utilisateurs disposant des permissions appropriées peuvent modifier les informations de l'entreprise.

Les modifications peuvent concerner :

- Nom commercial.
- Logo.
- Adresse.
- Téléphone.
- Adresse électronique.
- Informations fiscales.
- Devise.
- Fuseau horaire.
- Paramètres de facturation.

Chaque modification sensible doit être historisée.

## 3.3 Désactivation d'une entreprise

La désactivation d'une entreprise ne doit pas entraîner la suppression immédiate de ses données.

Le système doit :

- Désactiver l'accès des utilisateurs concernés.
- Suspendre les automatisations non essentielles.
- Empêcher la création de nouveaux rendez-vous.
- Empêcher les nouvelles opérations commerciales.
- Conserver les données historiques.
- Enregistrer la raison de la désactivation.

La suppression définitive doit suivre une procédure distincte, contrôlée et conforme aux obligations légales applicables.

---

# 4. RÈGLES MÉTIER DU MODULE UTILISATEURS ET ÉQUIPE

## 4.1 Création d'un membre

Un propriétaire ou administrateur disposant de la permission nécessaire peut inviter un membre.

Processus :

1. Saisir l'adresse électronique du membre.
2. Sélectionner son rôle.
3. Définir éventuellement ses permissions supplémentaires.
4. Générer une invitation sécurisée.
5. Envoyer une notification d'invitation.
6. Enregistrer l'invitation.
7. Attendre son acceptation.

Une invitation doit :

- Être liée à une seule entreprise.
- Posséder un jeton sécurisé.
- Avoir une date d'expiration.
- Ne pouvoir être utilisée qu'une seule fois.
- Pouvoir être révoquée.

## 4.2 Acceptation d'une invitation

Lorsque le destinataire accepte :

1. Vérifier le jeton.
2. Vérifier sa date d'expiration.
3. Vérifier que l'invitation n'a pas déjà été utilisée.
4. Authentifier ou créer le compte utilisateur.
5. Associer le compte à l'entreprise.
6. Attribuer le rôle prévu.
7. Marquer l'invitation comme acceptée.
8. Enregistrer `team.member_joined`.

## 4.3 Modification d'un membre

Les administrateurs autorisés peuvent :

- Modifier le rôle.
- Modifier les permissions.
- Modifier le statut.
- Modifier les informations professionnelles.

Un propriétaire ne doit pas pouvoir supprimer son propre accès s'il est le dernier propriétaire actif de l'entreprise.

## 4.4 Désactivation d'un membre

Lorsqu'un membre est désactivé :

- Il ne peut plus accéder à l'espace professionnel.
- Ses rendez-vous historiques sont conservés.
- Ses opérations commerciales restent attribuées à son compte.
- Ses permissions sont immédiatement révoquées.
- Ses sessions actives doivent être invalidées lorsque la politique de sécurité l'exige.

Les rendez-vous futurs qui lui sont attribués doivent être identifiés pour réaffectation.

---

# 5. RÈGLES MÉTIER DU MODULE CLIENTS

## 5.1 Création d'un client

Un client appartient obligatoirement à une entreprise.

Informations possibles :

- Nom.
- Prénom.
- Téléphone.
- Adresse électronique.
- Adresse.
- Informations complémentaires.
- Notes internes.

Le système doit vérifier les doublons potentiels au sein de la même entreprise.

La vérification peut utiliser :

- L'adresse électronique.
- Le numéro de téléphone.

Un doublon potentiel doit être signalé avant la création, sans fusion automatique.

## 5.2 Modification d'un client

Les utilisateurs autorisés peuvent modifier les informations du client.

La modification ne doit pas altérer :

- Les factures historiques.
- Les paiements déjà enregistrés.
- Les rendez-vous terminés.
- Les devis précédemment acceptés.

Les documents historiques doivent conserver un instantané des informations nécessaires à leur compréhension et à leur validité.

## 5.3 Suppression d'un client

La suppression physique est interdite lorsqu'un client possède des documents comptables ou des opérations historiques qui doivent être conservés.

Dans ce cas, le système doit privilégier :

- L'archivage.
- L'anonymisation lorsque légalement possible.
- La conservation des documents obligatoires.

## 5.4 Historique client

La fiche client doit regrouper :

- Informations personnelles.
- Rendez-vous.
- Devis.
- Factures.
- Paiements.
- Dépenses éventuellement associées.
- Notes.
- Historique des interactions.

Toutes ces données doivent respecter les permissions et l'isolation multi-tenant.

---

# 6. RÈGLES MÉTIER DU MODULE SERVICES ET CONTRATS

## 6.1 Création d'un service

Un service représente une prestation proposée par une entreprise.

Chaque service contient, en V1 (décision Phase 6, point 3) :

- Nom.
- Description.
- Prix par défaut.
- Devise (ISO 4217, voir règle de devise ci-dessous).
- Durée estimée.
- Taux de TVA.
- Statut actif ou inactif.

Catégorie et habilitation par collaborateur sont reportées en V2 : aucune colonne correspondante en V1 (`03_DATABASE_SCHEMA.md` §5), pas d'anticipation (`DEVELOPMENT_RULES.md` règle 14).

**Devise d'un service (décision Phase 6, point A) :** `services.currency` est pré-remplie depuis `organizations.currency` (devise par défaut de l'organisation) à la création, et reste modifiable. Il n'existe aucune contrainte empêchant un service d'avoir une devise différente de celle de son organisation — ce cas reste rare en pratique mais n'est pas interdit.

## 6.2 Modification d'un service

La modification d'un service ne doit jamais modifier rétroactivement les contrats existants (prix et taux de TVA contractuels conservés tels quels, voir §6.5), ni les rendez-vous ou factures déjà émis.

Lors de la création d'un rendez-vous ou d'un document commercial, les informations nécessaires du service doivent être copiées dans un instantané historique.

## 6.3 Désactivation d'un service

Un service désactivé (`is_active = false`) :

- N'apparaît plus dans les nouvelles réservations.
- Ne peut plus être sélectionné pour un nouveau contrat.
- Reste visible dans les opérations historiques et sur les contrats existants qui le référencent.

Un service n'est **jamais supprimé physiquement depuis l'interface** — seule la désactivation est possible. Les contrats déjà créés conservent toutes leurs informations, y compris si le service associé est désactivé par la suite.

Les opérations déjà créées restent valides.

## 6.4 Création d'un contrat

Un contrat associe un client existant, un service **actif** existant, une tarification contractuelle et au moins une règle de récurrence.

Champs :

- Client.
- Service (actif uniquement — un service désactivé ne peut pas être sélectionné pour un nouveau contrat, §6.3).
- Titre.
- Prix contractuel (`unit_price`), taux de TVA (`tax_rate`) et devise (`currency`) — voir §6.5.
- Date de début, date de fin (optionnelle).
- Au moins une règle de récurrence (`contract_schedules`, voir §6.7).
- Notes.

Aucune adresse d'intervention distincte en V1 (décision Phase 6, point 1) : le contrat est directement rattaché au client, cohérent avec l'absence de `customer_addresses` depuis la Phase 4.

## 6.5 Tarification contractuelle

Le prix, le taux de TVA **et la devise** d'un contrat sont des valeurs **propres au contrat** (`unit_price`, `tax_rate`, `currency`), distinctes du catalogue :

- À la création, ils sont pré-remplis avec `services.default_price`/`default_tax_rate`/`currency` par commodité de saisie, mais modifiables librement avant enregistrement.
- Une fois le contrat créé, ils ne sont plus jamais recalculés depuis le catalogue.
- Une modification ultérieure de `services.default_price`/`default_tax_rate`/`currency` n'affecte aucun contrat existant, quelle que soit son ancienneté.
- Une modification du prix/TVA d'un contrat existant reste possible (ex. renégociation) mais ne doit jamais réécrire rétroactivement des interventions déjà réalisées ou facturées (cohérent avec la règle générale de non-rétroactivité, §6.2 et `01_MVP_SPECIFICATIONS.md` §4).

**Devise du contrat et absence de conversion (décision Phase 6, point A) :**

- `organizations.currency` est la devise par défaut de toute l'organisation. `services.currency` en hérite à la création d'un service (§6.1). `contracts.currency` hérite à son tour de `services.currency` à la création du contrat.
- Un contrat **peut** être enregistré dans une devise différente de celle du service choisi, si l'utilisateur la modifie explicitement avant l'enregistrement.
- **Aucune conversion monétaire automatique n'est jamais effectuée.** Si la devise du contrat diffère de celle du service, le prix et le taux de TVA affichés restent des valeurs numériques brutes, non recalculées : c'est à l'utilisateur de les ajuster pour qu'elles soient cohérentes avec la devise choisie. Aucune table de taux de change, aucune conversion, en V1.
- Une fois enregistrées, `contracts.currency`, `unit_price` et `tax_rate` sont figées indépendamment du service et de l'organisation, au même titre que le reste de la tarification contractuelle ci-dessus.

## 6.6 Statuts et transitions d'un contrat

Statuts : `active`, `paused`, `ended`, `cancelled`.

Transitions autorisées :

| De       | Vers        | Déclenché par  | Conséquence                                                                                                                                                                                     |
| -------- | ----------- | -------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `active` | `paused`    | Owner, Manager | Le contrat cesse de produire de nouvelles interventions tant qu'il reste en pause (effectif dès que la génération existera, Phase 7). Les interventions déjà générées ne sont jamais affectées. |
| `paused` | `active`    | Owner, Manager | Reprise de la génération de nouvelles interventions à partir de la date de réactivation, jamais rétroactive sur la période de pause.                                                            |
| `active` | `ended`     | Owner, Manager | Fin normale et planifiée du contrat. `end_date` est renseignée (positionnée à la date de la transition si absente). Aucune nouvelle intervention générée après cette date.                      |
| `paused` | `ended`     | Owner, Manager | Idem, depuis l'état pause.                                                                                                                                                                      |
| `active` | `cancelled` | Owner, Manager | Arrêt anticipé et non planifié (ex. résiliation). Sémantiquement distinct de `ended` : signale une interruption, pas une fin de contrat arrivée à terme.                                        |
| `paused` | `cancelled` | Owner, Manager | Idem, depuis l'état pause.                                                                                                                                                                      |

`ended` et `cancelled` sont des statuts **terminaux** : aucune transition sortante. Un contrat terminé ou annulé qui doit reprendre nécessite la création d'un **nouveau** contrat, jamais une réactivation de l'ancien.

Seuls les rôles `owner` et `manager` peuvent déclencher une transition (`04_SECURITY_AND_PERMISSIONS.md` §3.1 : gestion des contrats = FULL pour owner/manager, NONE pour employee ; vérifié via la permission `contracts.update`, §3.2).

## 6.7 Règles de récurrence et validation

Une règle de récurrence (`contract_schedules`) définit la cadence de génération future des interventions. La génération elle-même est hors périmètre Phase 6 (§6.8).

Structure stricte de `recurrence_rule` selon `frequency` (validation serveur, aucune clé additionnelle acceptée) :

- `once` : `{ "date": "YYYY-MM-DD" }` — date unique obligatoire.
- `daily` : `{ "interval": N }` — `N` entier ≥ 1 (tous les N jours), défaut 1 si omis.
- `weekly` : `{ "interval": N, "days_of_week": [...] }` — jours au format ISO-8601 (1 = lundi … 7 = dimanche), liste non vide, valeurs uniques.
- `monthly` : `{ "interval": N, "day_of_month": J }` — `J` entier entre 1 et 31.

Règle de débordement `monthly` : si le mois cible ne comporte pas le jour `J`, l'intervention est générée le **dernier jour disponible du mois** (ex. une règle fixée au 31 devient le 30 avril, ou le 28/29 février). Règle fixe en V1, non configurable, validée explicitement.

Dates et horaires :

- `contract_schedules.start_date` ne peut jamais précéder `contracts.start_date`.
- `contract_schedules.end_date`, si définie, ne peut jamais dépasser `contracts.end_date` (si celui-ci existe) et doit être postérieure ou égale à `start_date`.
- `contract_schedules.start_time` est une heure locale ; le fuseau horaire appliqué est celui d'`organizations.timezone` (aucune colonne de fuseau horaire propre à la règle, cohérent avec `03_DATABASE_SCHEMA.md` §1).

## 6.8 Limites de la Phase 6

Le module Contrats (Phase 6) couvre exclusivement : le catalogue de services, la gestion des contrats, et la définition des règles de récurrence (`contract_schedules`).

**Aucune intervention (`appointments`) n'est générée en Phase 6.** La génération effective des interventions depuis les règles de récurrence, le planning et les affectations d'employés relèvent exclusivement de la Phase 7 (`IMPLEMENTATION_ROADMAP.md`).

---

# 7. CYCLE DE VIE DES RENDEZ-VOUS

Le module rendez-vous est l'un des modules centraux de ServiceFlow.

Il doit permettre de gérer les réservations, les disponibilités, les confirmations, les annulations et le suivi des prestations.

## 7.1 Statuts des rendez-vous

Les statuts officiels sont :

| Statut        | Signification                          |
| ------------- | -------------------------------------- |
| `pending`     | Rendez-vous en attente de confirmation |
| `confirmed`   | Rendez-vous confirmé                   |
| `in_progress` | Prestation en cours                    |
| `completed`   | Prestation terminée                    |
| `cancelled`   | Rendez-vous annulé                     |
| `no_show`     | Client absent                          |
| `rescheduled` | Rendez-vous déplacé                    |

Le statut `rescheduled` doit être utilisé uniquement si l'application conserve le rendez-vous initial comme élément historique. Le nouveau créneau doit être représenté par un nouveau rendez-vous lié au précédent.

## 7.2 Création d'un rendez-vous

Données nécessaires :

- Client.
- Service.
- Employé responsable, si applicable.
- Date.
- Heure de début.
- Heure de fin ou durée calculée.
- Notes éventuelles.
- Prix prévu.

### Vérifications obligatoires

Avant la création :

1. Vérifier que le client appartient à l'entreprise.
2. Vérifier que le service appartient à l'entreprise.
3. Vérifier que le service est actif.
4. Vérifier que l'employé appartient à l'entreprise.
5. Vérifier que l'employé est actif.
6. Vérifier sa disponibilité.
7. Vérifier les horaires professionnels.
8. Vérifier les éventuelles périodes de fermeture.
9. Vérifier les conflits de réservation.
10. Vérifier les limites imposées par l'abonnement.

La création doit être refusée si les contraintes obligatoires ne sont pas respectées.

### Résultat

Après création :

- Enregistrer le rendez-vous.
- Attribuer son statut initial.
- Générer son numéro de référence.
- Enregistrer un instantané du service et du prix.
- Créer l'événement `appointment.created`.
- Programmer les rappels si nécessaire.

## 7.3 Confirmation d'un rendez-vous

Conditions :

- Le rendez-vous existe.
- Il appartient à l'entreprise.
- Il possède un statut compatible avec la confirmation.
- L'utilisateur dispose de la permission nécessaire.

Actions :

1. Vérifier les contraintes de confirmation.
2. Modifier le statut en `confirmed`.
3. Enregistrer la date de confirmation.
4. Enregistrer l'utilisateur responsable de l'action.
5. Déclencher `appointment.confirmed`.
6. Programmer ou actualiser les notifications.

Une confirmation répétée ne doit pas créer de nouvelles notifications identiques.

## 7.4 Début d'un rendez-vous

Le passage à `in_progress` signifie que la prestation commence.

Le système doit :

- Vérifier que le rendez-vous est confirmé.
- Vérifier que le rendez-vous n'est pas annulé.
- Vérifier les permissions.
- Enregistrer la date de début effective.
- Enregistrer l'utilisateur ayant effectué l'action.
- Déclencher `appointment.started`.

## 7.5 Terminer un rendez-vous

Le passage à `completed` signifie que la prestation est terminée.

Actions :

1. Vérifier que le rendez-vous peut être terminé.
2. Enregistrer la date de fin effective.
3. Modifier le statut.
4. Enregistrer les éventuelles notes de prestation.
5. Déclencher `appointment.completed`.
6. Mettre à jour les statistiques.
7. Autoriser, selon la configuration, la création d'une facture.
8. Programmer une éventuelle demande d'avis client.

Un rendez-vous terminé ne peut pas être modifié librement.

Toute correction doit être autorisée, historisée et justifiée.

## 7.6 Annulation d'un rendez-vous

L'annulation doit respecter les règles configurées par l'entreprise.

Informations à conserver :

- Motif.
- Auteur de l'annulation.
- Date.
- Origine de l'annulation.
- Éventuelles pénalités applicables.

Actions :

1. Vérifier que le rendez-vous peut être annulé.
2. Vérifier les règles d'annulation.
3. Modifier le statut en `cancelled`.
4. Libérer le créneau.
5. Annuler les rappels non encore envoyés.
6. Déclencher `appointment.cancelled`.
7. Notifier les personnes concernées.

Si un acompte a déjà été encaissé, le système ne doit pas rembourser automatiquement sans appliquer les règles de remboursement.

## 7.7 Client absent

Le statut `no_show` est utilisé lorsqu'un client ne se présente pas.

Le système doit :

- Enregistrer l'utilisateur ayant constaté l'absence.
- Enregistrer la date de constatation.
- Conserver le rendez-vous dans l'historique.
- Déclencher `appointment.no_show`.
- Appliquer éventuellement les règles de pénalité configurées.

Une pénalité financière ne doit jamais être enregistrée comme un paiement réellement encaissé.

## 7.8 Déplacement d'un rendez-vous

Le déplacement doit être traité comme une opération contrôlée.

Étapes :

1. Vérifier que le rendez-vous initial peut être déplacé.
2. Vérifier les disponibilités du nouveau créneau.
3. Créer un nouveau rendez-vous.
4. Relier le nouveau rendez-vous à l'ancien.
5. Marquer l'ancien comme `rescheduled`.
6. Enregistrer le motif.
7. Reprogrammer les notifications.
8. Déclencher `appointment.rescheduled`.

L'historique initial doit rester accessible.

## 7.9 Tableau des transitions autorisées

| Statut initial | Statut final | Autorisé                        |
| -------------- | ------------ | ------------------------------- |
| pending        | confirmed    | Oui                             |
| pending        | cancelled    | Oui                             |
| confirmed      | in_progress  | Oui                             |
| confirmed      | cancelled    | Oui                             |
| confirmed      | no_show      | Oui                             |
| confirmed      | rescheduled  | Oui                             |
| in_progress    | completed    | Oui                             |
| in_progress    | cancelled    | Selon permission exceptionnelle |
| completed      | cancelled    | Non                             |
| cancelled      | confirmed    | Non                             |
| no_show        | confirmed    | Non                             |
| rescheduled    | confirmed    | Non                             |

Toute transition non prévue doit être refusée par la logique métier.

## 7.10 Checklists et rapports d'intervention (Phase 8, décisions explicites du 2026-12-15)

Section absente de la documentation source — ajoutée ici lors de l'implémentation de la Phase 8 (`03_DATABASE_SCHEMA.md` §7 ne couvrait que le schéma, jamais les règles métier).

**Checklists** : catalogues de contrôle réutilisables, éventuellement liés à un service (`service_id` nullable — une checklist peut être générique ou spécifique). Jamais supprimées, seulement activées/désactivées (même règle que `services`, §6.3). La désactivation n'affecte aucun rapport déjà soumis (voir snapshot ci-dessous).

**Soumission d'un rapport** :

- Une intervention doit être au statut `completed` pour qu'un rapport puisse y être soumis — aucune soumission sur une intervention `scheduled`/`confirmed`/`in_progress`/`cancelled`/`no_show`.
- Un owner/manager peut soumettre un rapport pour n'importe quelle intervention `completed` de son organisation. Un employee ne peut soumettre que pour une intervention `completed` à laquelle il est explicitement affecté (`appointment_assignments`).
- Une checklist est optionnelle : un rapport peut ne contenir que des notes et/ou des photos.
- Si une checklist est choisie, `checklist_answers` doit couvrir exactement l'ensemble de ses éléments actifs au moment de la soumission — ni réponse manquante, ni réponse surnuméraire, ni doublon, ni élément étranger à la checklist choisie ou à l'organisation.
- Au moment de la soumission, une copie figée (`checklist_snapshot`) des éléments de la checklist utilisée (libellé, position) est enregistrée aux côtés des réponses. L'affichage ultérieur d'un rapport relit toujours ce snapshot, jamais l'état courant de la checklist.
- L'auteur (`submitted_by`) et l'horodatage (`submitted_at`) sont systématiquement déterminés côté serveur depuis le contexte authentifié — jamais acceptés depuis le navigateur.

**Immutabilité et corrections (append-only)** :

- Un rapport soumis ne peut plus jamais être modifié ni supprimé depuis l'interface, quel que soit le rôle — y compris owner.
- Si une correction est nécessaire, un **nouveau** rapport est soumis, référençant l'ancien via `corrects_report_id`. L'ancien rapport reste intégralement consultable, inchangé.
- Une intervention peut ainsi porter plusieurs rapports au fil du temps (rapport initial + corrections successives) — aucune contrainte d'unicité sur `appointment_id`.

**Photos de rapport** : les photos associées à un rapport sont les mêmes lignes `appointment_photos` que celles de l'intervention (§6, Phase 7.1) — jamais une table séparée. Une photo peut être prise avant la soumission d'un rapport (pendant l'intervention) et rattachée a posteriori, ou directement au moment de la soumission.

---

# 8. GESTION DES DISPONIBILITÉS

## 8.1 Horaires professionnels

Chaque entreprise peut définir :

- Jours travaillés.
- Heure d'ouverture.
- Heure de fermeture.
- Pauses.
- Jours de fermeture.
- Horaires particuliers.

## 8.2 Disponibilités des employés

Chaque employé peut posséder son propre calendrier.

La disponibilité réelle dépend de :

- Horaires de l'entreprise.
- Horaires individuels.
- Congés.
- Absences.
- Rendez-vous existants.
- Durée du service.
- Temps de préparation éventuel.

## 8.3 Prévention des doubles réservations

Le système doit empêcher deux rendez-vous incompatibles d'occuper simultanément la même ressource.

Cette règle doit être protégée au niveau du traitement serveur et de la base de données.

Une simple vérification côté interface PWA ne suffit pas.

En cas de deux demandes simultanées, une seule réservation incompatible doit être acceptée.

## 8.4 Fuseaux horaires

Toutes les dates doivent être manipulées de manière cohérente.

Recommandation :

- Stockage des instants en UTC.
- Conservation du fuseau horaire de l'entreprise.
- Conversion pour l'affichage.
- Validation des horaires dans le fuseau local de l'entreprise.

---

# 9. CYCLE DE VIE DES DEVIS

## 9.1 Statuts officiels

| Statut      | Signification          |
| ----------- | ---------------------- |
| `draft`     | Brouillon              |
| `sent`      | Envoyé au client       |
| `viewed`    | Consulté par le client |
| `accepted`  | Accepté                |
| `rejected`  | Refusé                 |
| `expired`   | Expiré                 |
| `cancelled` | Annulé                 |

## 9.2 Création d'un devis

Un devis doit contenir :

- Numéro unique.
- Entreprise.
- Client.
- Date de création.
- Date d'expiration.
- Lignes de prestations.
- Quantités.
- Prix unitaires.
- Remises.
- TVA.
- Total HT.
- Total TVA.
- Total TTC.
- Conditions commerciales.
- Notes.

Les montants doivent être calculés côté serveur.

La devise doit être celle définie pour le document.

## 9.3 Calcul des montants

Pour chaque ligne :

`Total ligne HT = Quantité × Prix unitaire HT - Remise`

Puis :

`Total HT = Somme des totaux des lignes HT`

`Total TVA = Somme des montants de TVA par ligne`

`Total TTC = Total HT + Total TVA`

Les règles d'arrondi doivent être centralisées afin d'obtenir les mêmes résultats dans l'API, les documents PDF et les rapports.

## 9.4 Envoi du devis

Lorsqu'un devis est envoyé :

1. Vérifier qu'il est complet.
2. Vérifier que son statut est `draft`.
3. Générer une version documentaire.
4. Enregistrer sa date d'envoi.
5. Modifier son statut en `sent`.
6. Déclencher `quote.sent`.
7. Envoyer le document au client selon le canal configuré.

Un devis envoyé doit conserver une version figée de son contenu.

## 9.5 Consultation du devis

Lorsque le client consulte un devis via un lien sécurisé :

- Enregistrer la date de première consultation.
- Modifier le statut en `viewed` si le devis était `sent`.
- Déclencher `quote.viewed`.

Les consultations ultérieures peuvent être historisées sans répéter l'événement initial.

## 9.6 Acceptation

Lorsqu'un devis est accepté :

1. Vérifier son authenticité.
2. Vérifier son statut.
3. Vérifier sa date d'expiration.
4. Vérifier que le devis n'a pas déjà été accepté ou refusé.
5. Enregistrer la preuve d'acceptation.
6. Modifier le statut.
7. Déclencher `quote.accepted`.

Une acceptation doit être traçable : identité ou moyen d'identification du signataire, date, version acceptée et origine de l'action.

## 9.7 Refus

Lorsqu'un client refuse un devis :

- Enregistrer la date.
- Enregistrer le motif si communiqué.
- Modifier le statut en `rejected`.
- Déclencher `quote.rejected`.

## 9.8 Expiration automatique

Une tâche planifiée doit identifier les devis dont la date d'expiration est dépassée.

Conditions :

- Statut `sent` ou `viewed`.
- Date d'expiration dépassée.

Actions :

- Modifier le statut en `expired`.
- Enregistrer l'événement.
- Notifier l'entreprise si configuré.

Un devis accepté ne doit jamais être automatiquement expiré.

## 9.9 Modification d'un devis

Un devis en brouillon peut être modifié.

Un devis déjà envoyé ne doit pas être modifié silencieusement.

Si une correction est nécessaire :

- Créer une nouvelle version.
- Conserver l'ancienne.
- Invalider l'ancienne proposition si nécessaire.
- Informer le client.
- Demander une nouvelle acceptation lorsque le contenu contractuel change.

---

# 10. CYCLE DE VIE DES FACTURES

## 10.1 Statuts officiels

| Statut           | Signification                     |
| ---------------- | --------------------------------- |
| `draft`          | Brouillon                         |
| `issued`         | Émise                             |
| `partially_paid` | Partiellement payée               |
| `paid`           | Entièrement payée                 |
| `overdue`        | En retard                         |
| `cancelled`      | Annulée selon procédure autorisée |

Une facture émise doit être traitée comme un document historique.

Les règles de correction et d'annulation doivent respecter la législation applicable.

## 10.2 Création d'une facture

Une facture peut être créée :

- Manuellement.
- À partir d'un devis accepté.
- À partir d'un rendez-vous terminé.
- À partir d'une opération commerciale autorisée.

Le système doit reprendre les informations nécessaires du client et des prestations.

Une facture issue d'un devis doit conserver la référence du devis d'origine.

## 10.3 Émission d'une facture

Avant émission, vérifier :

1. L'existence du client.
2. La présence des informations obligatoires.
3. La validité des lignes.
4. La cohérence des montants.
5. Les règles fiscales.
6. L'unicité du numéro.
7. Les informations de l'entreprise.

Après émission :

- Attribuer le numéro définitif selon la séquence configurée.
- Enregistrer la date d'émission.
- Figer les informations documentaires.
- Générer le PDF.
- Déclencher `invoice.issued`.

Une facture émise ne doit pas pouvoir être supprimée comme un simple brouillon.

## 10.4 Échéances

Une facture peut posséder :

- Une date d'émission.
- Une date d'échéance.
- Des conditions de paiement.

Lorsque la date d'échéance est dépassée et que le solde reste positif, elle devient `overdue`.

## 10.5 Paiement partiel

Une facture peut recevoir plusieurs paiements.

Exemple :

- Total facture : 100 000 FCFA.
- Premier paiement : 40 000 FCFA.
- Deuxième paiement : 30 000 FCFA.
- Troisième paiement : 30 000 FCFA.

Après le premier paiement :

`Montant payé = 40 000 FCFA`

`Solde restant = 60 000 FCFA`

Statut : `partially_paid`.

Après le dernier paiement :

`Montant payé = 100 000 FCFA`

`Solde restant = 0 FCFA`

Statut : `paid`.

Le statut doit être déterminé à partir des paiements valides et comptabilisés.

## 10.6 Annulation et correction

Une facture émise ne doit jamais être supprimée physiquement pour corriger une erreur.

Selon les règles applicables, utiliser :

- Une facture rectificative.
- Un avoir.
- Une procédure d'annulation autorisée.

Les opérations doivent rester traçables.

---

# 11. RÈGLES MÉTIER DES PAIEMENTS

## 11.1 Moyens de paiement

ServiceFlow doit pouvoir prendre en charge, selon les intégrations disponibles :

- Espèces.
- Virement bancaire.
- Carte bancaire.
- Mobile Money.
- Paiement par lien.
- Autres moyens configurés.

La disponibilité réelle des moyens dépend des fournisseurs de paiement intégrés et du pays concerné.

## 11.2 Enregistrement d'un paiement

Un paiement doit contenir :

- Entreprise.
- Client.
- Facture associée si applicable.
- Montant.
- Devise.
- Moyen de paiement.
- Référence externe éventuelle.
- Statut.
- Date.
- Utilisateur responsable.

## 11.3 Statuts des paiements

| Statut               | Signification           |
| -------------------- | ----------------------- |
| `pending`            | En attente              |
| `processing`         | En cours de traitement  |
| `completed`          | Paiement confirmé       |
| `failed`             | Échec                   |
| `cancelled`          | Annulé                  |
| `refunded`           | Remboursé intégralement |
| `partially_refunded` | Partiellement remboursé |

## 11.4 Confirmation d'un paiement

Un paiement ne doit être considéré comme encaissé qu'après confirmation fiable.

Pour les paiements en ligne :

1. Créer la transaction.
2. Envoyer la demande au prestataire.
3. Attendre le résultat.
4. Vérifier la signature du webhook.
5. Vérifier la référence de transaction.
6. Vérifier le montant et la devise.
7. Vérifier l'absence de traitement antérieur.
8. Enregistrer le paiement.
9. Mettre à jour la facture.
10. Déclencher `payment.completed`.

Une réponse provenant uniquement du navigateur du client ne constitue pas une preuve suffisante de paiement.

## 11.5 Idempotence

Un même événement de paiement ne doit jamais être comptabilisé plusieurs fois.

Chaque transaction externe doit posséder une référence unique exploitable pour empêcher les doublons.

Les webhooks doivent pouvoir être reçus plusieurs fois sans provoquer plusieurs encaissements.

## 11.6 Remboursement

Le remboursement doit être une opération distincte du paiement initial.

Conditions :

- Le paiement existe.
- Le paiement a été confirmé.
- Le montant remboursé ne dépasse pas le montant restant remboursable.
- L'utilisateur possède la permission nécessaire.
- Le motif est enregistré.

Exemple :

Paiement initial : 50 000 FCFA.

Premier remboursement : 10 000 FCFA.

Deuxième remboursement : 15 000 FCFA.

Total remboursé : 25 000 FCFA.

Montant restant remboursable : 25 000 FCFA.

Le système doit conserver les deux opérations de remboursement.

## 11.7 Remboursement échoué

Si le prestataire refuse un remboursement :

- Ne pas marquer le remboursement comme terminé.
- Conserver la tentative.
- Enregistrer l'erreur.
- Informer l'utilisateur autorisé.
- Permettre une nouvelle tentative contrôlée.

## 11.8 Rapprochement financier

Le système doit pouvoir identifier les écarts entre :

- Paiements enregistrés.
- Transactions du prestataire.
- Remboursements.
- Factures.
- Montants réellement encaissés.

Les écarts doivent être signalés pour vérification.

---

# 12. RÈGLES MÉTIER DU MODULE DÉPENSES

## 12.1 Création d'une dépense

Une dépense doit contenir :

- Description.
- Catégorie.
- Montant.
- Devise.
- Date.
- Fournisseur éventuel.
- Moyen de paiement.
- Justificatif.
- Notes.

## 12.2 Validation

Une dépense peut être :

- En brouillon.
- En attente de validation.
- Validée.
- Refusée.

Le circuit dépend des permissions configurées.

## 12.3 Modification et suppression

Une dépense validée ne doit pas être modifiée sans traçabilité.

Une correction doit créer une trace de modification ou une opération corrective.

## 12.4 Impact sur les rapports

Les dépenses validées doivent être prises en compte dans les indicateurs financiers.

Les dépenses en brouillon ou refusées ne doivent pas être intégrées aux totaux des dépenses validées.

---

# 13. INTERACTIONS ENTRE LES MODULES

Les modules de ServiceFlow ne doivent pas fonctionner de manière isolée.

Ils doivent échanger des événements et maintenir une cohérence globale.

## 13.1 Rendez-vous → Clients

Lorsqu'un rendez-vous est créé :

- Associer le client.
- Ajouter l'événement à son historique.
- Mettre à jour les statistiques de fréquentation.

## 13.2 Rendez-vous → Services

Le rendez-vous conserve un instantané :

- Nom du service.
- Durée.
- Prix.
- TVA applicable.

Les modifications ultérieures du catalogue ne doivent pas modifier les rendez-vous existants.

## 13.3 Rendez-vous → Factures

Un rendez-vous terminé peut permettre la création d'une facture.

La création automatique doit dépendre des paramètres de l'entreprise.

Une même prestation ne doit pas être facturée deux fois par erreur.

## 13.4 Devis → Factures

Un devis accepté peut être transformé en facture.

Le système doit :

- Reprendre les lignes.
- Reprendre les montants.
- Reprendre les informations client.
- Conserver la référence du devis.
- Empêcher une conversion accidentelle multiple.

Plusieurs factures peuvent néanmoins être autorisées lorsque le processus métier prévoit une facturation par étapes.

## 13.5 Factures → Paiements

Lorsqu'un paiement est confirmé :

- Mettre à jour le montant payé.
- Recalculer le solde.
- Actualiser le statut de la facture.
- Mettre à jour les indicateurs financiers.

## 13.6 Paiements → Rapports

Seuls les paiements confirmés doivent être comptabilisés comme encaissements.

Les paiements en attente ou échoués ne doivent pas être assimilés à des revenus encaissés.

Les remboursements doivent être présentés séparément.

## 13.7 Abonnements → Tous les modules

L'abonnement détermine les limites d'utilisation.

Il peut contrôler :

- Nombre de membres.
- Nombre de rendez-vous.
- Nombre de clients.
- Nombre de documents.
- Accès aux fonctionnalités avancées.
- Stockage disponible.

Une modification d'abonnement ne doit jamais supprimer automatiquement les données existantes.

---

# 14. SYSTÈME D'ÉVÉNEMENTS MÉTIER

ServiceFlow doit utiliser un système d'événements pour séparer les opérations principales des traitements secondaires.

## 14.1 Événements des entreprises

| Événement           | Déclencheur  |
| ------------------- | ------------ |
| `company.created`   | Création     |
| `company.updated`   | Modification |
| `company.suspended` | Suspension   |
| `company.activated` | Réactivation |

## 14.2 Événements des utilisateurs

| Événement           | Déclencheur          |
| ------------------- | -------------------- |
| `user.invited`      | Invitation           |
| `user.joined`       | Acceptation          |
| `user.updated`      | Modification         |
| `user.deactivated`  | Désactivation        |
| `user.role_changed` | Modification du rôle |

## 14.3 Événements des clients

| Événement         | Déclencheur  |
| ----------------- | ------------ |
| `client.created`  | Création     |
| `client.updated`  | Modification |
| `client.archived` | Archivage    |

## 14.4 Événements des rendez-vous

| Événement                 | Déclencheur  |
| ------------------------- | ------------ |
| `appointment.created`     | Création     |
| `appointment.confirmed`   | Confirmation |
| `appointment.started`     | Début        |
| `appointment.completed`   | Fin          |
| `appointment.cancelled`   | Annulation   |
| `appointment.rescheduled` | Déplacement  |
| `appointment.no_show`     | Absence      |

## 14.5 Événements des devis

| Événement         | Déclencheur  |
| ----------------- | ------------ |
| `quote.created`   | Création     |
| `quote.sent`      | Envoi        |
| `quote.viewed`    | Consultation |
| `quote.accepted`  | Acceptation  |
| `quote.rejected`  | Refus        |
| `quote.expired`   | Expiration   |
| `quote.cancelled` | Annulation   |

## 14.6 Événements des factures

| Événement                | Déclencheur          |
| ------------------------ | -------------------- |
| `invoice.created`        | Création             |
| `invoice.issued`         | Émission             |
| `invoice.partially_paid` | Paiement partiel     |
| `invoice.paid`           | Paiement intégral    |
| `invoice.overdue`        | Retard               |
| `invoice.cancelled`      | Annulation autorisée |

## 14.7 Événements des paiements

| Événement                    | Déclencheur              |
| ---------------------------- | ------------------------ |
| `payment.created`            | Création                 |
| `payment.processing`         | Traitement               |
| `payment.completed`          | Confirmation             |
| `payment.failed`             | Échec                    |
| `payment.refund_requested`   | Demande de remboursement |
| `payment.refunded`           | Remboursement            |
| `payment.partially_refunded` | Remboursement partiel    |

---

# 15. SYSTÈME DE NOTIFICATIONS

## 15.1 Objectif

Les notifications doivent informer les utilisateurs des événements importants.

Elles peuvent être envoyées par :

- Notification interne.
- Email.
- Notification push PWA.
- SMS via un fournisseur externe, si intégré.

La disponibilité de chaque canal doit être configurable.

## 15.2 Notifications liées aux rendez-vous

| Événement            | Destinataire      | Notification              |
| -------------------- | ----------------- | ------------------------- |
| Rendez-vous créé     | Employé           | Nouveau rendez-vous       |
| Rendez-vous créé     | Client            | Confirmation de réception |
| Rendez-vous confirmé | Client            | Confirmation              |
| Rendez-vous déplacé  | Client            | Nouveau créneau           |
| Rendez-vous annulé   | Client et employé | Annulation                |
| Rappel programmé     | Client            | Rappel                    |
| Rendez-vous terminé  | Client            | Demande d'avis éventuelle |

## 15.3 Notifications liées aux devis

| Événement      | Destinataire        |
| -------------- | ------------------- |
| Devis créé     | Employé responsable |
| Devis envoyé   | Client              |
| Devis consulté | Entreprise          |
| Devis accepté  | Entreprise          |
| Devis refusé   | Entreprise          |
| Devis expiré   | Entreprise          |

## 15.4 Notifications liées aux factures

| Événement             | Destinataire         |
| --------------------- | -------------------- |
| Facture émise         | Client               |
| Paiement reçu         | Entreprise et client |
| Facture bientôt échue | Entreprise           |
| Facture en retard     | Entreprise           |
| Facture payée         | Entreprise et client |

## 15.5 Notifications liées aux abonnements

| Événement                      | Destinataire |
| ------------------------------ | ------------ |
| Abonnement activé              | Propriétaire |
| Paiement d'abonnement confirmé | Propriétaire |
| Paiement échoué                | Propriétaire |
| Renouvellement prochain        | Propriétaire |
| Abonnement suspendu            | Propriétaire |
| Abonnement expiré              | Propriétaire |

## 15.6 Gestion des échecs

Si une notification échoue :

- Enregistrer l'échec.
- Conserver le message.
- Identifier le canal concerné.
- Programmer une nouvelle tentative si approprié.
- Éviter les envois répétés excessifs.

Une notification échouée ne doit pas annuler l'opération métier principale.

---

# 16. AUTOMATISATIONS DU SYSTÈME

ServiceFlow doit intégrer un système d'automatisation permettant d'exécuter certaines opérations sans intervention humaine.

Ces automatisations doivent être exécutées par des tâches planifiées Laravel et des jobs en arrière-plan.

## 16.1 Rappels automatiques des rendez-vous

L'entreprise doit pouvoir configurer les rappels.

Exemple de configuration :

| Moment          | Action                      |
| --------------- | --------------------------- |
| 24 heures avant | Premier rappel              |
| 2 heures avant  | Deuxième rappel             |
| À la création   | Notification de réservation |

Règles :

- Ne pas envoyer de rappel pour un rendez-vous annulé.
- Ne pas envoyer de rappel pour un rendez-vous terminé.
- Ne pas envoyer plusieurs fois le même rappel.
- Respecter les préférences de communication.
- Respecter le fuseau horaire de l'entreprise.

## 16.2 Expiration des devis

Une tâche planifiée doit rechercher les devis arrivés à expiration.

Fréquence recommandée : toutes les heures.

Actions :

1. Identifier les devis concernés.
2. Vérifier leur statut.
3. Vérifier leur date d'expiration.
4. Modifier leur statut.
5. Enregistrer l'événement.
6. Déclencher les notifications configurées.

## 16.3 Détection des factures en retard

Une tâche quotidienne doit rechercher les factures dont :

- La date d'échéance est dépassée.
- Le solde restant est supérieur à zéro.
- Le statut n'est pas annulé.

Le système doit :

- Actualiser le statut.
- Enregistrer le changement.
- Déclencher les notifications.
- Mettre à jour les rapports.

Une facture partiellement payée peut devenir en retard si son solde restant n'est pas réglé à échéance.

## 16.4 Renouvellement des abonnements

Le système doit surveiller les dates de renouvellement.

Avant chaque renouvellement :

1. Vérifier l'existence de l'abonnement.
2. Vérifier son statut.
3. Vérifier les informations de paiement.
4. Lancer le renouvellement selon le fournisseur.
5. Vérifier le résultat.
6. Actualiser la période d'abonnement.
7. Générer les documents nécessaires.
8. Notifier le propriétaire.

## 16.5 Nettoyage technique

Des tâches périodiques peuvent gérer :

- Invitations expirées.
- Jetons expirés.
- Notifications obsolètes.
- Fichiers temporaires.
- Sessions expirées.
- Journaux techniques arrivés à échéance.

Attention : le nettoyage technique ne doit jamais supprimer des documents comptables ou des historiques nécessaires.

## 16.6 Réconciliation des paiements

Une tâche périodique doit identifier les transactions qui restent dans un état intermédiaire.

Exemples :

- Paiement `pending` depuis trop longtemps.
- Paiement `processing` sans confirmation.
- Remboursement en attente.
- Écart entre le prestataire et ServiceFlow.

Le système doit déclencher une vérification, sans transformer arbitrairement une transaction en paiement confirmé.

---

# 17. GESTION DES ABONNEMENTS SAAS

Ce module contrôle l'accès commercial aux fonctionnalités de ServiceFlow.

## 17.1 Principes

Chaque entreprise possède un abonnement indépendant.

L'abonnement détermine :

- Les fonctionnalités accessibles.
- Les limites d'utilisation.
- La période de facturation.
- Le montant.
- Le statut commercial.

Le propriétaire de l'entreprise est responsable de la gestion de l'abonnement.

## 17.2 Statuts des abonnements

| Statut      | Description        |
| ----------- | ------------------ |
| `trialing`  | Période d'essai    |
| `active`    | Abonnement actif   |
| `past_due`  | Paiement en retard |
| `suspended` | Accès suspendu     |
| `cancelled` | Abonnement annulé  |
| `expired`   | Abonnement expiré  |

## 17.3 Souscription

Lorsqu'une entreprise choisit une formule :

1. Identifier l'entreprise.
2. Vérifier que l'utilisateur est autorisé.
3. Identifier le plan choisi.
4. Vérifier les conditions commerciales.
5. Créer la souscription.
6. Déterminer la période.
7. Déclencher le paiement si nécessaire.
8. Activer les fonctionnalités après confirmation.
9. Enregistrer l'événement `subscription.activated`.

Si le paiement échoue, l'abonnement ne doit pas être considéré comme payé.

Une période d'essai peut être activée sans paiement initial si les règles du plan le permettent.

## 17.4 Période d'essai

La période d'essai doit posséder :

- Une date de début.
- Une date de fin.
- Un plan associé.
- Des limites d'utilisation.
- Un statut.

À son expiration :

- Vérifier si une souscription payante a été activée.
- Si oui, maintenir les droits correspondants.
- Sinon, appliquer la politique d'expiration.
- Notifier le propriétaire.

## 17.5 Renouvellement

Lorsqu'un abonnement est renouvelé avec succès :

- Enregistrer le paiement.
- Actualiser les dates.
- Conserver l'historique.
- Maintenir les permissions.
- Déclencher `subscription.renewed`.

Un renouvellement ne doit pas être comptabilisé deux fois.

## 17.6 Échec de paiement

En cas d'échec :

1. Enregistrer la tentative.
2. Conserver le statut financier exact.
3. Déclencher `subscription.payment_failed`.
4. Notifier le propriétaire.
5. Appliquer la politique de relance.
6. Appliquer éventuellement une période de grâce.
7. Suspendre les fonctionnalités uniquement lorsque les conditions le prévoient.

## 17.7 Période de grâce

Une période de grâce peut être configurée par plan.

Pendant cette période :

- L'entreprise conserve temporairement les droits prévus par la politique commerciale.
- Des notifications sont envoyées.
- Les nouvelles tentatives de paiement peuvent être effectuées.
- Le système surveille la date limite.

À la fin de cette période, le système applique la politique de suspension.

## 17.8 Suspension

Lorsqu'un abonnement est suspendu :

- Bloquer les fonctionnalités soumises à abonnement.
- Empêcher les nouvelles opérations concernées.
- Conserver les données existantes.
- Maintenir l'accès aux informations nécessaires à la régularisation.
- Autoriser le paiement de régularisation.
- Informer le propriétaire.

La suspension ne doit pas supprimer les factures, rendez-vous ou clients.

## 17.9 Changement de formule

Le système doit permettre :

- La montée en gamme.
- La descente en gamme.
- Le changement de périodicité.

Pour une montée en gamme, l'application peut activer immédiatement les nouvelles fonctionnalités après validation commerciale et financière.

Pour une descente en gamme, les nouvelles limites doivent être appliquées selon une règle définie, idéalement à la prochaine période de facturation.

Si une entreprise dépasse la limite de son nouveau plan :

- Conserver les données existantes.
- Bloquer les nouvelles créations dépassant la limite.
- Informer le propriétaire.

## 17.10 Annulation

Lorsqu'un abonnement est annulé :

- Enregistrer la demande.
- Enregistrer le motif éventuel.
- Déterminer la date effective.
- Conserver les droits jusqu'à cette date si les conditions le prévoient.
- Informer le propriétaire.
- Conserver l'historique financier.

Une annulation d'abonnement ne doit jamais provoquer une suppression automatique des données de l'entreprise.

---

# 18. GESTION DES PLANS ET LIMITES

Chaque plan doit définir des limites configurables.

Exemple :

| Fonctionnalité         | Starter |     Pro |  Business |
| ---------------------- | ------: | ------: | --------: |
| Membres                |       2 |      10 | Illimité* |
| Clients                |     200 |   2 000 | Illimité* |
| Rendez-vous mensuels   |     100 |   1 000 | Illimité* |
| Devis                  |  Limité |  Étendu | Illimité* |
| Factures               |  Limité |  Étendu | Illimité* |
| Rapports avancés       |     Non |     Oui |       Oui |
| Notifications avancées |     Non |     Oui |       Oui |
| Gestion d'équipe       | Basique | Avancée |   Avancée |

_Illimité signifie qu'aucune limite commerciale fixe n'est appliquée, sous réserve des limites techniques et de la politique d'utilisation équitable._

## 18.1 Vérification des limites

Avant chaque création :

1. Identifier le plan actif.
2. Récupérer les limites applicables.
3. Calculer l'utilisation actuelle.
4. Vérifier la limite.
5. Autoriser ou refuser l'opération.

Cette vérification doit être effectuée côté serveur.

## 18.2 Dépassement des limites

Lorsqu'une limite est atteinte :

- Refuser la nouvelle création concernée.
- Retourner une erreur métier explicite.
- Informer l'utilisateur.
- Proposer une mise à niveau si approprié.

Les modifications d'éléments existants ne doivent pas être bloquées inutilement.

---

# 19. GESTION DES RAPPORTS ET INDICATEURS

Le module rapports doit exploiter les données validées des différents modules.

## 19.1 Chiffre d'affaires

ServiceFlow doit distinguer :

**Chiffre d'affaires facturé :**
Montant des factures émises sur une période.

**Encaissements :**
Montants des paiements effectivement confirmés sur une période.

**Remboursements :**
Montants des paiements effectivement remboursés.

Ces indicateurs ne doivent pas être confondus.

## 19.2 Dépenses

Les rapports doivent prendre en compte uniquement les dépenses validées.

## 19.3 Résultat opérationnel simplifié

Indicateur :

`Résultat simplifié = Encaissements - Remboursements - Dépenses`

Cet indicateur est un indicateur de gestion et ne doit pas être présenté comme un résultat comptable ou fiscal certifié.

## 19.4 Indicateurs des rendez-vous

Le système doit pouvoir calculer :

- Nombre de rendez-vous créés.
- Nombre de rendez-vous confirmés.
- Nombre de rendez-vous terminés.
- Nombre d'annulations.
- Nombre d'absences.
- Taux d'annulation.
- Taux d'absence.
- Répartition par service.
- Répartition par employé.

## 19.5 Indicateurs clients

- Nombre de nouveaux clients.
- Nombre de clients actifs.
- Nombre de clients récurrents.
- Nombre de rendez-vous par client.
- Fréquence de réservation.

## 19.6 Cohérence des rapports

Les rapports doivent respecter :

- Le tenant.
- La période sélectionnée.
- Le fuseau horaire.
- Les statuts métier.
- Les règles de comptabilisation.

Les opérations échouées, annulées ou non confirmées ne doivent pas être comptabilisées comme des opérations réussies.

---

# 20. CAS PARTICULIERS ET EXCEPTIONS

Cette section définit les comportements attendus dans les situations inhabituelles.

| Situation                                     | Comportement attendu                                            |
| --------------------------------------------- | --------------------------------------------------------------- |
| Client inexistant                             | Refuser la création du rendez-vous                              |
| Service désactivé                             | Refuser la nouvelle réservation                                 |
| Employé indisponible                          | Refuser le créneau                                              |
| Double réservation simultanée                 | Accepter une seule réservation incompatible                     |
| Rendez-vous annulé déjà annulé                | Retourner un résultat idempotent ou une erreur métier explicite |
| Rendez-vous terminé                           | Refuser une annulation normale                                  |
| Devis expiré                                  | Refuser son acceptation                                         |
| Devis déjà accepté                            | Empêcher une seconde acceptation                                |
| Facture déjà payée                            | Empêcher un encaissement supplémentaire non justifié            |
| Paiement échoué                               | Ne pas actualiser le montant encaissé                           |
| Webhook reçu plusieurs fois                   | Ne comptabiliser qu'une seule transaction                       |
| Remboursement supérieur au montant disponible | Refuser l'opération                                             |
| Abonnement expiré                             | Appliquer les restrictions prévues                              |
| Membre désactivé                              | Refuser ses accès                                               |
| Entreprise suspendue                          | Refuser les opérations non autorisées                           |
| Notification échouée                          | Conserver l'opération métier                                    |
| Fournisseur de paiement indisponible          | Conserver l'état intermédiaire et gérer la reprise              |
| Modification d'un service historique          | Ne pas modifier les documents existants                         |
| Suppression d'un client avec factures         | Empêcher la suppression physique                                |
| Dépassement du plan                           | Bloquer uniquement les opérations concernées                    |

## 20.1 Erreurs métier

Les erreurs doivent être explicites.

Exemples de codes internes :

| Code                         | Signification                         |
| ---------------------------- | ------------------------------------- |
| `APPOINTMENT_NOT_AVAILABLE`  | Créneau indisponible                  |
| `APPOINTMENT_INVALID_STATUS` | Transition interdite                  |
| `CLIENT_NOT_FOUND`           | Client introuvable                    |
| `SERVICE_INACTIVE`           | Service désactivé                     |
| `QUOTE_EXPIRED`              | Devis expiré                          |
| `QUOTE_ALREADY_PROCESSED`    | Devis déjà traité                     |
| `INVOICE_ALREADY_PAID`       | Facture déjà payée                    |
| `PAYMENT_FAILED`             | Paiement échoué                       |
| `REFUND_AMOUNT_EXCEEDED`     | Montant de remboursement dépassé      |
| `SUBSCRIPTION_INACTIVE`      | Abonnement inactif                    |
| `PLAN_LIMIT_REACHED`         | Limite du plan atteinte               |
| `TENANT_ACCESS_DENIED`       | Accès à une autre entreprise interdit |
| `PERMISSION_DENIED`          | Permission insuffisante               |

Les messages retournés au client ne doivent pas exposer d'informations techniques sensibles.

---

# 21. RÈGLES TECHNIQUES D'EXÉCUTION MÉTIER

Cette section établit les exigences que le développeur Laravel doit respecter pour garantir la fiabilité des traitements.

## 21.1 Transactions de base de données

Les opérations impliquant plusieurs modifications liées doivent utiliser des transactions.

Exemples :

- Création d'une entreprise et de son propriétaire.
- Création d'un rendez-vous et de ses données associées.
- Transformation d'un devis en facture.
- Enregistrement d'un paiement et actualisation de la facture.
- Changement d'abonnement et actualisation des droits.

Si une opération critique échoue, les modifications associées doivent être annulées.

## 21.2 Gestion de la concurrence

Deux utilisateurs peuvent effectuer simultanément une action sur la même ressource.

Le système doit gérer ces situations.

Exemples :

- Deux utilisateurs réservent le même créneau.
- Deux utilisateurs enregistrent un paiement.
- Deux utilisateurs acceptent le même devis.
- Deux administrateurs modifient le même membre.

Les protections peuvent utiliser :

- Transactions SQL.
- Verrous pessimistes (`lockForUpdate`).
- Contraintes d'unicité.
- Vérification du statut avant modification.
- Contrôle de version des données.

La stratégie doit être adaptée à chaque opération.

## 21.3 Jobs Laravel

Les traitements suivants doivent être exécutés en arrière-plan lorsque cela est pertinent :

- Envoi des emails.
- Envoi des notifications.
- Génération des PDF.
- Rappels des rendez-vous.
- Expiration des devis.
- Détection des factures en retard.
- Synchronisation des paiements.
- Renouvellement des abonnements.
- Nettoyage technique.

Les jobs doivent prévoir :

- Un nombre maximal de tentatives.
- Un délai entre les tentatives.
- Une gestion des erreurs.
- Une journalisation.
- Une protection contre les traitements en double.

Les jobs critiques doivent être idempotents.

## 21.4 Pattern Transactional Outbox

Pour les événements métier importants, ServiceFlow doit privilégier une architecture de type Transactional Outbox.

Principe :

1. Exécuter l'opération métier.
2. Enregistrer la modification métier.
3. Enregistrer l'événement à publier dans une table Outbox.
4. Valider la transaction.
5. Traiter l'événement en arrière-plan.
6. Marquer l'événement comme publié.

Cela permet d'éviter qu'une modification soit enregistrée sans que son événement associé soit pris en compte.

## 21.5 Historique des actions

Les opérations sensibles doivent enregistrer :

- Utilisateur responsable.
- Entreprise concernée.
- Action réalisée.
- Ressource concernée.
- Ancienne valeur si pertinente.
- Nouvelle valeur si pertinente.
- Date et heure.
- Origine de l'action.

Les mots de passe, jetons secrets et données de paiement sensibles ne doivent jamais être enregistrés dans les journaux.

---

# 22. STRUCTURE RECOMMANDÉE DANS LARAVEL

La logique métier ne doit pas être entièrement placée dans les contrôleurs API.

Les contrôleurs doivent principalement :

- Recevoir les requêtes.
- Appeler les traitements appropriés.
- Retourner les réponses.

Organisation recommandée :

```text
app/
│
├── Models/
│
├── Http/
│   ├── Controllers/
│   ├── Requests/
│   └── Resources/
│
├── Services/
│   ├── CompanyService.php
│   ├── ClientService.php
│   ├── AppointmentService.php
│   ├── AvailabilityService.php
│   ├── QuoteService.php
│   ├── InvoiceService.php
│   ├── PaymentService.php
│   ├── RefundService.php
│   ├── ExpenseService.php
│   ├── SubscriptionService.php
│   └── ReportService.php
│
├── Actions/
│   ├── Appointments/
│   ├── Quotes/
│   ├── Invoices/
│   ├── Payments/
│   └── Subscriptions/
│
├── Events/
│
├── Listeners/
│
├── Jobs/
│
├── Notifications/
│
├── Policies/
│
├── Enums/
│
└── Exceptions/
```

## 22.1 Responsabilités des composants

| Composant     | Responsabilité                       |
| ------------- | ------------------------------------ |
| Controllers   | Gestion des requêtes HTTP            |
| Form Requests | Validation des données entrantes     |
| Services      | Coordination de la logique métier    |
| Actions       | Exécution d'une opération précise    |
| Models        | Représentation des données           |
| Policies      | Autorisation des opérations          |
| Events        | Représentation des événements métier |
| Listeners     | Réaction aux événements              |
| Jobs          | Traitements asynchrones              |
| Notifications | Communication avec les utilisateurs  |
| Enums         | Gestion des statuts                  |
| Exceptions    | Gestion des erreurs métier           |

## 22.2 Règle importante

Un contrôleur ne doit jamais être le seul endroit où une règle métier critique est appliquée.

Par exemple, l'interdiction de doubler un paiement doit également être protégée dans le service métier et par les contraintes appropriées en base de données.

Cela permet de garantir la même règle que l'opération soit déclenchée depuis :

- L'API.
- Une tâche planifiée.
- Un job.
- Une commande Laravel.
- Une intégration externe.

---

# 23. TÂCHES PLANIFIÉES

Les tâches suivantes doivent être intégrées au système de planification Laravel.

| Tâche                                 | Fréquence recommandée           |
| ------------------------------------- | ------------------------------- |
| Rappels des rendez-vous               | Toutes les 5 minutes            |
| Expiration des devis                  | Toutes les heures               |
| Détection des factures en retard      | Une fois par jour               |
| Vérification des abonnements          | Toutes les heures               |
| Vérification des paiements en attente | Toutes les 15 minutes           |
| Vérification des remboursements       | Toutes les 30 minutes           |
| Expiration des invitations            | Toutes les heures               |
| Nettoyage des fichiers temporaires    | Une fois par jour               |
| Nettoyage des notifications anciennes | Selon politique de conservation |
| Vérification des événements Outbox    | Toutes les minutes              |

Ces fréquences sont des valeurs initiales recommandées. Elles pourront être ajustées selon la charge réelle.

Les tâches doivent être protégées contre les exécutions simultanées non souhaitées.

---

# 24. EXIGENCES DE TESTS

Avant la mise en production, chaque module doit disposer de tests automatisés.

## 24.1 Tests unitaires

Ils doivent vérifier les règles métier indépendamment de l'interface.

Exemples :

- Calcul d'un devis.
- Calcul du solde d'une facture.
- Vérification d'un remboursement.
- Vérification des limites d'abonnement.
- Validation des transitions de rendez-vous.

## 24.2 Tests d'intégration

Ils doivent vérifier les interactions entre les modules.

Exemples :

- Rendez-vous terminé → création de facture.
- Devis accepté → conversion en facture.
- Paiement confirmé → facture payée.
- Remboursement confirmé → actualisation des montants.
- Abonnement expiré → restriction des fonctionnalités.

## 24.3 Tests de sécurité

Vérifier notamment :

- Isolation entre entreprises.
- Permissions par rôle.
- Accès aux documents.
- Protection des webhooks.
- Protection contre les modifications non autorisées.
- Accès après désactivation d'un membre.

## 24.4 Tests de concurrence

Tester :

- Deux réservations simultanées.
- Deux paiements avec la même référence.
- Deux tentatives d'acceptation d'un devis.
- Deux demandes de remboursement simultanées.

## 24.5 Tests des automatisations

Vérifier :

- Envoi des rappels.
- Expiration des devis.
- Retards de paiement.
- Renouvellements.
- Notifications.
- Reprises après échec.

---

# 25. CRITÈRES D'ACCEPTATION DU DOCUMENT

Le développement du système métier sera considéré comme conforme lorsque les conditions suivantes seront satisfaites.

| ID     | Critère                                                   | Priorité |
| ------ | --------------------------------------------------------- | -------- |
| BL-001 | Les entreprises disposent de données isolées              | Critique |
| BL-002 | Les permissions sont vérifiées pour chaque opération      | Critique |
| BL-003 | Les rendez-vous respectent les transitions autorisées     | Critique |
| BL-004 | Les doubles réservations incompatibles sont empêchées     | Critique |
| BL-005 | Les devis respectent leur cycle de vie                    | Haute    |
| BL-006 | Les devis acceptés peuvent être transformés en factures   | Haute    |
| BL-007 | Les factures conservent leur historique                   | Critique |
| BL-008 | Les paiements ne peuvent pas être comptabilisés deux fois | Critique |
| BL-009 | Les remboursements respectent les montants disponibles    | Critique |
| BL-010 | Les abonnements contrôlent les fonctionnalités            | Critique |
| BL-011 | Les limites des plans sont contrôlées côté serveur        | Haute    |
| BL-012 | Les événements métier sont historisés                     | Haute    |
| BL-013 | Les notifications sont déclenchées selon les événements   | Haute    |
| BL-014 | Les automatisations fonctionnent sans doublons            | Haute    |
| BL-015 | Les rapports utilisent des données cohérentes             | Haute    |
| BL-016 | Les opérations critiques sont transactionnelles           | Critique |
| BL-017 | Les échecs de traitements sont journalisés                | Haute    |
| BL-018 | Les tests métier automatisés sont disponibles             | Critique |

---

# 26. ORDRE RECOMMANDÉ DE DÉVELOPPEMENT

Pour éviter de développer les modules dans un ordre incohérent, voici la séquence recommandée.

| Phase | Modules                     | Objectif                        |
| ----- | --------------------------- | ------------------------------- |
| 1     | Entreprises et utilisateurs | Fondations multi-tenant         |
| 2     | Rôles et permissions        | Sécurité                        |
| 3     | Clients                     | Gestion de la clientèle         |
| 4     | Services                    | Catalogue des prestations       |
| 5     | Disponibilités              | Gestion des calendriers         |
| 6     | Rendez-vous                 | Réservation et suivi            |
| 7     | Devis                       | Propositions commerciales       |
| 8     | Factures                    | Facturation                     |
| 9     | Paiements                   | Encaissements                   |
| 10    | Remboursements              | Gestion des retours financiers  |
| 11    | Dépenses                    | Gestion des sorties financières |
| 12    | Notifications               | Communication                   |
| 13    | Abonnements                 | Monétisation SaaS               |
| 14    | Rapports                    | Analyse de l'activité           |
| 15    | Automatisations             | Traitements périodiques         |
| 16    | Tests globaux               | Validation et stabilisation     |

Les fondations de sécurité et de multi-tenant doivent être développées avant les fonctionnalités métier.

---

# 27. DÉCISIONS MÉTIER À FIGER AVANT LE DÉVELOPPEMENT

Certaines décisions nécessitent une validation définitive avant leur implémentation.

| ID      | Décision           | Proposition initiale                                           |
| ------- | ------------------ | -------------------------------------------------------------- |
| DEC-001 | Fuseau horaire     | Fuseau configurable par entreprise                             |
| DEC-002 | Devise             | Devise configurable par entreprise                             |
| DEC-003 | Réservation        | Confirmation manuelle ou automatique selon configuration       |
| DEC-004 | Rappels            | 24 h et 2 h avant                                              |
| DEC-005 | Annulation         | Règles configurables par entreprise                            |
| DEC-006 | Acomptes           | Facultatifs                                                    |
| DEC-007 | Devis              | Acceptation via lien sécurisé                                  |
| DEC-008 | Factures           | Numérotation contrôlée et non ambiguë                          |
| DEC-009 | Paiements          | Confirmation par prestataire ou enregistrement manuel autorisé |
| DEC-010 | Remboursements     | Validation par utilisateur autorisé                            |
| DEC-011 | Abonnements        | Mensuels et annuels                                            |
| DEC-012 | Période de grâce   | Configurable                                                   |
| DEC-013 | Notifications      | Canaux configurables                                           |
| DEC-014 | Archivage          | Conservation selon les obligations applicables                 |
| DEC-015 | Changement de plan | Application selon les conditions commerciales                  |

Ces décisions doivent être confrontées aux documents 08, 09 et 10 avant leur validation définitive.

---

# 28. PRINCIPES NON NÉGOCIABLES POUR LE DÉVELOPPEMENT

Les règles suivantes doivent être respectées sur l'ensemble du projet.

1. Aucun traitement métier critique ne doit dépendre uniquement du frontend.
2. Aucun utilisateur ne doit accéder aux données d'une autre entreprise.
3. Aucun paiement ne doit être considéré comme encaissé sans confirmation fiable.
4. Aucun remboursement ne doit dépasser le montant remboursable.
5. Aucun devis accepté ne doit être modifié silencieusement.
6. Aucune facture émise ne doit être supprimée comme un brouillon.
7. Aucun rendez-vous incompatible ne doit être réservé deux fois.
8. Aucun changement d'abonnement ne doit supprimer les données existantes.
9. Aucune notification ne doit être envoyée plusieurs fois pour un même événement logique.
10. Aucune opération financière importante ne doit être exécutée sans traçabilité.
11. Toutes les transitions de statuts doivent être contrôlées côté serveur.
12. Toutes les limites commerciales doivent être vérifiées côté serveur.
13. Toutes les opérations sensibles doivent respecter les permissions.
14. Les erreurs des fournisseurs externes ne doivent pas corrompre les données internes.
15. Les règles métier doivent être testées automatiquement.

---

# 28bis. ADDENDUM — Architecture à trois portails, lots 0 à 8c (2026-12-21 à 2026-12-25)

> Écart documentaire assumé (même convention qu'en `04_SECURITY_AND_PERMISSIONS.md` §9bis) : les
> sections 7 et 10 ci-dessus décrivent la conception fonctionnelle d'origine. L'implémentation
> réelle de l'espace owner/manager/employé et du portail client (branche
> `feature/three-portal-architecture`) s'en écarte sur plusieurs points, listés ici comme
> référence à jour. En cas de contradiction avec les sections 7/10, **cet addendum fait foi**,
> et le code source cité (`app/Enums/*.php`) reste la source de vérité ultime.

## 28bis.1 Statuts réels des rendez-vous (corrige §7.1/§7.9)

Source de vérité : `app/Enums/AppointmentStatus.php`.

| Statut réel           | Différence avec §7.1                                                                                                                                                                                                  |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `scheduled`           | remplace `pending`                                                                                                                                                                                                    |
| `confirmed`           | inchangé                                                                                                                                                                                                              |
| `in_progress`         | inchangé                                                                                                                                                                                                              |
| `awaiting_validation` | **nouveau** (Lot 1) — voir 28bis.2                                                                                                                                                                                    |
| `completed`           | atteint uniquement depuis `awaiting_validation`, jamais directement                                                                                                                                                   |
| `cancelled`           | inchangé                                                                                                                                                                                                              |
| `no_show`             | inchangé                                                                                                                                                                                                              |
| `rescheduled`         | n'existe pas comme statut stocké ; un déplacement crée un nouveau rendez-vous et relie l'ancien via `rescheduled_to_appointment_id`, sans changer son statut final (`cancelled` ou laissé tel quel selon le contexte) |

## 28bis.2 Validation finale isolée (Lot 1)

Un employé qui termine son travail (`CompleteAppointment`) ne fait plus jamais passer la mission
à `completed` directement — seulement à `awaiting_validation`. Seul un owner/manager peut
ensuite :

- **Valider** (`ValidateAppointment`) → `completed`, seul moment où le client est notifié
  (`JobCompletedNotification`) ;
- **Renvoyer pour correction** (`RequestAppointmentCorrection`) → retour à `in_progress`, motif
  obligatoire, l'employé assigné est notifié (`JobSentBackForCorrectionNotification`, Lot 6).

Le client ne voit jamais `awaiting_validation` comme étape distincte : son suivi 4 étapes
l'affiche comme `in_progress` jusqu'à validation effective.

## 28bis.3 Demande client en texte libre et négociation de prix à un seul tour (corrige §7.2, Lot 2)

Un client n'est plus limité au catalogue de services (`service_id` optionnel, `title` en texte
libre obligatoire, photos et note vocale facultatives). Le prix n'est jamais négocié en
plusieurs tours :

1. Le client propose un prix indicatif (`proposed_price`, facultatif) et choisit son moyen de
   paiement prévu (`payment_collection_method` : espèces à l'employé ou paiement direct à
   l'entreprise).
2. Owner/manager répond par **une seule offre ferme** (prix + date/heure + employé pressenti,
   `AppointmentRequestController::offerPrice()`) — statut `awaiting_price_acceptance`.
3. Le client accepte (`ClientAppointmentRequestController::acceptOffer()`, crée la véritable
   `Appointment` via `CreateAppointment`) ou refuse (`declineOffer()`) — aucune contre-offre
   possible dans les deux cas.

Aucun employé n'est affecté, aucune mission réelle n'existe, tant que cette acceptation
explicite n'a pas eu lieu.

## 28bis.4 Ajustement de prix sur place (Lot 3)

Avant de démarrer une mission (jamais après), l'employé assigné peut proposer un nouveau prix si
le travail réel diffère de la demande (`ProposePriceAdjustment`). Owner/manager approuve (en
conservant le montant proposé ou en le corrigeant, `ApprovePriceAdjustment`) ou refuse
(`DeclinePriceAdjustment`). `StartAppointment` refuse explicitement de démarrer tant qu'un
ajustement reste `pending` — le prix doit être clair pour tout le monde avant le premier geste.

## 28bis.5 Chronomètre de mission (Lot 3)

`started_at`/`completed_at` sont des horodatages fixés exclusivement côté serveur (jamais
l'horloge du téléphone de l'employé, qui ne sert qu'à l'affichage d'un compteur local). La durée
réelle (`Appointment::actualDurationMinutes()`) est visible sur la page de la mission (owner,
manager, employé assigné) et dans le portail client une fois la mission démarrée/terminée.

## 28bis.6 Statuts réels des factures et règle de preuve de paiement (corrige §10.1, Lots 8c et correctif 2026-12-25)

Source de vérité : `app/Enums/InvoiceStatus.php` — `draft`/`issued`/`sent`/
`payment_pending_verification`/`paid`/`cancelled` (`partially_paid`/`overdue` ne sont jamais
stockés, calculés à la demande).

Une facture n'est **jamais** marquée `paid` par une simple déclaration de paiement, qu'elle
vienne du client ou de l'employé :

- **Paiement à distance** (Mobile Money, virement, tout moyen où le client paie directement
  l'entreprise) : preuve **obligatoire** (photo/capture, montant, date, référence) —
  `SubmitPaymentProof`, sans preuve la soumission est impossible.
- **Espèces remises en main propre à l'employé** : preuve photo **facultative** — l'employé
  déclare simplement "espèces reçues" (`SubmitCashReceivedDeclaration`), avec une photo en
  complément optionnel seulement.

Dans les deux cas, la facture passe à `payment_pending_verification` ("paiement à vérifier"),
jamais directement à `paid`. Seule la validation explicite d'un owner/manager
(`ValidatePaymentProof`) crée le paiement réel et marque la facture payée ; un refus
(`DeclinePaymentProof`) la rouvre vers son statut précédent avec motif obligatoire, le client
étant notifié dans les deux cas.

## 28bis.7 Messagerie interne vocale et textuelle (Lot 5)

Un fil de messages strictement interne à l'équipe (owner/manager/employé assigné à la mission),
jamais visible du client, permet de laisser une note texte et/ou vocale sur une mission
(`AppointmentInternalMessage`, table dédiée — jamais un simple drapeau sur le fil client
existant). Les fichiers audio suivent la même règle que les photos d'intervention : disque privé

- Gate systématique, jamais d'URL publique.

## 28bis.8 Portée des notifications opérationnelles owner/manager (corrige implicitement §15, correctif 2026-12-25)

Toute notification opérationnelle (nouvelle demande, message client, reprogrammation/annulation
demandée, preuve de paiement soumise, ajustement de prix proposé, mission en attente de
validation) atteint **owner ET manager** (`Organization::notifyOwnersAndManagers()`), le manager
ayant un accès FULL identique à owner sur ces modules (`04_SECURITY_AND_PERMISSIONS.md` §3.1).
Seules les notifications propres à l'abonnement ServiceFlow lui-même (essai, paiement
d'abonnement, résiliation) restent réservées à owner (`Organization::notifyOwners()`), cohérent
avec l'entrée de navigation "Billing", strictement owner-only.

## 28bis.9 Espace employé simplifié

La sidebar de l'employé ne comporte que Dashboard, Jobs, Checklists, Payments (montants en
espèces à encaisser sur ses propres missions uniquement) et Notifications — jamais Customers,
Services (présentation seulement, la lecture du catalogue reste autorisée en Policy),
Contracts, Team members ni Billing. La page des paramètres de l'organisation (coordonnées de
paiement comprises) n'est accessible qu'à owner (édition) et manager (lecture seule), jamais à
l'employé.

---

# 29. CONCLUSION

Le document 06 — BUSINESS_LOGIC_AND_WORKFLOWS constitue la référence fonctionnelle du comportement interne de ServiceFlow.

Il définit les règles applicables aux différents modules, les transitions de statuts, les opérations financières, les interactions, les événements, les notifications et les automatisations.

Il doit être utilisé conjointement avec :

| Document | Nom                          | Responsabilité                  |
| -------- | ---------------------------- | ------------------------------- |
| 07       | TECHNICAL_ARCHITECTURE       | Architecture technique          |
| 08       | DATABASE_SCHEMA              | Structure de la base de données |
| 09       | SECURITY_AND_PERMISSIONS     | Sécurité et autorisations       |
| 10       | API_SPECIFICATIONS           | Contrats API                    |
| 11       | BUSINESS_LOGIC_AND_WORKFLOWS | Comportement métier             |

**Règle de référence :** si une implémentation technique contredit une règle métier validée dans ce document, l'implémentation doit être corrigée ou faire l'objet d'une modification formelle des spécifications.

---

## PROCHAINE ÉTAPE RECOMMANDÉE

Je recommande maintenant de préparer :
