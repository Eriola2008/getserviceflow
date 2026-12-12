# 17 — ACTIVITY LOG, AUDIT TRAIL AND SYSTEM HISTORY

> **Portée :** MVP V1 : journal d'activité minimal · chaînage cryptographique et audit avancé différés en V2+
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. La table `activity_logs` fait foi (doublon `audit_logs` écarté, voir 03_DATABASE_SCHEMA.md). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

*(Contenu source — ancien identifiant de document : 26 — ACTIVITY_LOG_AUDIT_TRAIL_AND_SYSTEM_HISTORY_SPECIFICATIONS)*

Ce document définira le système de traçabilité de ServiceFlow.

Il couvrira notamment :

1. Journal des activités.
2. Historique des actions des utilisateurs.
3. Audit des modifications.
4. Historique des clients.
5. Historique des projets.
6. Historique des tâches.
7. Historique des factures.
8. Traçabilité des paiements.
9. Historique des connexions.
10. Journal des modifications de permissions.
11. Historique des actions administratives.
12. Journal des événements système.
13. Détection des activités inhabituelles.
14. Conservation des journaux.
15. Exportation des historiques.
16. Recherche dans les journaux.
17. Protection contre la modification des logs.
18. Permissions d'accès aux historiques.
19. Architecture backend Laravel.
20. API et interface frontend PWA.

**Ce document sera particulièrement important pour assurer la transparence, la responsabilité et la traçabilité de toutes les opérations effectuées dans ServiceFlow.**



Nous passons au **document 26 de référence de ServiceFlow**.

Ce document sera consacré à la traçabilité complète des opérations réalisées sur la plateforme. Il devra permettre de savoir précisément **qui a effectué une action, quelle action a été effectuée, sur quel élément, à quel moment, depuis quel contexte et avec quel résultat**.

Il sera conçu en cohérence avec les documents précédents, notamment :

- 07 — TECHNICAL_ARCHITECTURE
- 14 — NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS
- 04 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS
- 03 — DATABASE_AND_DATA_MODEL_SPECIFICATIONS
- 05 — API_ARCHITECTURE_AND_ENDPOINTS_SPECIFICATIONS
- 07 — FRONTEND_ARCHITECTURE_AND_UI_UX_SPECIFICATIONS
- 15 — ADMINISTRATION_SETTINGS_AND_CONFIGURATION_SPECIFICATIONS
- 16 — SEARCH_GLOBAL_SEARCH_AND_FILTERING_SPECIFICATIONS

L'objectif est de construire un système centralisé, sécurisé, évolutif et adapté à une architecture SaaS multi-tenant avec Laravel et une interface PWA.

Voici le document complet, avec une approche professionnelle de conception logicielle. Il est destiné à servir directement de référence pour la conception, le développement et les tests de ServiceFlow.


**Projet :** ServiceFlow  
**Document :** 26  
**Catégorie :** Functional & Technical Specifications  
**Architecture :** SaaS Multi-Tenant  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Type de document :** Référence fonctionnelle et technique  
**Statut :** Spécifications de référence

---

# 1. INTRODUCTION

## 1.1. Présentation générale

Le système Activity Log, Audit Trail & System History de ServiceFlow constitue le mécanisme centralisé de traçabilité de toutes les opérations importantes réalisées sur la plateforme.

Il permet d'enregistrer, de conserver, de consulter et d'analyser les événements produits par :

- Les utilisateurs.
- Les administrateurs.
- Les responsables d'entreprise.
- Les membres des équipes.
- Les clients, lorsque des accès leur sont accordés.
- Les automatisations.
- Les processus internes.
- Les services backend.
- Les intégrations externes.
- Le système lui-même.

Chaque événement pertinent doit pouvoir être retracé et associé à son contexte.

## 1.2. Objectifs principaux

Le système doit permettre de :

1. Connaître l'auteur d'une action.
2. Identifier précisément l'action effectuée.
3. Identifier la ressource concernée.
4. Connaître la date et l'heure de l'événement.
5. Conserver les anciennes et nouvelles valeurs lorsque cela est nécessaire.
6. Identifier les opérations sensibles.
7. Détecter les activités inhabituelles.
8. Faciliter les investigations administratives.
9. Assurer la transparence des opérations.
10. Protéger les journaux contre les modifications non autorisées.
11. Faciliter les contrôles internes.
12. Fournir des historiques consultables et exportables.

## 1.3. Principes fondamentaux

Le système reposera sur les principes suivants :

- Centralisation des événements.
- Traçabilité complète des opérations importantes.
- Isolation stricte des données entre entreprises.
- Immutabilité logique des journaux d'audit.
- Horodatage fiable.
- Contrôle d'accès granulaire.
- Conservation configurable.
- Recherche performante.
- Protection des informations sensibles.
- Architecture évolutive.
- Séparation entre événements métier, journaux de sécurité et journaux techniques.

---

# 2. ARCHITECTURE GÉNÉRALE DU SYSTÈME

## 2.1. Composants principaux

Le système sera composé des modules suivants :

1. Activity Log Engine.
2. Audit Trail Engine.
3. Entity History Engine.
4. Authentication History Engine.
5. Permission Change Tracker.
6. Administrative Activity Logger.
7. System Event Logger.
8. Suspicious Activity Detection Engine.
9. Log Retention Manager.
10. Log Search Engine.
11. Log Export Engine.
12. Audit Integrity Protection Engine.

## 2.2. Architecture logique

Flux général :

User Action / System Action

↓

Laravel Middleware / Application Services

↓

Event Detection

↓

Activity & Audit Event Dispatcher

↓

Audit Logging Services

↓

Database Storage

↓

Integrity Verification

↓

Search & Filtering Engine

↓

API Layer

↓

PWA Activity & History Interface

## 2.3. Séparation des journaux

ServiceFlow distinguera quatre catégories principales.

### A. Activity Logs

Enregistrent les activités réalisées par les utilisateurs.

Exemples :

- Création d'un client.
- Modification d'un projet.
- Attribution d'une tâche.
- Ajout d'un commentaire.
- Création d'une facture.

### B. Audit Logs

Enregistrent les opérations sensibles nécessitant une traçabilité renforcée.

Exemples :

