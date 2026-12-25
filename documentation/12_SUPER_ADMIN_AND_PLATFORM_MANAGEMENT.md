# 12 — SUPER ADMIN AND PLATFORM MANAGEMENT

> **Portée :** V3+ (différé)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Le compte "Super Admin" plateforme décrit ici correspond au rôle plateforme unique défini dans 04_SECURITY_AND_PERMISSIONS.md (guard d'authentification séparé, jamais mélangé au RBAC organisationnel). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 17 — SUPER_ADMIN_AND_PLATFORM_MANAGEMENT_SPECIFICATIONS)_

Ce document définira précisément le fonctionnement de l'administration centrale de ServiceFlow :

1. Tableau de bord Super Admin.
2. Gestion de toutes les entreprises.
3. Gestion des utilisateurs.
4. Gestion des abonnements.
5. Gestion des formules commerciales.
6. Gestion des paiements SaaS.
7. Gestion des remboursements.
8. Gestion des coupons.
9. Gestion des fonctionnalités globales.
10. Gestion des catégories d'activités.
11. Gestion des paramètres de la plateforme.
12. Gestion des notifications globales.
13. Gestion du support client.
14. Gestion des tickets.
15. Gestion des journaux d'activité.
16. Gestion des administrateurs.
17. Gestion des permissions internes.
18. Statistiques globales.
19. Surveillance de la plateforme.
20. Outils de maintenance.

Ce sera le document qui définira **le centre de contrôle complet de ServiceFlow**.

Nous allons maintenant définir le **document 12 — SUPER_ADMIN_AND_PLATFORM_MANAGEMENT_SPECIFICATIONS** de ServiceFlow.

Ce document est particulièrement stratégique : il définit l'administration centrale qui permettra à l'équipe propriétaire de ServiceFlow de contrôler, superviser, configurer et gérer l'ensemble de la plateforme SaaS.

L'objectif est de construire un véritable **back-office Super Admin**, indépendant des espaces de travail des entreprises clientes.

Je vais le structurer comme un document de référence technique et fonctionnel directement exploitable par les développeurs Laravel et frontend.

---

**Projet :** ServiceFlow  
**Document :** 17  
**Nom technique :** `SUPER_ADMIN_AND_PLATFORM_MANAGEMENT_SPECIFICATIONS`  
**Type :** Spécifications fonctionnelles et techniques  
**Statut :** Document de référence  
**Architecture :** SaaS Multi-Tenant  
**Backend :** Laravel API  
**Frontend :** PWA  
**Base de données :** PostgreSQL 16+ (décision définitive, voir `02_TECHNICAL_ARCHITECTURE.md`)  
**Langue principale :** Français

---

# 1. OBJECTIF DU MODULE SUPER ADMIN

Le module Super Admin représente le centre de contrôle global de ServiceFlow.

Il permet aux propriétaires et administrateurs autorisés de gérer l'intégralité de la plateforme.

Contrairement aux administrateurs des entreprises clientes, les Super Admins disposent de permissions à l'échelle de toute la plateforme.

Ils peuvent notamment :

- Consulter toutes les entreprises inscrites.
- Suspendre ou réactiver une entreprise.
- Consulter les utilisateurs de toutes les entreprises.
- Créer et modifier les abonnements.
- Configurer les formules commerciales.
- Superviser les transactions SaaS.
- Gérer les remboursements.
- Créer des coupons promotionnels.
- Activer ou désactiver des fonctionnalités.
- Consulter les statistiques globales.
- Gérer les administrateurs internes.
- Superviser les incidents techniques.
- Accéder aux journaux d'activité.
- Configurer les paramètres généraux de ServiceFlow.

## 1.1 Principe fondamental

Le Super Admin est indépendant des entreprises clientes.

Une entreprise ne doit jamais pouvoir accéder à l'administration centrale.

Les données administratives globales doivent être protégées par des permissions spécifiques.

---

# 2. ARCHITECTURE DU SUPER ADMIN

Le système sera organisé autour de trois espaces distincts.

| Espace                    | Utilisateur         | Accès                  |
| ------------------------- | ------------------- | ---------------------- |
| Administration centrale   | Super Admin         | Toute la plateforme    |
| Administration entreprise | Company Admin       | Son entreprise         |
| Espace utilisateur        | Employés et clients | Permissions attribuées |

## 2.1 Architecture technique

Le module Super Admin utilisera :

- Laravel pour le backend.
- API REST pour les communications.
- PWA pour l'interface.
- PostgreSQL pour le stockage.
- Laravel Sanctum pour l'authentification.
- Laravel Policies et Gates pour les permissions.
- Laravel Queues pour les traitements asynchrones.
- Laravel Notifications pour les notifications.

## 2.2 Séparation des données

Les données centrales seront séparées des données propres aux entreprises.

Exemples :

**Données globales :**

- Plans d'abonnement.
- Transactions SaaS.
- Coupons.
- Administrateurs internes.
- Paramètres globaux.
- Journaux administratifs.

**Données des entreprises :**

- Rendez-vous.
- Clients.
- Employés.
- Services.
- Factures.
- Paiements clients.

Les accès transversaux aux données des entreprises devront être explicitement autorisés et journalisés.

---

# 3. TABLEAU DE BORD SUPER ADMIN

Le tableau de bord constitue la page d'accueil de l'administration centrale.

## 3.1 Indicateurs principaux

Le tableau de bord devra afficher :

| Indicateur             | Description                                |
| ---------------------- | ------------------------------------------ |
| Total entreprises      | Nombre d'entreprises inscrites             |
| Entreprises actives    | Entreprises actuellement opérationnelles   |
| Entreprises suspendues | Entreprises bloquées                       |
| Nouveaux inscrits      | Entreprises récemment créées               |
| Total utilisateurs     | Nombre total de comptes utilisateurs       |
| Abonnements actifs     | Abonnements actuellement actifs            |
| Abonnements expirés    | Abonnements arrivés à expiration           |
| Revenus SaaS           | Revenus issus des abonnements              |
| Revenus mensuels       | Revenus encaissés sur le mois              |
| Revenus annuels        | Revenus encaissés sur l'année              |
| Paiements échoués      | Transactions non abouties                  |
| Taux de renouvellement | Proportion des abonnements renouvelés      |
| Tickets ouverts        | Nombre de demandes de support non résolues |

## 3.2 Graphiques

Le dashboard affichera :

1. Évolution des revenus.
2. Évolution des inscriptions.
3. Évolution des abonnements.
4. Répartition des entreprises par formule.
5. Répartition des entreprises par secteur.
6. Répartition géographique.
7. Évolution des paiements.
8. Évolution des résiliations.

## 3.3 Activités récentes

Afficher les événements récents :

- Nouvelle entreprise inscrite.
- Nouvel abonnement souscrit.
- Paiement reçu.
- Paiement échoué.
- Entreprise suspendue.
- Abonnement résilié.
- Ticket créé.
- Administrateur ajouté.

Chaque événement doit comporter :

- Type d'événement.
- Date et heure.
- Utilisateur concerné.
- Entreprise concernée si applicable.
- Description.

## 3.4 Filtres

Les données pourront être filtrées par :

- Aujourd'hui.
- Hier.
- 7 derniers jours.
- 30 derniers jours.
- Ce mois.
- Mois précédent.
- Cette année.
- Période personnalisée.

---

# 4. GESTION DES ENTREPRISES

Cette section permet de gérer toutes les entreprises inscrites sur ServiceFlow.

## 4.1 Liste des entreprises

La liste affichera :

| Champ             | Description                    |
| ----------------- | ------------------------------ |
| ID                | Identifiant entreprise         |
| Nom               | Nom commercial                 |
| Email             | Adresse email principale       |
| Téléphone         | Téléphone principal            |
| Pays              | Pays d'activité                |
| Secteur           | Catégorie d'activité           |
| Abonnement        | Formule actuelle               |
| Statut            | État du compte                 |
| Inscription       | Date de création               |
| Dernière activité | Dernière connexion ou activité |

## 4.2 Recherche

Recherche possible par :

- Nom commercial.
- Email.
- Téléphone.
- Identifiant.
- Pays.
- Secteur d'activité.

## 4.3 Filtres

- Entreprises actives.
- Entreprises suspendues.
- Entreprises en période d'essai.
- Entreprises sans abonnement.
- Entreprises avec abonnement actif.
- Entreprises avec abonnement expiré.
- Entreprises récemment inscrites.

## 4.4 Fiche entreprise

Chaque entreprise disposera d'une fiche administrative.

Elle contiendra :

**Informations générales**

- Identifiant.
- Nom commercial.
- Nom légal.
- Email.
- Téléphone.
- Adresse.
- Pays.
- Secteur d'activité.
- Date de création.

**Informations commerciales**

- Formule actuelle.
- Date de début d'abonnement.
- Date d'expiration.
- Statut de facturation.
- Historique des paiements.
- Historique des changements de formule.

**Informations d'utilisation**

- Nombre d'utilisateurs.
- Nombre de clients enregistrés.
- Nombre de rendez-vous.
- Nombre de factures.
- Dernière activité.

## 4.5 Actions administratives

Le Super Admin pourra :

- Consulter une entreprise.
- Modifier certaines informations administratives.
- Suspendre une entreprise.
- Réactiver une entreprise.
- Archiver une entreprise.
- Modifier son abonnement.
- Accorder une période d'essai.
- Accorder une extension exceptionnelle.
- Consulter ses transactions.
- Consulter ses journaux d'activité.

Toute action sensible devra demander une confirmation.

## 4.6 Suspension

Une entreprise suspendue ne pourra plus utiliser les fonctionnalités normales de son espace.

Le système devra prévoir plusieurs motifs :

- Impayé.
- Violation des conditions d'utilisation.
- Fraude suspectée.
- Demande de l'entreprise.
- Intervention administrative.

La suspension ne devra jamais supprimer automatiquement les données de l'entreprise.

Les accès de consultation ou d'exportation devront suivre une politique spécifique de suspension.

---

# 5. GESTION DES UTILISATEURS

Le Super Admin pourra consulter les comptes utilisateurs de toute la plateforme.

## 5.1 Liste des utilisateurs

Informations affichées :

- Identifiant.
- Nom complet.
- Email.
- Téléphone.
- Entreprise associée.
- Rôle dans l'entreprise.
- Statut.
- Date d'inscription.
- Dernière connexion.

## 5.2 Actions disponibles

- Consulter un utilisateur.
- Modifier certaines informations.
- Désactiver un compte.
- Réactiver un compte.
- Réinitialiser les mécanismes d'accès.
- Consulter son historique d'activité.
- Consulter ses entreprises associées.

## 5.3 Sécurité

Le Super Admin ne devra jamais pouvoir consulter les mots de passe des utilisateurs.

Les réinitialisations devront passer par un mécanisme sécurisé.

Les modifications sensibles devront être journalisées.

---

# 6. GESTION DES ABONNEMENTS

Cette section permettra de superviser tous les abonnements SaaS.

## 6.1 Liste des abonnements

| Champ          | Description          |
| -------------- | -------------------- |
| ID             | Identifiant          |
| Entreprise     | Entreprise concernée |
| Formule        | Plan souscrit        |
| Prix           | Montant              |
| Cycle          | Mensuel ou annuel    |
| Début          | Date de début        |
| Fin            | Date de fin          |
| Renouvellement | Date prévue          |
| Statut         | État actuel          |

## 6.2 Statuts possibles

- `trialing`
- `active`
- `past_due`
- `paused`
- `cancelled`
- `expired`
- `incomplete`

## 6.3 Actions

- Consulter un abonnement.
- Modifier une formule.
- Prolonger un abonnement.
- Suspendre un abonnement.
- Réactiver un abonnement.
- Annuler un abonnement.
- Accorder une période gratuite.
- Consulter les paiements associés.

Toute modification manuelle devra enregistrer :

- Administrateur responsable.
- Ancienne valeur.
- Nouvelle valeur.
- Date.
- Motif.

---

# 7. GESTION DES FORMULES COMMERCIALES

Le Super Admin pourra créer et administrer les différentes offres ServiceFlow.

## 7.1 Exemples de formules

Les noms et tarifs ci-dessous sont indicatifs.

| Formule      | Positionnement           |
| ------------ | ------------------------ |
| Free         | Découverte               |
| Starter      | Petite entreprise        |
| Professional | Entreprise en croissance |
| Business     | Entreprise structurée    |
| Enterprise   | Grande organisation      |

## 7.2 Informations d'une formule

Chaque formule possédera :

- Identifiant.
- Nom.
- Description.
- Prix mensuel.
- Prix annuel.
- Devise.
- Statut.
- Ordre d'affichage.
- Fonctionnalités incluses.
- Limites d'utilisation.

## 7.3 Limites configurables

Exemples :

- Nombre d'utilisateurs.
- Nombre d'établissements.
- Nombre de rendez-vous.
- Nombre de clients.
- Nombre de services.
- Espace de stockage.
- Nombre de notifications.
- Nombre d'intégrations.

Une limite pourra être :

- Illimitée.
- Fixe.
- Désactivée.

## 7.4 Gestion des changements

Lorsqu'une formule est modifiée, les changements devront être versionnés.

Les abonnements existants ne devront pas subir de modification tarifaire rétroactive sans règle explicite et communication appropriée.

---

# 8. GESTION DES PAIEMENTS SaaS

Cette section permettra de consulter toutes les transactions liées aux abonnements ServiceFlow.

Attention : il faut distinguer les paiements SaaS effectués par les entreprises de leurs paiements clients réalisés dans leurs propres activités.

## 8.1 Liste des transactions

| Champ      | Description             |
| ---------- | ----------------------- |
| ID         | Identifiant transaction |
| Entreprise | Entreprise cliente      |
| Abonnement | Abonnement associé      |
| Montant    | Montant payé            |
| Devise     | Devise                  |
| Passerelle | Fournisseur de paiement |
| Référence  | Référence externe       |
| Date       | Date de transaction     |
| Statut     | Résultat                |

## 8.2 Statuts

- `pending`
- `processing`
- `successful`
- `failed`
- `cancelled`
- `refunded`
- `partially_refunded`

## 8.3 Actions

- Consulter une transaction.
- Vérifier son statut.
- Consulter la réponse de la passerelle.
- Télécharger un justificatif.
- Consulter l'historique des événements.
- Déclencher une vérification auprès du fournisseur lorsque l'intégration le permet.

Une transaction ne devra jamais être marquée comme payée uniquement sur la base d'une action manuelle non vérifiée.

---

# 9. GESTION DES REMBOURSEMENTS

Le Super Admin pourra administrer les remboursements liés aux paiements SaaS.

## 9.1 Informations

Chaque remboursement devra comporter :

- Identifiant.
- Transaction initiale.
- Entreprise.
- Montant initial.
- Montant remboursé.
- Motif.
- Administrateur responsable.
- Date de demande.
- Date de traitement.
- Statut.

## 9.2 Statuts

- `requested`
- `under_review`
- `approved`
- `processing`
- `completed`
- `rejected`
- `failed`

## 9.3 Processus

1. Une demande de remboursement est créée.
2. Le système vérifie la transaction initiale.
3. Le montant remboursable est calculé.
4. Un administrateur examine la demande.
5. Le remboursement est approuvé ou refusé.
6. Si approuvé, la passerelle est sollicitée.
7. Le résultat est enregistré.
8. L'entreprise est notifiée.

Le système devra empêcher les remboursements dépassant le montant initial encaissé, en tenant compte des remboursements déjà effectués.

---

# 10. GESTION DES COUPONS

Le Super Admin pourra créer des campagnes promotionnelles.

## 10.1 Informations

Chaque coupon comportera :

- Code.
- Nom.
- Description.
- Type de réduction.
- Valeur.
- Date de début.
- Date de fin.
- Nombre maximal d'utilisations.
- Nombre maximal par entreprise.
- Formules concernées.
- Statut.

## 10.2 Types de réduction

- Pourcentage.
- Montant fixe.
- Période gratuite.
- Réduction sur le premier paiement.

## 10.3 Règles

Le système devra vérifier :

- Validité du code.
- Date d'expiration.
- Nombre d'utilisations.
- Éligibilité de l'entreprise.
- Éligibilité de la formule.
- Compatibilité avec d'autres promotions.

Chaque utilisation devra être enregistrée.

---

# 11. GESTION DES FONCTIONNALITÉS GLOBALES

Cette section permettra de contrôler les fonctionnalités disponibles sur ServiceFlow.

## 11.1 Feature Flags

Le Super Admin pourra activer ou désactiver certaines fonctionnalités.

Exemples :

| Fonctionnalité          | Clé technique            |
| ----------------------- | ------------------------ |
| Gestion des rendez-vous | `appointments`           |
| Gestion des clients     | `customers`              |
| Gestion des factures    | `invoicing`              |
| Gestion des devis       | `quotations`             |
| Gestion des stocks      | `inventory`              |
| Gestion des employés    | `employees`              |
| Notifications SMS       | `sms_notifications`      |
| Notifications WhatsApp  | `whatsapp_notifications` |
| Rapports avancés        | `advanced_reports`       |
| Multi-établissements    | `multiple_branches`      |

## 11.2 Niveaux d'activation

Une fonctionnalité pourra être :

- Activée globalement.
- Désactivée globalement.
- Activée pour certaines formules.
- Activée pour certaines entreprises.
- Activée temporairement.

## 11.3 Priorité des règles

Ordre de priorité :

1. Désactivation de sécurité globale.
2. Configuration exceptionnelle de la plateforme.
3. Configuration de l'entreprise.
4. Permissions de l'utilisateur.
5. Disponibilité dans la formule.

Une entreprise ne pourra jamais réactiver une fonctionnalité désactivée globalement pour des raisons de sécurité.

---

# 12. GESTION DES CATÉGORIES D'ACTIVITÉS

ServiceFlow devra prendre en charge plusieurs secteurs professionnels.

Exemples :

- Salons de coiffure.
- Instituts de beauté.
- Centres de bien-être.
- Cliniques et cabinets.
- Garages automobiles.
- Centres de formation.
- Agences de services.
- Entreprises de nettoyage.
- Consultants.
- Autres prestataires de services.

## 12.1 Gestion administrative

Le Super Admin pourra :

- Ajouter une catégorie.
- Modifier une catégorie.
- Désactiver une catégorie.
- Réorganiser les catégories.
- Ajouter une description.
- Ajouter une icône.
- Définir les modules recommandés.

La désactivation d'une catégorie ne devra pas supprimer les entreprises qui y sont déjà associées.

---

# 13. PARAMÈTRES GÉNÉRAUX DE LA PLATEFORME

Cette section centralise la configuration de ServiceFlow.

## 13.1 Paramètres généraux

- Nom de la plateforme.
- Logo.
- Favicon.
- Description.
- Email de contact.
- Téléphone de contact.
- Adresse officielle.
- Site web.
- Fuseau horaire par défaut.
- Langue par défaut.

## 13.2 Paramètres régionaux

- Devises disponibles.
- Langues disponibles.
- Formats de date.
- Formats numériques.
- Pays autorisés.
- Indicatifs téléphoniques.

## 13.3 Paramètres commerciaux

- Inscription ouverte ou fermée.
- Essai gratuit activé ou désactivé.
- Durée de l'essai gratuit.
- Renouvellement automatique.
- Paiement obligatoire.
- Politique de suspension.
- Politique de résiliation.

## 13.4 Paramètres techniques

- Mode maintenance.
- Limites API.
- Configuration des tâches planifiées.
- Configuration des files d'attente.
- Configuration des notifications.
- Paramètres de stockage.

Les secrets techniques ne devront jamais être affichés en clair dans l'interface.

---

# 14. NOTIFICATIONS GLOBALES

Le Super Admin pourra créer et envoyer des communications aux entreprises.

## 14.1 Types de notifications

- Maintenance programmée.
- Nouvelle fonctionnalité.
- Mise à jour importante.
- Incident technique.
- Alerte de sécurité.
- Information commerciale.
- Modification des conditions d'utilisation.

## 14.2 Canaux

- Notification dans l'application.
- Email.
- SMS.
- WhatsApp, si activé et autorisé.

## 14.3 Ciblage

Les notifications pourront être envoyées :

- À toutes les entreprises.
- À certaines entreprises.
- À un pays.
- À un secteur d'activité.
- À une formule.
- À une sélection d'utilisateurs.

## 14.4 Programmation

Une notification pourra être :

- Envoyée immédiatement.
- Programmée.
- Enregistrée comme brouillon.
- Annulée avant son envoi.

Le système devra conserver un historique des communications.

---

# 15. GESTION DU SUPPORT CLIENT

Cette section permettra à l'équipe ServiceFlow de traiter les demandes des entreprises.

## 15.1 Informations d'un ticket

- Identifiant.
- Entreprise.
- Utilisateur demandeur.
- Sujet.
- Description.
- Catégorie.
- Priorité.
- Statut.
- Administrateur assigné.
- Date de création.
- Date de résolution.

## 15.2 Catégories

- Problème technique.
- Facturation.
- Abonnement.
- Paiement.
- Utilisation de la plateforme.
- Sécurité.
- Autre.

## 15.3 Priorités

- Faible.
- Normale.
- Élevée.
- Critique.

## 15.4 Statuts

- `open`
- `assigned`
- `in_progress`
- `waiting_customer`
- `resolved`
- `closed`

## 15.5 Actions

- Consulter un ticket.
- Répondre.
- Ajouter une note interne.
- Assigner un administrateur.
- Modifier la priorité.
- Changer le statut.
- Joindre un fichier.
- Consulter l'historique.

Les notes internes ne devront jamais être visibles par l'entreprise cliente.

---

# 16. GESTION DES JOURNAUX D'ACTIVITÉ

Le système devra enregistrer les actions administratives importantes.

## 16.1 Événements enregistrés

Exemples :

- Connexion d'un Super Admin.
- Échec de connexion.
- Création d'une formule.
- Modification d'un tarif.
- Suspension d'une entreprise.
- Réactivation d'un compte.
- Remboursement.
- Modification des permissions.
- Changement des paramètres globaux.
- Exportation de données.
- Consultation exceptionnelle de données sensibles.

## 16.2 Informations enregistrées

Chaque journal devra contenir :

- Identifiant.
- Administrateur.
- Action.
- Module concerné.
- Type d'objet.
- Identifiant de l'objet.
- Anciennes valeurs pertinentes.
- Nouvelles valeurs pertinentes.
- Adresse IP.
- User-Agent.
- Date et heure.
- Motif de l'action si nécessaire.

## 16.3 Protection

Les journaux administratifs devront être :

- Non modifiables depuis l'interface normale.
- Protégés contre les suppressions non autorisées.
- Consultables selon les permissions.
- Conservés selon une politique définie.
- Exportables par les administrateurs autorisés.

---

# 17. GESTION DES ADMINISTRATEURS INTERNES

ServiceFlow pourra disposer de plusieurs administrateurs internes.

Il ne faut pas attribuer automatiquement les mêmes permissions à tous.

## 17.1 Rôles proposés

| Rôle            | Responsabilité                      |
| --------------- | ----------------------------------- |
| Super Owner     | Contrôle principal de la plateforme |
| Super Admin     | Administration globale              |
| Finance Admin   | Paiements et remboursements         |
| Support Admin   | Support client                      |
| Technical Admin | Surveillance technique              |
| Marketing Admin | Coupons et communications           |
| Read Only Admin | Consultation uniquement             |

## 17.2 Gestion

Le Super Owner pourra :

- Créer un administrateur.
- Modifier ses informations.
- Attribuer un rôle.
- Définir des permissions.
- Désactiver un compte.
- Réactiver un compte.
- Révoquer ses sessions.
- Consulter ses activités.

## 17.3 Protection

Les administrateurs internes devront obligatoirement bénéficier de :

- Authentification sécurisée.
- Vérification multifacteur (MFA).
- Gestion des sessions.
- Expiration des sessions.
- Journalisation des connexions.
- Protection contre les tentatives répétées.

Le rôle Super Owner devra être particulièrement protégé.

Il ne devra pas être possible de supprimer le dernier Super Owner actif.

---

# 18. GESTION DES PERMISSIONS INTERNES

Le système utilisera un modèle RBAC : Role-Based Access Control.

## 18.1 Permissions

Exemples :

```text
platform.dashboard.view

companies.view
companies.create
companies.update
companies.suspend
companies.activate

users.view
users.update
users.deactivate

subscriptions.view
subscriptions.update
subscriptions.cancel

plans.view
plans.create
plans.update
plans.delete

payments.view
payments.verify

refunds.view
refunds.approve
refunds.reject

coupons.view
coupons.create
coupons.update
coupons.delete

features.view
features.manage

settings.view
settings.update

support.view
support.reply
support.assign

audit_logs.view
audit_logs.export

admins.view
admins.create
admins.update
admins.delete

system.monitor
system.maintenance
```

## 18.2 Vérification des permissions

Toutes les permissions devront être contrôlées côté backend.

Masquer un bouton dans le frontend ne constitue pas une protection suffisante.

Chaque endpoint administratif devra vérifier les droits de l'administrateur connecté.

Les opérations particulièrement sensibles devront également appliquer une politique de confirmation renforcée.

---

# 19. STATISTIQUES GLOBALES

Le Super Admin devra disposer d'un module analytique central.

## 19.1 Statistiques commerciales

- MRR : revenus mensuels récurrents.
- ARR : revenus annuels récurrents.
- Total des revenus encaissés.
- Revenus par formule.
- Revenus par pays.
- Revenus par passerelle.
- Panier moyen.
- Taux de conversion.

## 19.2 Statistiques d'abonnement

- Nouveaux abonnements.
- Renouvellements.
- Résiliations.
- Abonnements actifs.
- Abonnements en retard.
- Taux de résiliation.
- Taux de rétention.

## 19.3 Statistiques d'utilisation

- Entreprises actives quotidiennement.
- Entreprises actives mensuellement.
- Utilisateurs actifs.
- Nombre de rendez-vous créés.
- Nombre de factures générées.
- Nombre de notifications envoyées.

## 19.4 Exportation

Les rapports pourront être exportés en :

- CSV.
- XLSX.
- PDF.

L'exportation devra respecter les permissions de l'administrateur.

---

# 20. SURVEILLANCE DE LA PLATEFORME

Ce module permettra de surveiller l'état technique de ServiceFlow.

## 20.1 Surveillance des services

Afficher l'état de :

- API Laravel.
- Base de données.
- Redis, si utilisé.
- Files d'attente.
- Tâches planifiées.
- Stockage de fichiers.
- Passerelles de paiement.
- Services email.
- Services SMS.
- Services WhatsApp.

## 20.2 Indicateurs techniques

- Temps de réponse API.
- Taux d'erreur HTTP.
- Nombre de requêtes.
- Temps moyen de traitement.
- Utilisation mémoire.
- Utilisation CPU.
- Espace disque.
- Taille des files d'attente.
- Échecs des tâches planifiées.

## 20.3 Alertes

Le système devra pouvoir détecter :

- Indisponibilité de l'API.
- Erreurs répétées.
- Problèmes de connexion à la base.
- Accumulation de tâches.
- Échec des notifications.
- Échec des paiements.
- Dépassement des seuils de ressources.

Les alertes critiques devront être transmises aux administrateurs techniques autorisés.

---

# 21. OUTILS DE MAINTENANCE

Le Super Admin devra disposer d'outils pour effectuer des opérations de maintenance contrôlées.

## 21.1 Mode maintenance

Permettre de :

- Activer le mode maintenance.
- Désactiver le mode maintenance.
- Configurer un message.
- Définir une période.
- Autoriser certaines adresses IP techniques si nécessaire.

L'administration centrale devra rester accessible aux administrateurs techniques autorisés.

## 21.2 Gestion des caches

Actions possibles :

- Vider le cache applicatif.
- Reconstruire le cache de configuration.
- Reconstruire le cache des routes.
- Vider certains caches métier autorisés.

## 21.3 Gestion des tâches

- Consulter les tâches échouées.
- Relancer une tâche.
- Consulter les files d'attente.
- Consulter les traitements programmés.

## 21.4 Sauvegardes

Le module devra afficher :

- Dernière sauvegarde.
- Date de sauvegarde.
- Taille.
- Type.
- Statut.
- Emplacement sécurisé.
- Résultat de la dernière vérification.

La restauration devra être une opération exceptionnelle, protégée et réservée aux administrateurs techniques autorisés.

**Important :** aucune opération de maintenance ne devra permettre la suppression accidentelle de l'ensemble des données de production.

---

# 22. STRUCTURE DES PAGES FRONTEND

Le frontend Super Admin sera organisé comme suit :

```text
/super-admin
│
├── /dashboard
│
├── /companies
│   ├── /list
│   ├── /details/:id
│   └── /suspended
│
├── /users
│   ├── /list
│   └── /details/:id
│
├── /subscriptions
│   ├── /list
│   └── /details/:id
│
├── /plans
│   ├── /list
│   ├── /create
│   └── /edit/:id
│
├── /payments
│   ├── /transactions
│   └── /details/:id
│
├── /refunds
│   ├── /list
│   └── /details/:id
│
├── /coupons
│   ├── /list
│   ├── /create
│   └── /edit/:id
│
├── /features
│
├── /business-categories
│
├── /notifications
│
├── /support
│   ├── /tickets
│   └── /details/:id
│
├── /admins
│
├── /roles-permissions
│
├── /audit-logs
│
├── /analytics
│
├── /monitoring
│
├── /maintenance
│
└── /settings
```

---

# 23. STRUCTURE DES TABLES DE BASE DE DONNÉES

Les tables suivantes sont proposées pour le module administratif central.

Elles devront être rapprochées du document 08 — DATABASE_SCHEMA avant les migrations définitives.

| Table                        | Fonction                          |
| ---------------------------- | --------------------------------- |
| `platform_admins`            | Administrateurs internes          |
| `platform_roles`             | Rôles internes                    |
| `platform_permissions`       | Permissions internes              |
| `platform_admin_roles`       | Association administrateurs-rôles |
| `platform_role_permissions`  | Association rôles-permissions     |
| `platform_settings`          | Paramètres globaux                |
| `platform_audit_logs`        | Journaux administratifs           |
| `platform_notifications`     | Notifications globales            |
| `platform_notification_logs` | Historique d'envoi                |
| `platform_feature_flags`     | Fonctionnalités globales          |
| `platform_feature_overrides` | Exceptions par entreprise         |
| `business_categories`        | Catégories d'activités            |
| `support_tickets`            | Tickets de support                |
| `support_ticket_messages`    | Messages des tickets              |
| `support_ticket_attachments` | Pièces jointes                    |
| `platform_announcements`     | Annonces générales                |
| `platform_maintenance_logs`  | Historique des maintenances       |
| `platform_system_alerts`     | Alertes techniques                |
| `platform_backup_logs`       | Historique des sauvegardes        |

### 23.1 Règles de conception

Toutes les tables administratives devront utiliser :

- Une clé primaire.
- Des dates `created_at` et `updated_at`.
- Des index adaptés.
- Des clés étrangères lorsque pertinentes.
- Des contraintes d'intégrité.
- Des statuts normalisés.

Les tables qui représentent des ressources globales ne devront pas recevoir artificiellement un `organization_id`.

En revanche, les tables relatives à une entreprise précise devront conserver une référence explicite à cette entreprise.

Les opérations financières devront également respecter les règles de traçabilité définies dans le document 16.

---

# 24. API ADMINISTRATIVE LARAVEL

Toutes les routes seront regroupées sous :

```text
/api/v1/super-admin
```

Elles devront utiliser un middleware d'authentification et une vérification des permissions.

## 24.1 Dashboard

```http
GET /dashboard
GET /dashboard/revenue
GET /dashboard/subscriptions
GET /dashboard/companies
GET /dashboard/activities
```

## 24.2 Entreprises

```http
GET    /companies
GET    /companies/{id}
PATCH  /companies/{id}
POST   /companies/{id}/suspend
POST   /companies/{id}/activate
POST   /companies/{id}/archive
GET    /companies/{id}/activity
GET    /companies/{id}/subscriptions
```

## 24.3 Utilisateurs

```http
GET    /users
GET    /users/{id}
PATCH  /users/{id}
POST   /users/{id}/deactivate
POST   /users/{id}/activate
POST   /users/{id}/revoke-sessions
```

## 24.4 Abonnements

```http
GET    /subscriptions
GET    /subscriptions/{id}
PATCH  /subscriptions/{id}
POST   /subscriptions/{id}/extend
POST   /subscriptions/{id}/pause
POST   /subscriptions/{id}/resume
POST   /subscriptions/{id}/cancel
```

## 24.5 Formules

```http
GET    /plans
POST   /plans
GET    /plans/{id}
PUT    /plans/{id}
DELETE /plans/{id}
```

La suppression devra être bloquée lorsqu'une formule est encore utilisée, sauf si une stratégie d'archivage est appliquée.

## 24.6 Paiements

```http
GET /payments
GET /payments/{id}
POST /payments/{id}/verify
GET /payments/{id}/events
```

## 24.7 Remboursements

```http
GET  /refunds
GET  /refunds/{id}
POST /refunds/{id}/approve
POST /refunds/{id}/reject
POST /refunds/{id}/process
```

## 24.8 Coupons

```http
GET    /coupons
POST   /coupons
GET    /coupons/{id}
PUT    /coupons/{id}
DELETE /coupons/{id}
```

## 24.9 Fonctionnalités

```http
GET   /features
POST  /features
PATCH /features/{id}
POST  /features/{id}/enable
POST  /features/{id}/disable
```

## 24.10 Support

```http
GET  /support/tickets
GET  /support/tickets/{id}
POST /support/tickets/{id}/reply
POST /support/tickets/{id}/assign
POST /support/tickets/{id}/resolve
POST /support/tickets/{id}/close
```

## 24.11 Administrateurs

```http
GET    /admins
POST   /admins
GET    /admins/{id}
PATCH  /admins/{id}
DELETE /admins/{id}
```

## 24.12 Journaux

```http
GET /audit-logs
GET /audit-logs/{id}
GET /audit-logs/export
```

## 24.13 Paramètres

```http
GET   /settings
PATCH /settings
```

## 24.14 Maintenance

```http
GET  /monitoring
GET  /monitoring/alerts
GET  /maintenance/status
POST /maintenance/enable
POST /maintenance/disable
GET  /maintenance/backups
```

Les opérations de maintenance devront être exposées uniquement aux administrateurs techniques autorisés.

---

# 25. SÉCURITÉ DU SUPER ADMIN

La sécurité de l'administration centrale est prioritaire.

## 25.1 Authentification

- Connexion par email et mot de passe.
- MFA obligatoire.
- Gestion sécurisée des sessions.
- Limitation des tentatives.
- Protection contre les attaques automatisées.
- Révocation des sessions.

## 25.2 Protection des routes

Toutes les routes devront vérifier :

1. Authentification.
2. Statut actif du compte.
3. Rôle administratif.
4. Permission spécifique.
5. Contexte de l'opération.
6. Validation des données.

## 25.3 Protection des données

Le système devra empêcher :

- L'accès non autorisé aux entreprises.
- L'élévation de privilèges.
- L'exposition des secrets.
- La modification des journaux.
- Les remboursements non autorisés.
- Les opérations financières répétées.
- Les accès administratifs non journalisés.

## 25.4 Accès exceptionnel aux entreprises

Si un administrateur doit intervenir dans l'espace d'une entreprise, le système devra utiliser un mécanisme d'accès exceptionnel :

- Autorisation spécifique.
- Motif obligatoire.
- Durée limitée.
- Permissions limitées.
- Journalisation complète.
- Possibilité de révocation immédiate.

L'usurpation silencieuse d'identité d'un utilisateur ou d'un administrateur d'entreprise est interdite.

---

# 26. RÈGLES MÉTIER IMPORTANTES

Les règles suivantes sont obligatoires.

**Règle 1 :** Une entreprise ne peut jamais accéder au Super Admin.

**Règle 2 :** Un Company Admin ne peut administrer que son entreprise.

**Règle 3 :** Un administrateur interne ne peut effectuer que les actions autorisées par ses permissions.

**Règle 4 :** Toute suspension d'entreprise doit être journalisée.

**Règle 5 :** Toute opération financière doit être traçable.

**Règle 6 :** Un remboursement ne peut pas dépasser le montant remboursable.

**Règle 7 :** Les modifications de formules doivent respecter les abonnements existants.

**Règle 8 :** Une fonctionnalité désactivée globalement ne peut pas être réactivée par une entreprise.

**Règle 9 :** Les données des entreprises ne doivent jamais être supprimées automatiquement lors d'une suspension.

**Règle 10 :** Le dernier Super Owner ne peut pas être supprimé ou désactivé.

**Règle 11 :** Les actions sensibles nécessitent une confirmation renforcée.

**Règle 12 :** Les événements administratifs importants doivent être journalisés.

**Règle 13 :** Les statistiques financières doivent être calculées à partir de données transactionnelles fiables.

**Règle 14 :** Les opérations administratives doivent être compatibles avec une architecture multi-tenant.

**Règle 15 :** Les actions sensibles doivent utiliser des mécanismes d'idempotence lorsque nécessaire.

---

# 27. TESTS ET CRITÈRES D'ACCEPTATION

Le module devra faire l'objet de tests spécifiques.

| Test                                        | Résultat attendu                         |
| ------------------------------------------- | ---------------------------------------- |
| Connexion Super Admin                       | Accès autorisé si authentifié            |
| Connexion Company Admin au Super Admin      | Accès refusé                             |
| Consultation des entreprises                | Liste globale autorisée selon permission |
| Suspension entreprise                       | Statut modifié et action journalisée     |
| Réactivation entreprise                     | Statut modifié correctement              |
| Modification d'un abonnement                | Historique conservé                      |
| Création d'une formule                      | Formule enregistrée                      |
| Paiement échoué                             | Aucun revenu encaissé comptabilisé       |
| Remboursement supérieur au montant autorisé | Opération refusée                        |
| Coupon expiré                               | Coupon refusé                            |
| Feature flag désactivé globalement          | Fonctionnalité inaccessible              |
| Ticket créé                                 | Ticket visible dans le support           |
| Administrateur sans permission              | Action refusée                           |
| Dernier Super Owner supprimé                | Opération refusée                        |
| Accès exceptionnel                          | Motif et durée enregistrés               |
| Consultation des journaux                   | Accès contrôlé                           |

## 27.1 Tests techniques obligatoires

- Tests unitaires Laravel.
- Tests API.
- Tests de permissions.
- Tests multi-tenant.
- Tests financiers.
- Tests de sécurité.
- Tests de charge.
- Tests de restauration des sauvegardes.
- Tests de journalisation.

---

# 28. ORGANISATION DU MENU SUPER ADMIN

Voici l'organisation recommandée de la navigation.

```text
SERVICEFLOW ADMIN

1. Tableau de bord

2. Entreprises
   - Toutes les entreprises
   - Entreprises actives
   - Entreprises suspendues

3. Utilisateurs
   - Tous les utilisateurs

4. Abonnements
   - Tous les abonnements
   - Abonnements actifs
   - Abonnements expirés

5. Offres commerciales
   - Formules
   - Coupons

6. Finances
   - Transactions SaaS
   - Remboursements
   - Revenus

7. Fonctionnalités
   - Modules
   - Feature Flags

8. Catégories d'activités

9. Communication
   - Notifications
   - Annonces

10. Support
    - Tickets
    - Tickets ouverts
    - Tickets résolus

11. Administration
    - Administrateurs
    - Rôles
    - Permissions

12. Surveillance
    - État des services
    - Alertes
    - Journaux d'activité

13. Maintenance
    - Cache
    - Files d'attente
    - Sauvegardes
    - Mode maintenance

14. Paramètres
    - Général
    - Régional
    - Commercial
    - Technique
```

---

# 29. ORDRE DE DÉVELOPPEMENT RECOMMANDÉ

Pour éviter les dépendances mal gérées, le développement devra suivre cet ordre :

| Phase | Module                       | Priorité |
| ----- | ---------------------------- | -------- |
| 1     | Authentification Super Admin | Critique |
| 2     | Rôles et permissions         | Critique |
| 3     | Dashboard                    | Haute    |
| 4     | Gestion des entreprises      | Haute    |
| 5     | Gestion des utilisateurs     | Haute    |
| 6     | Gestion des formules         | Haute    |
| 7     | Gestion des abonnements      | Haute    |
| 8     | Paiements SaaS               | Haute    |
| 9     | Remboursements               | Haute    |
| 10    | Coupons                      | Moyenne  |
| 11    | Feature Flags                | Haute    |
| 12    | Catégories d'activités       | Moyenne  |
| 13    | Paramètres globaux           | Haute    |
| 14    | Notifications                | Moyenne  |
| 15    | Support client               | Haute    |
| 16    | Journaux d'activité          | Critique |
| 17    | Gestion des administrateurs  | Haute    |
| 18    | Statistiques globales        | Moyenne  |
| 19    | Surveillance                 | Haute    |
| 20    | Maintenance                  | Haute    |

---

# 30. CONDITIONS FINALES DE VALIDATION

Le module Super Admin sera considéré comme terminé lorsque :

- L'administration centrale sera complètement indépendante des espaces entreprises.
- L'authentification administrative sera sécurisée.
- Les permissions seront appliquées côté backend.
- Les entreprises pourront être administrées globalement.
- Les utilisateurs pourront être supervisés.
- Les abonnements seront administrables.
- Les paiements SaaS seront consultables.
- Les remboursements seront contrôlés.
- Les formules commerciales seront configurables.
- Les coupons seront opérationnels.
- Les fonctionnalités globales seront contrôlables.
- Les catégories d'activités seront administrables.
- Les paramètres globaux seront configurables.
- Les notifications pourront être diffusées.
- Le support client sera opérationnel.
- Les journaux seront consultables et protégés.
- Les administrateurs internes pourront être gérés.
- Les statistiques globales seront disponibles.
- La surveillance technique sera opérationnelle.
- Les outils de maintenance seront sécurisés.
- Les tests de sécurité et multi-tenant seront validés.

---

# 31. CONCLUSION

Le document 17 définit le centre de contrôle administratif de ServiceFlow.

Il établit une séparation claire entre :

- Les propriétaires de la plateforme.
- Les administrateurs internes.
- Les entreprises clientes.
- Les utilisateurs des entreprises.

Il permet également de définir les responsabilités commerciales, financières, techniques et opérationnelles de l'administration centrale.

Ce document constitue une référence pour le développement du back-office Super Admin avec Laravel et PWA.

**Nom du document à conserver :**

`12_SUPER_ADMIN_AND_PLATFORM_MANAGEMENT_SPECIFICATIONS.md`

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous disposons maintenant de **17 grands documents de référence pour ServiceFlow**.

Je recommande de préparer le document suivant :