- Modification des permissions.
- Suppression d'un utilisateur.
- Changement des paramètres de sécurité.
- Modification d'une facture validée.
- Changement des informations financières.

### C. Authentication Logs

Enregistrent les événements liés à l'authentification.

Exemples :

- Connexion réussie.
- Tentative de connexion échouée.
- Déconnexion.
- Réinitialisation du mot de passe.
- Révocation d'une session.

### D. System Logs

Enregistrent les événements techniques et opérationnels.

Exemples :

- Échec d'un traitement automatisé.
- Exécution d'un processus planifié.
- Erreur d'intégration.
- Échec d'une tâche en arrière-plan.
- Incident technique.

Ces quatre catégories devront conserver des politiques de stockage, d'accès et de rétention adaptées à leur sensibilité.

---

# 3. JOURNAL DES ACTIVITÉS

## 3.1. Description

Le journal des activités constitue le registre général des actions effectuées dans ServiceFlow.

Il doit permettre aux utilisateurs autorisés de comprendre ce qui se passe dans leur entreprise.

## 3.2. Activités enregistrées

Les activités pourront inclure :

### Gestion des clients

- Création d'un client.
- Modification d'un client.
- Archivage d'un client.
- Réactivation d'un client.
- Suppression autorisée d'un client.
- Ajout d'un contact.
- Modification des coordonnées.
- Ajout d'un document.

### Gestion des projets

- Création d'un projet.
- Modification d'un projet.
- Changement de statut.
- Attribution d'un responsable.
- Ajout d'un membre.
- Retrait d'un membre.
- Modification des dates.
- Archivage d'un projet.

### Gestion des tâches

- Création d'une tâche.
- Modification d'une tâche.
- Attribution d'une tâche.
- Changement de priorité.
- Changement de statut.
- Ajout d'un commentaire.
- Ajout d'une pièce jointe.
- Validation d'une tâche.

### Gestion des factures

- Création d'une facture.
- Modification d'une facture.
- Validation d'une facture.
- Envoi d'une facture.
- Annulation d'une facture.
- Création d'un avoir.
- Modification des informations de facturation.

### Gestion des équipes

- Invitation d'un utilisateur.
- Activation d'un compte.
- Désactivation d'un compte.
- Modification du rôle.
- Affectation à une équipe.
- Retrait d'une équipe.

## 3.3. Format d'affichage

Chaque activité devra présenter :

- Nom de l'utilisateur.
- Avatar, si disponible.
- Action effectuée.
- Type de ressource.
- Nom de la ressource.
- Date et heure.
- Résultat de l'opération.
- Contexte complémentaire.

Exemple :

« Jean Dupont a modifié le statut du projet Site Web de En cours à Terminé. »

## 3.4. Classification

Les activités seront classées selon plusieurs catégories :

- Clients.
- Projets.
- Tâches.
- Facturation.
- Paiements.
- Utilisateurs.
- Équipes.
- Documents.
- Paramètres.
- Sécurité.
- Administration.
- Système.

## 3.5. Niveaux d'importance

Chaque événement pourra posséder un niveau :

- INFO.
- NOTICE.
- WARNING.
- CRITICAL.

Le niveau ne devra pas remplacer la classification de l'événement.

---

# 4. HISTORIQUE DES ACTIONS DES UTILISATEURS

## 4.1. Objectif

Chaque utilisateur disposera d'un historique des actions réalisées sur ServiceFlow, sous réserve des permissions accordées.

## 4.2. Informations enregistrées

- Identifiant de l'utilisateur.
- Entreprise concernée.
- Type d'action.
- Ressource concernée.
- Identifiant de la ressource.
- Date et heure.
- Adresse IP, lorsque nécessaire et autorisé.
- Informations techniques du navigateur, limitées aux besoins de sécurité.
- Résultat de l'opération.
- Identifiant de corrélation de la requête.

## 4.3. Consultation

Les administrateurs autorisés pourront consulter :

- Les dernières activités d'un utilisateur.
- Ses activités par période.
- Ses opérations sensibles.
- Ses modifications de données.
- Ses événements de sécurité.

Un utilisateur standard ne pourra consulter que les informations auxquelles son rôle lui donne accès.

---

# 5. AUDIT DES MODIFICATIONS

## 5.1. Description

L'Audit Trail permettra de retracer les changements effectués sur les données importantes de ServiceFlow.

Il devra conserver les informations nécessaires pour comprendre l'état d'une ressource avant et après une modification.

## 5.2. Informations obligatoires

Chaque modification auditée devra enregistrer :

- Identifiant de l'événement.
- Identifiant de l'entreprise.
- Auteur de la modification.
- Type de ressource.
- Identifiant de la ressource.
- Action effectuée.
- Date et heure.
- Champs modifiés.
- Anciennes valeurs autorisées.
- Nouvelles valeurs autorisées.
- Source de l'opération.
- Identifiant de corrélation.

## 5.3. Exemple

Modification d'un client :

Ancienne valeur :

Entreprise : ABC SARL

Email : contact@abc.com

Nouvelle valeur :

Entreprise : ABC International

Email : direction@abc.com

Le journal affichera :

« Jean Dupont a modifié les informations du client ABC SARL. »

Détails :

- Nom de l'entreprise : ABC SARL → ABC International.
- Email : contact@abc.com → direction@abc.com.

## 5.4. Protection des données sensibles

Certaines informations ne devront jamais être enregistrées en clair dans les journaux.

Exemples :

- Mots de passe.
- Tokens d'authentification.
- Clés API secrètes.
- Données bancaires complètes.
- Secrets de connexion.
- Informations personnelles sans nécessité de traçabilité.

Les champs sensibles devront être exclus ou masqués avant l'enregistrement.

## 5.5. Modifications multiples

Lorsqu'une opération modifie plusieurs champs ou plusieurs ressources, les événements devront être regroupés à l'aide d'un identifiant de transaction ou de corrélation.

Cela permettra de comprendre qu'ils appartiennent à une même opération métier.

---

# 6. HISTORIQUE DES CLIENTS

Chaque fiche client disposera d'une section Historique.

## 6.1. Événements enregistrés

- Création du client.
- Modification des informations.
- Modification des coordonnées.
- Ajout d'un contact.
- Suppression d'un contact.
- Ajout de notes.
- Ajout de documents.
- Modification du statut.
- Archivage.
- Réactivation.
- Suppression autorisée.

## 6.2. Interface

Dans la fiche client :

Onglets :

1. Informations.
2. Contacts.
3. Projets.
4. Documents.
5. Factures.
6. Historique.

## 6.3. Détails

Chaque entrée devra pouvoir être développée pour afficher :

- L'auteur.
- L'action.
- La date.
- Les champs modifiés.
- Les anciennes valeurs.
- Les nouvelles valeurs, lorsque leur conservation est autorisée.

---

# 7. HISTORIQUE DES PROJETS

Chaque projet possédera un historique chronologique.

## 7.1. Événements enregistrés

- Création du projet.
- Modification du nom.
- Modification de la description.
- Changement de statut.
- Modification du budget.
- Modification des dates.
- Ajout d'un membre.
- Retrait d'un membre.
- Changement de responsable.
- Création de tâches.
- Archivage.
- Réactivation.
- Suppression autorisée.

## 7.2. Présentation

L'historique sera affiché sous forme de timeline.

Exemple :

12 décembre — Projet créé.

13 décembre — Marie ajoutée à l'équipe.

14 décembre — Date de livraison modifiée.

15 décembre — Statut changé en Terminé.

---

# 8. HISTORIQUE DES TÂCHES

Chaque tâche disposera de son propre historique.

Événements :

- Création.
- Modification.
- Attribution.
- Réattribution.
- Changement de priorité.
- Changement de statut.
- Modification de l'échéance.
- Ajout d'un commentaire.
- Ajout d'une pièce jointe.
- Validation.
- Réouverture.
- Suppression autorisée.

L'historique devra permettre de retracer les changements de responsabilité et de statut.

---

# 9. HISTORIQUE DES FACTURES

## 9.1. Événements

- Création.
- Modification.
- Validation.
- Envoi.
- Consultation, si cet événement est effectivement mesuré.
- Annulation.
- Création d'un avoir.
- Modification des conditions de paiement.
- Modification de la date d'échéance.

## 9.2. Protection renforcée

Les modifications financières devront faire l'objet d'une traçabilité renforcée.

Les éléments suivants devront être auditables :

- Montant hors taxes.
- Montant des taxes.
- Montant TTC.
- Devise.
- Remises.
- Client associé.
- Date d'émission.
- Date d'échéance.
- Statut de la facture.

Une facture validée ne devra pas pouvoir être modifiée silencieusement.

Toute correction devra respecter le workflow de facturation défini dans les spécifications métier.

---

# 10. TRAÇABILITÉ DES PAIEMENTS

## 10.1. Événements enregistrés

- Paiement initié.
- Paiement confirmé.
- Paiement refusé.
- Paiement échoué.
- Paiement annulé.
- Remboursement initié.
- Remboursement confirmé.
- Modification du statut d'un paiement.
- Réconciliation d'une transaction.

## 10.2. Informations conservées

- Identifiant du paiement.
- Identifiant de la facture.
- Identifiant du client.
- Montant.
- Devise.
- Date.
- Statut.
- Méthode de paiement, si nécessaire.
- Fournisseur de paiement.
- Identifiant externe de transaction, si disponible.

Les informations financières sensibles et les données complètes des moyens de paiement ne devront pas être stockées dans les journaux.

## 10.3. Webhooks

Les événements reçus des fournisseurs de paiement devront être enregistrés avec :

- Identifiant de l'événement externe.
- Fournisseur.
- Date de réception.
- Type d'événement.
- Résultat du traitement.
- Identifiant de corrélation.

Les webhooks devront être vérifiés cryptographiquement et protégés contre les traitements multiples.

---

# 11. HISTORIQUE DES CONNEXIONS

## 11.1. Objectif

Ce module permettra de surveiller les événements liés à l'accès aux comptes.

## 11.2. Événements

- Connexion réussie.
- Connexion échouée.
- Déconnexion.
- Expiration de session.
- Réinitialisation de mot de passe.
- Changement de mot de passe.
- Vérification d'adresse email.
- Activation de l'authentification à deux facteurs.
- Désactivation de l'authentification à deux facteurs.
- Révocation de session.
- Révocation de token.

## 11.3. Informations enregistrées

- Utilisateur.
- Entreprise.
- Date et heure.
- Adresse IP, lorsque nécessaire.
- Navigateur.
- Système d'exploitation, lorsque disponible.
- Type d'appareil, lorsque disponible.
- Résultat.
- Motif technique standardisé de l'échec.

Aucun mot de passe ou secret d'authentification ne devra être conservé.

## 11.4. Gestion des sessions

L'utilisateur pourra consulter les sessions actives si cette fonctionnalité est activée.

L'administrateur disposant des permissions nécessaires pourra :

- Consulter les sessions autorisées.
- Révoquer une session.
- Révoquer les sessions d'un utilisateur.
- Consulter les connexions récentes.

---

# 12. JOURNAL DES MODIFICATIONS DE PERMISSIONS

## 12.1. Description

Toute modification des autorisations devra être enregistrée dans l'Audit Trail.

## 12.2. Événements

- Création d'un rôle.
- Modification d'un rôle.
- Suppression d'un rôle.
- Attribution d'un rôle.
- Retrait d'un rôle.
- Ajout d'une permission.
- Retrait d'une permission.
- Modification d'une permission individuelle.
- Modification d'une politique d'accès.

## 12.3. Informations enregistrées

- Auteur.
- Utilisateur concerné.
- Ancien rôle.
- Nouveau rôle.
- Permissions ajoutées.
- Permissions retirées.
- Date.
- Entreprise.
- Source de la modification.

## 12.4. Sécurité

Une modification des permissions d'un administrateur devra être particulièrement surveillée.

Les événements de privilèges élevés devront être signalés aux administrateurs habilités.

---

# 13. HISTORIQUE DES ACTIONS ADMINISTRATIVES

Les opérations administratives importantes devront être enregistrées.

Exemples :

- Modification des paramètres de l'entreprise.
- Modification des paramètres de sécurité.
- Gestion des utilisateurs.
- Modification des rôles.
- Gestion des équipes.
- Modification des abonnements.
- Activation d'une fonctionnalité.
- Désactivation d'une fonctionnalité.
- Modification des intégrations.
- Modification des politiques de conservation.
- Exportation des journaux.
- Consultation d'informations sensibles, lorsque cette consultation est auditée.

Les opérations réalisées par un administrateur global de ServiceFlow devront être distinguées de celles réalisées par un administrateur d'entreprise.

Un administrateur global ne devra pas être automatiquement considéré comme propriétaire des données de toutes les entreprises.

Toute intervention de support sur les données d'une entreprise devra être autorisée, limitée et auditée.

---

# 14. JOURNAL DES ÉVÉNEMENTS SYSTÈME

## 14.1. Objectif

Le journal système permettra de suivre le fonctionnement interne de ServiceFlow.

## 14.2. Événements

- Démarrage d'un processus.
- Arrêt d'un processus.
- Exécution d'une tâche planifiée.
- Échec d'une tâche planifiée.
- Erreur backend.
- Erreur API.
- Échec d'envoi d'une notification.
- Échec d'une intégration.
- Échec d'un traitement de fichier.
- Incident de base de données.
- Échec de génération d'un export.
- Erreur de traitement d'un webhook.

## 14.3. Niveaux techniques

- DEBUG.
- INFO.
- NOTICE.
- WARNING.
- ERROR.
- CRITICAL.
- ALERT.
- EMERGENCY.

Les journaux techniques ne devront pas contenir de secrets ni de données personnelles inutiles.

## 14.4. Séparation des responsabilités

Les journaux techniques pourront être conservés dans un système de monitoring spécialisé.

Les événements système ayant une valeur d'audit devront également être transmis au système centralisé de traçabilité.

---

# 15. DÉTECTION DES ACTIVITÉS INHABITUELLES

## 15.1. Objectif

ServiceFlow devra disposer d'un mécanisme permettant d'identifier les comportements potentiellement inhabituels.

Ce mécanisme ne devra pas considérer automatiquement toute anomalie comme une attaque.

Il devra produire des alertes nécessitant une analyse adaptée.

## 15.2. Types d'activités surveillées

- Nombre anormal de connexions échouées.
- Connexion depuis un contexte inhabituel.
- Multiplication des demandes de réinitialisation de mot de passe.
- Modifications massives de données.
- Suppression inhabituelle de ressources.
- Modification répétée des permissions.
- Création excessive de comptes.
- Exportation inhabituelle de données.
- Multiplication des opérations administratives sensibles.
- Tentatives répétées d'accès à des ressources non autorisées.

## 15.3. Classification des alertes

- LOW.
- MEDIUM.
- HIGH.
- CRITICAL.

## 15.4. Traitement des alertes

Chaque alerte devra contenir :

- Identifiant.
- Entreprise concernée.
- Type d'anomalie.
- Niveau de gravité.
- Date.
- Utilisateur concerné, si identifiable.
- Événements associés.
- Statut de traitement.
- Responsable de l'analyse.

Statuts :

- NEW.
- INVESTIGATING.
- RESOLVED.
- FALSE_POSITIVE.
- DISMISSED.

## 15.5. Notifications

Les alertes importantes pourront déclencher :

- Une notification interne.
- Une notification push.
- Un email de sécurité.
- Une alerte dans le tableau de bord administrateur.

Les alertes devront respecter les préférences de notification et les politiques de sécurité.

---

# 16. CONSERVATION DES JOURNAUX

## 16.1. Objectif

Le système devra assurer une conservation cohérente des événements.

## 16.2. Catégories de conservation

Les politiques de conservation seront définies selon :

- La catégorie de journal.
- La sensibilité.
- Les obligations légales applicables.
- Les besoins opérationnels.
- Les paramètres contractuels.
- Les éventuelles obligations de conservation.

## 16.3. Paramètres configurables

L'administrateur autorisé pourra définir :

- Durée de conservation des activités.
- Durée de conservation des audits.
- Durée de conservation des connexions.
- Durée de conservation des événements système.
- Durée de conservation des alertes.

Les durées devront respecter les règles globales de ServiceFlow.

## 16.4. Archivage

Les événements anciens pourront être déplacés vers un stockage d'archives sécurisé.

L'archivage devra conserver :

- L'identifiant original.
- L'horodatage.
- L'entreprise.
- La catégorie.
- Les données nécessaires.
- Les informations d'intégrité.

## 16.5. Suppression

La suppression des journaux devra être encadrée.

Principes :

- Aucun utilisateur standard ne peut supprimer un audit log.
- Un administrateur d'entreprise ne peut pas modifier les politiques globales.
- Les suppressions automatiques doivent être planifiées.
- Chaque opération de purge doit être enregistrée.
- Les événements soumis à une obligation de conservation ne doivent pas être supprimés.

Une procédure de gel de conservation devra permettre de suspendre temporairement la purge lorsqu'un incident ou une obligation légale le nécessite.

---

# 17. EXPORTATION DES HISTORIQUES

## 17.1. Formats

Les historiques pourront être exportés dans les formats suivants :

- CSV.
- XLSX.
- PDF.
- JSON.

## 17.2. Filtres d'exportation

L'utilisateur pourra sélectionner :

- Une période.
- Une catégorie.
- Un utilisateur.
- Un type d'action.
- Une ressource.
- Un niveau de gravité.
- Un statut.

## 17.3. Sécurité

Chaque exportation devra être auditée.

L'événement d'export devra contenir :

- Auteur.
- Date.
- Entreprise.
- Critères de sélection.
- Format.
- Nombre d'enregistrements.
- Résultat.
- Identifiant du fichier généré.

## 17.4. Protection

Les exports devront :

- Respecter les permissions.
- Respecter l'isolation multi-tenant.
- Masquer les informations sensibles.
- Utiliser des liens temporaires sécurisés.
- Expirer automatiquement.
- Être protégés contre les accès non autorisés.

Les exports CSV et XLSX devront également être protégés contre les risques d'injection de formules.

---

# 18. RECHERCHE DANS LES JOURNAUX

## 18.1. Objectif

Le système devra intégrer une recherche permettant de retrouver rapidement un événement.

## 18.2. Critères de recherche

- Mot-clé.
- Utilisateur.
- Type d'événement.
- Catégorie.
- Ressource.
- Identifiant de ressource.
- Date de début.
- Date de fin.
- Gravité.
- Résultat.
- Adresse IP, lorsque autorisé.
- Identifiant de corrélation.

## 18.3. Filtres avancés

L'interface devra permettre de combiner plusieurs filtres.

Exemple :

Afficher toutes les modifications de factures effectuées par un administrateur entre deux dates.

## 18.4. Tri

Tri disponible :

- Date décroissante.
- Date croissante.
- Gravité.
- Utilisateur.
- Catégorie.

## 18.5. Pagination

La recherche devra utiliser une pagination serveur.

Les résultats devront être chargés progressivement afin de préserver les performances.

## 18.6. Recherche globale

Les événements pertinents pourront être indexés dans le moteur de recherche global ServiceFlow, sous réserve des permissions.

La recherche globale ne devra jamais exposer des journaux privés ou des événements appartenant à une autre entreprise.

---

# 19. PROTECTION CONTRE LA MODIFICATION DES LOGS

## 19.1. Principe

Les journaux d'audit devront être considérés comme des enregistrements immuables.

Une fois un événement d'audit enregistré, aucune modification directe ne devra être autorisée.

## 19.2. Mesures techniques

- Absence de fonctionnalité de modification des audit logs.
- Absence de suppression manuelle pour les utilisateurs.
- Contrôle strict des accès à la base de données.
- Enregistrement des opérations sensibles.
- Séparation des permissions d'écriture et de consultation.
- Sauvegardes sécurisées.
- Archivage protégé.
- Vérification d'intégrité.

## 19.3. Chaînage cryptographique

Pour les événements d'audit nécessitant une intégrité renforcée, ServiceFlow pourra utiliser un mécanisme de chaînage cryptographique.

Chaque événement contiendra notamment :

- Son contenu canonique.
- Son empreinte cryptographique.
- L'empreinte de l'événement précédent.
- Un identifiant de séquence.
- Une version de l'algorithme utilisé.

Le calcul devra s'appuyer sur un mécanisme cryptographique adapté, par exemple SHA-256.

Formule conceptuelle :

CURRENT_HASH = SHA256(PREVIOUS_HASH + CANONICAL_EVENT_DATA)

Les événements devront être chaînés séparément par entreprise et par flux d'audit.

## 19.4. Vérification

Un processus périodique vérifiera :

- La cohérence des empreintes.
- L'ordre des événements.
- Les ruptures de séquence.
- Les éventuelles anomalies.

Les résultats seront enregistrés dans un journal de vérification distinct.

## 19.5. Limites

Le chaînage cryptographique ne garantit pas à lui seul l'intégrité absolue si un attaquant contrôle simultanément la base de données et les mécanismes de calcul des empreintes.

Pour renforcer la protection, ServiceFlow devra prévoir des points de contrôle périodiques dans un stockage séparé et protégé.

---

# 20. PERMISSIONS D'ACCÈS AUX HISTORIQUES

## 20.1. Principe général

L'accès aux journaux devra respecter le système RBAC défini dans le document 20.

## 20.2. Permissions principales

- activity_logs.view
- activity_logs.view_own
- activity_logs.view_team
- activity_logs.view_company
- audit_logs.view
- audit_logs.view_sensitive
- audit_logs.export
- authentication_logs.view
- system_logs.view
- security_alerts.view
- security_alerts.manage
- history.view
- history.export
- log_retention.manage
- log_integrity.verify

## 20.3. Administrateur d'entreprise

Selon les permissions attribuées, il pourra :

- Consulter les activités de l'entreprise.
- Consulter les audits.
- Consulter les historiques des utilisateurs.
- Consulter les alertes.
- Exporter certains journaux.
- Gérer les paramètres autorisés de conservation.

## 20.4. Responsable d'équipe

Il pourra consulter les activités liées à son périmètre de responsabilité.

## 20.5. Utilisateur standard

Il pourra consulter :

- Ses propres activités.
- Les historiques des ressources auxquelles il a accès.
- Les événements visibles selon ses permissions.

## 20.6. Administrateur global ServiceFlow

Il pourra accéder aux événements techniques globaux selon ses privilèges.

L'accès aux données d'audit d'une entreprise devra faire l'objet d'une permission spécifique et d'une traçabilité renforcée.

---

# 21. ARCHITECTURE BACKEND LARAVEL

## 21.1. Organisation

Le système sera développé sous forme de services Laravel spécialisés.

Structure indicative :

app/

├── Events/

│   ├── Activity/

│   ├── Audit/

│   ├── Security/

│   └── System/

├── Listeners/

│   ├── Activity/

│   ├── Audit/

│   └── Security/

├── Services/

│   ├── ActivityLogService.php
│   ├── AuditTrailService.php
│   ├── EntityHistoryService.php
│   ├── AuthenticationHistoryService.php
│   ├── PermissionAuditService.php
│   ├── SystemEventService.php
│   ├── SuspiciousActivityService.php
│   ├── LogRetentionService.php
│   ├── LogExportService.php
│   └── LogIntegrityService.php

├── Models/

│   ├── ActivityLog.php
│   ├── AuditLog.php
│   ├── AuthenticationLog.php
│   ├── SystemLog.php
│   ├── SecurityAlert.php
│   └── LogIntegrityCheckpoint.php

├── Jobs/

│   ├── ProcessAuditEvent.php
│   ├── DetectSuspiciousActivity.php
│   ├── ArchiveOldLogs.php
│   ├── VerifyLogIntegrity.php
│   └── GenerateLogExport.php

├── Policies/

│   ├── ActivityLogPolicy.php
│   ├── AuditLogPolicy.php
│   └── SecurityAlertPolicy.php

└── Http/

    ├── Controllers/Api/V1/ActivityLogController.php
    ├── Controllers/Api/V1/AuditLogController.php
    ├── Controllers/Api/V1/HistoryController.php
    └── Controllers/Api/V1/SystemLogController.php

Cette organisation est indicative et pourra être adaptée à l'architecture définitive du document 07.

## 21.2. Services

### ActivityLogService

Responsabilités :

- Enregistrer les activités.
- Normaliser les événements.
- Identifier les ressources.
- Associer les utilisateurs.
- Appliquer les règles de visibilité.

### AuditTrailService

Responsabilités :

- Enregistrer les modifications sensibles.
- Construire les snapshots.
- Identifier les champs modifiés.
- Masquer les informations sensibles.
- Garantir l'enregistrement des événements d'audit.

### EntityHistoryService

Responsabilités :

- Récupérer les historiques des ressources.
- Construire les timelines.
- Regrouper les événements.
- Présenter les modifications.

### LogIntegrityService

Responsabilités :

- Calculer les empreintes.
- Vérifier les chaînes d'intégrité.
- Produire les points de contrôle.
- Détecter les anomalies.

## 21.3. Laravel Events & Listeners

Les événements métier pourront déclencher des listeners spécialisés.

Exemples :

ClientCreated

ProjectUpdated

TaskAssigned

InvoiceValidated

PaymentConfirmed

UserRoleChanged

PermissionUpdated

Les événements d'audit critiques devront être persistés de manière fiable.

Une opération métier sensible ne devra pas être considérée comme réussie si son audit obligatoire n'a pas été enregistré.

## 21.4. Transactions

Pour les modifications nécessitant une traçabilité obligatoire :

- L'opération métier.
- L'enregistrement d'audit.

Devraient être exécutés dans une transaction de base de données lorsque cela est possible.

Pour les traitements asynchrones, une approche Transactional Outbox pourra être utilisée afin d'éviter la perte d'événements entre la transaction métier et leur traitement par les workers.

## 21.5. Queues

Laravel Queues sera utilisé pour :

- Les exports volumineux.
- L'archivage.
- Les analyses d'anomalies.
- Les vérifications périodiques.
- Les notifications de sécurité.
- Les traitements non critiques.

Les événements critiques ne devront pas dépendre exclusivement d'un traitement asynchrone non garanti.

## 21.6. Scheduler

Laravel Scheduler exécutera notamment :

- La vérification d'intégrité.
- L'archivage.
- La purge autorisée.
- L'analyse des activités inhabituelles.
- Le nettoyage des fichiers d'export expirés.

---

# 22. STRUCTURE DE LA BASE DE DONNÉES

Les tables suivantes représentent le modèle logique attendu.

Elles devront être harmonisées avec le document 03 — DATABASE_AND_DATA_MODEL_SPECIFICATIONS.

## 22.1. activity_logs

Table principale des activités.

Colonnes :

- id
- organization_id
- actor_id
- actor_type
- event_type
- category
- action
- subject_type
- subject_id
- subject_name
- description
- severity
- status
- source
- ip_address
- user_agent
- correlation_id
- metadata
- created_at

## 22.2. audit_logs

Table des événements d'audit.

Colonnes :

- id
- organization_id
- actor_id
- actor_type
- event_type
- action
- auditable_type
- auditable_id
- old_values
- new_values
- changed_fields
- source
- correlation_id
- sequence_number
- previous_hash
- event_hash
- created_at

Les données d'audit devront être protégées contre les opérations de modification et de suppression ordinaires.

## 22.3. authentication_logs

Colonnes :

- id
- organization_id
- user_id
- event_type
- result
- failure_reason
- ip_address
- user_agent
- device_type
- browser
- operating_system
- session_id_hash
- created_at

Les informations permettant de détourner une session ne devront jamais être stockées.

## 22.4. system_logs

Colonnes :

- id
- organization_id nullable
- event_type
- service
- component
- level
- message
- exception_class
- correlation_id
- metadata
- created_at

Les traces d'exception devront être nettoyées des informations sensibles.

## 22.5. security_alerts

Colonnes :

- id
- organization_id
- user_id nullable
- alert_type
- severity
- title
- description
- status
- detected_at
- assigned_to
- resolved_at
- resolution_notes
- metadata
- created_at
- updated_at

## 22.6. log_integrity_checkpoints

Colonnes :

- id
- organization_id
- stream_type
- sequence_number
- checkpoint_hash
- algorithm
- verified_at
- verification_status
- created_at

## 22.7. log_exports

Colonnes :

- id
- organization_id
- requested_by
- export_type
- file_format
- filters
- records_count
- file_path
- status
- expires_at
- completed_at
- created_at

## 22.8. Relations

- Une entreprise possède plusieurs activity_logs.
- Une entreprise possède plusieurs audit_logs.
- Un utilisateur peut être associé à plusieurs activités.
- Une ressource peut posséder plusieurs événements d'historique.
- Une entreprise possède plusieurs alertes de sécurité.
- Une entreprise possède plusieurs exports.
- Un flux d'audit possède plusieurs points de contrôle d'intégrité.

## 22.9. Indexation

Index recommandés :

- organization_id.
- actor_id.
- event_type.
- category.
- action.
- subject_type.
- subject_id.
- created_at.
- severity.
- correlation_id.
- sequence_number.

Les index composites devront être définis en fonction des principales requêtes.

Exemples :

organization_id + created_at

organization_id + actor_id + created_at

organization_id + subject_type + subject_id + created_at

organization_id + event_type + created_at

Les tables volumineuses devront pouvoir être partitionnées selon les capacités du moteur de base de données retenu.

## 22.10. Identifiants

Les identifiants techniques pourront utiliser des UUID ou ULID conformément aux conventions du document 21.

Les clés étrangères et les règles de suppression devront préserver la traçabilité.

La suppression d'un utilisateur ne devra pas entraîner la disparition de son historique.

L'auteur devra pouvoir être conservé sous forme d'identité historique, même lorsque son compte n'est plus actif.

---

# 23. API ARCHITECTURE AND ENDPOINTS

Toutes les routes devront respecter le versionnement API défini dans le document 22.

Base :

/api/v1/

## 23.1. Activity Logs

GET /api/v1/activity-logs

GET /api/v1/activity-logs/{id}

GET /api/v1/activity-logs/user/{userId}

GET /api/v1/activity-logs/category/{category}

## 23.2. Audit Logs

GET /api/v1/audit-logs

GET /api/v1/audit-logs/{id}

GET /api/v1/audit-logs/resource/{type}/{id}

GET /api/v1/audit-logs/user/{userId}

## 23.3. Entity History

GET /api/v1/history/clients/{id}

GET /api/v1/history/projects/{id}

GET /api/v1/history/tasks/{id}

GET /api/v1/history/invoices/{id}

GET /api/v1/history/payments/{id}

## 23.4. Authentication History

GET /api/v1/authentication-logs

GET /api/v1/authentication-logs/user/{userId}

## 23.5. Security Alerts

GET /api/v1/security-alerts

GET /api/v1/security-alerts/{id}

PATCH /api/v1/security-alerts/{id}/status

PATCH /api/v1/security-alerts/{id}/assign

## 23.6. Exportation

POST /api/v1/log-exports

GET /api/v1/log-exports

GET /api/v1/log-exports/{id}

GET /api/v1/log-exports/{id}/download

## 23.7. Integrity

GET /api/v1/audit-integrity/status

POST /api/v1/audit-integrity/verify

## 23.8. Règles API

- Authentification obligatoire.
- Vérification RBAC.
- Vérification du tenant.
- Validation des paramètres.
- Pagination serveur.
- Limitation du débit.
- Protection contre les accès directs non autorisés.
- Journalisation des exports.
- Réponses normalisées.
- Protection contre les injections.

Les routes d'écriture des journaux d'audit ne devront pas être accessibles directement aux utilisateurs depuis le frontend.

---

# 24. FRONTEND PWA — INTERFACE UTILISATEUR

## 24.1. Objectif

L'interface devra permettre aux utilisateurs autorisés de consulter les activités, les historiques et les audits.

## 24.2. Navigation

Menu principal :

Administration

└── Traçabilité

    ├── Activités

    ├── Audit Trail

    ├── Historique des utilisateurs

    ├── Historique des connexions

    ├── Alertes de sécurité

    ├── Journaux système

    ├── Exports

    └── Intégrité des journaux

Les entrées de navigation devront être affichées selon les permissions.

## 24.3. Dashboard de traçabilité

Le tableau de bord pourra présenter :

- Nombre d'activités récentes.
- Nombre d'événements d'audit.
- Connexions récentes.
- Alertes de sécurité.
- Événements critiques.
- Dernières modifications sensibles.
- État de vérification de l'intégrité.

## 24.4. Page Activity Logs

Composants :

- Barre de recherche.
- Filtres.
- Sélecteur de période.
- Liste des activités.
- Timeline.
- Pagination.
- Détail d'activité.

## 24.5. Page Audit Trail

Composants :

- Tableau des audits.
- Filtres avancés.
- Utilisateur.
- Type de ressource.
- Date.
- Niveau de gravité.
- Bouton de consultation.
- Détail des changements.

## 24.6. Page Historique des ressources

Chaque ressource devra posséder une timeline intégrée.

Exemple :

Client → Historique.

Projet → Historique.

Tâche → Historique.

Facture → Historique.

## 24.7. Détail d'un événement

Une fiche détaillée affichera :

- Type d'événement.
- Auteur.
- Date.
- Entreprise.
- Ressource concernée.
- Action.
- Anciennes valeurs.
- Nouvelles valeurs.
- Source.
- Identifiant de corrélation.

Les données sensibles devront être masquées selon les permissions.

## 24.8. Responsive Design

L'interface devra être adaptée :

- Aux ordinateurs.
- Aux tablettes.
- Aux smartphones.

Sur mobile, les tableaux complexes pourront être remplacés par des cartes d'événements.

## 24.9. États d'interface

Chaque page devra gérer :

- Chargement.
- Résultats disponibles.
- Aucun résultat.
- Erreur.
- Accès refusé.
- Export en cours.
- Export terminé.

## 24.10. PWA et mode hors ligne

Les historiques devront être consultés en ligne par défaut.

Les données d'audit sensibles ne devront pas être mises en cache durablement sur le terminal.

Le service worker devra appliquer des règles strictes de cache pour les routes contenant des informations de traçabilité.

---

# 25. NOTIFICATIONS ET ALERTES

Le système devra communiquer les événements importants aux personnes autorisées.

## 25.1. Événements pouvant déclencher une notification

- Connexion inhabituelle.
- Modification des permissions.
- Suppression importante.
- Modification d'une configuration sensible.
- Export massif.
- Échec répété d'authentification.
- Incident critique.

## 25.2. Canaux

- Notifications internes.
- Email.
- Notifications push PWA.

L'intégration devra respecter le document 19.

## 25.3. Prévention du bruit

Le système devra éviter de multiplier les notifications pour des événements similaires.

Il pourra utiliser :

- Le regroupement des alertes.
- La déduplication.
- Des fenêtres de suppression temporaire.
- Des niveaux de gravité.
- Des règles de notification configurables.

---

# 26. PERFORMANCES ET SCALABILITÉ

## 26.1. Objectifs

Le système devra rester performant même lorsque le volume des journaux augmente.

## 26.2. Stratégies

- Indexation adaptée.
- Pagination serveur.
- Archivage des événements anciens.
- Traitements asynchrones.
- Partitionnement des tables volumineuses.
- Limitation des résultats.
- Optimisation des requêtes.
- Séparation des flux techniques et métier.

## 26.3. Objectifs indicatifs

Dans des conditions normales de charge :

- Consultation d'un historique : moins de 500 ms au 95e percentile.
- Recherche simple : moins de 1 seconde au 95e percentile.
- Affichage d'une timeline : moins de 1 seconde au 95e percentile.
- Enregistrement d'un événement d'audit synchrone : objectif inférieur à 200 ms au 95e percentile.

Ces objectifs seront mesurés sur une infrastructure de référence et ajustés après les tests de charge.

---

# 27. SÉCURITÉ ET CONFORMITÉ

Le système devra respecter les principes de sécurité du document 20.

Mesures obligatoires :

1. Isolation multi-tenant.
2. Authentification.
3. Autorisation RBAC.
4. Protection contre les accès non autorisés.
5. Masquage des informations sensibles.
6. Chiffrement des communications.
7. Protection des exports.
8. Protection contre la modification des audits.
9. Vérification d'intégrité.
10. Sauvegardes sécurisées.
11. Contrôle des accès administratifs.
12. Traçabilité des opérations sensibles.

Les données personnelles devront être traitées conformément aux réglementations applicables.

Les demandes légitimes d'accès, de rectification ou de suppression de données personnelles devront être prises en compte sans compromettre l'intégrité des journaux ni les obligations légales de conservation.

---

# 28. TESTS ET VALIDATION

## 28.1. Tests fonctionnels

Vérifier :

- Création d'activité.
- Modification d'activité.
- Création d'audit.
- Historique client.
- Historique projet.
- Historique tâche.
- Historique facture.
- Historique paiement.
- Historique de connexion.
- Exportation.
- Recherche.
- Alertes.

## 28.2. Tests de sécurité

Vérifier :

- Isolation entre entreprises.
- Permissions des utilisateurs.
- Permissions administratives.
- Protection des journaux.
- Masquage des informations sensibles.
- Protection des exports.
- Protection des endpoints.
- Protection des sessions.

## 28.3. Tests d'intégrité

Vérifier :

- Cohérence des empreintes.
- Détection des ruptures de chaîne.
- Détection des modifications non autorisées.
- Vérification des points de contrôle.
- Résistance aux événements manquants.

## 28.4. Tests de performance

Tester :

- Recherche sur un volume important.
- Consultation d'historiques volumineux.
- Export de plusieurs milliers d'événements.
- Archivage.
- Traitements asynchrones.
- Requêtes simultanées.

## 28.5. Tests multi-tenant

Un utilisateur d'une entreprise A ne doit jamais pouvoir consulter les journaux de l'entreprise B, même en modifiant manuellement les identifiants transmis à l'API.

Cette règle devra être vérifiée sur tous les endpoints et toutes les opérations d'exportation.

---

# 29. CRITÈRES D'ACCEPTATION

Le module sera considéré comme fonctionnel lorsque :

1. Les activités importantes sont automatiquement enregistrées.
2. Les modifications sensibles possèdent un audit trail.
3. Les anciennes et nouvelles valeurs autorisées sont conservées.
4. Les historiques des clients sont consultables.
5. Les historiques des projets sont consultables.
6. Les historiques des tâches sont consultables.
7. Les historiques des factures sont consultables.
8. Les paiements sont traçables.
9. Les connexions sont enregistrées.
10. Les modifications de permissions sont auditées.
11. Les actions administratives sont traçables.
12. Les événements système sont enregistrés.
13. Les activités inhabituelles peuvent produire des alertes.
14. Les politiques de conservation sont applicables.
15. Les historiques peuvent être exportés.
16. Les journaux peuvent être recherchés.
17. Les audits sont protégés contre les modifications ordinaires.
18. Les permissions sont correctement appliquées.
19. L'architecture Laravel est opérationnelle.
20. Les API sont fonctionnelles.
21. L'interface PWA est responsive.
22. L'isolation multi-tenant est vérifiée.
23. Les mécanismes d'intégrité fonctionnent.
24. Les tests de sécurité sont validés.
25. Les performances respectent les objectifs définis.

---

# 30. DÉCISIONS TECHNIQUES ET RÈGLES NON NÉGOCIABLES

Les règles suivantes constituent les décisions fondamentales du module.

### Règle 1 — Traçabilité obligatoire

Toute opération métier sensible doit produire un événement d'audit.

### Règle 2 — Immutabilité

Un audit log enregistré ne doit jamais pouvoir être modifié directement par un utilisateur.

### Règle 3 — Isolation multi-tenant

Chaque entreprise doit accéder exclusivement à ses propres journaux métier et d'audit.

### Règle 4 — Conservation de l'identité historique

La suppression ou la désactivation d'un utilisateur ne doit pas effacer l'identité historique associée à ses opérations.

### Règle 5 — Protection des informations sensibles

Aucun mot de passe, token secret ou identifiant d'authentification exploitable ne doit être enregistré dans les logs.

### Règle 6 — Traçabilité des exports

Toute exportation d'historique doit elle-même être enregistrée.

### Règle 7 — Traçabilité administrative

Toute intervention sensible d'un administrateur global doit être enregistrée.

### Règle 8 — Cohérence transactionnelle

Les événements d'audit obligatoires doivent être enregistrés de manière fiable avec les opérations métier concernées.

### Règle 9 — Contrôle des permissions

Aucun historique ne doit être exposé sans vérification des permissions.

### Règle 10 — Intégrité vérifiable

Les événements d'audit critiques doivent pouvoir faire l'objet de contrôles d'intégrité.

### Règle 11 — Conservation contrôlée

Les journaux doivent respecter des politiques de conservation définies et documentées.

### Règle 12 — Centralisation

Les différents modules de ServiceFlow doivent utiliser un mécanisme commun de traçabilité plutôt que développer leurs propres systèmes indépendants.

---

# 31. ÉVOLUTION FUTURE

Le système devra être conçu pour accueillir de futures fonctionnalités :

- Audit avancé avec rapports automatiques.
- Analyse comportementale avancée.
- Détection intelligente des anomalies.
- Rapports de conformité.
- Intégration avec des plateformes SIEM.
- Stockage externe sécurisé des audits.
- Vérification cryptographique automatisée.
- Alertes de sécurité personnalisables.
- Historique avancé des accès aux données.
- API dédiée aux outils externes d'audit.

Ces fonctionnalités pourront être développées progressivement sans remettre en cause l'architecture centrale.

---

# 32. CONCLUSION

Le module Activity Log, Audit Trail & System History constitue une infrastructure fondamentale de ServiceFlow.

Il permettra de garantir une meilleure visibilité sur les opérations, de renforcer la sécurité des entreprises et de faciliter les investigations en cas d'incident.

Sa conception devra privilégier :

- La fiabilité.
- La sécurité.
- La transparence.
- L'intégrité.
- La performance.
- La traçabilité.
- L'évolutivité.

Le système ne devra pas être considéré comme un simple historique d'activités, mais comme une infrastructure transversale de gouvernance et de sécurité intégrée à l'ensemble de ServiceFlow.

**FIN DU DOCUMENT 17 — ACTIVITY_LOG_AUDIT_TRAIL_AND_SYSTEM_HISTORY_SPECIFICATIONS**

---

# Prochaine étape recommandée

Nous disposons maintenant de **26 grands documents de référence pour ServiceFlow**.

Je recommande de préparer le document suivant :

