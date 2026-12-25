# 20 — AUTOMATION, WORKFLOW AND BUSINESS RULES ENGINE

> **Portée :** Hors-scope sauf pivot stratégique explicitement validé
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Ce module contredit l'exclusion explicite des « automatisations complexes » du MVP (voir `01_MVP_SPECIFICATIONS.md` §3, et le document fondateur archivé `archive/00_idee_saas_ORIGINAL_BACKUP.md`) ; il est conservé comme référence de vision long terme uniquement. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 30 — AUTOMATION_WORKFLOW_AND_BUSINESS_RULES_ENGINE_SPECIFICATIONS)_

Ce document définira le moteur d'automatisation de ServiceFlow.

Il couvrira notamment :

1. Architecture globale du moteur d'automatisation.
2. Création de workflows.
3. Déclencheurs automatiques.
4. Conditions et règles métier.
5. Actions automatiques.
6. Automatisation des tâches.
7. Automatisation des projets.
8. Automatisation des clients.
9. Automatisation des factures.
10. Automatisation des paiements.
11. Automatisation des dépenses.
12. Automatisation des notifications.
13. Délais et planifications.
14. Conditions multiples.
15. Workflows conditionnels.
16. Exécution des actions.
17. Gestion des erreurs.
18. Historique des automatisations.
19. Interface visuelle de création des workflows.
20. API Laravel.
21. Permissions et sécurité.
22. Architecture multi-tenant.

**Ce document sera particulièrement stratégique : il permettra à ServiceFlow d'automatiser une grande partie des opérations quotidiennes des entreprises.**

Nous passons donc au **document 30 de ServiceFlow**.

Ce document est particulièrement important, car il permettra aux entreprises d'automatiser leurs opérations quotidiennes sans devoir effectuer manuellement chaque action.

L'objectif est de concevoir un véritable moteur d'automatisation métier, comparable aux fonctionnalités que l'on retrouve dans des plateformes SaaS professionnelles comme Zapier, Make ou les moteurs de workflows des ERP modernes, mais directement intégré à ServiceFlow.

Voici la spécification complète.

**Projet :** ServiceFlow  
**Document :** 30  
**Catégorie :** Functional & Technical Specifications  
**Module :** Automation & Workflow Engine  
**Architecture :** Laravel + PWA  
**Type d'application :** Multi-tenant SaaS  
**Statut :** Document de référence fonctionnelle et technique

---

# 1. INTRODUCTION

## 1.1. Présentation générale

Le moteur d'automatisation de ServiceFlow est un système centralisé permettant aux entreprises de créer, configurer, exécuter et superviser des automatisations métier.

Il doit permettre de déclencher automatiquement des actions lorsqu'un événement se produit dans la plateforme ou lorsque certaines conditions sont réunies.

L'objectif est de réduire les opérations répétitives, améliorer la productivité et garantir une meilleure cohérence des processus métier.

## 1.2. Objectifs principaux

Le système doit permettre :

- La création de workflows personnalisés.
- L'automatisation des opérations quotidiennes.
- La définition de conditions métier.
- L'exécution automatique d'actions.
- La planification des opérations.
- L'automatisation des communications.
- La gestion des événements métier.
- La création de workflows conditionnels.
- Le suivi des exécutions.
- La gestion des erreurs.
- La configuration des règles par entreprise.

## 1.3. Principes fondamentaux

Le moteur doit respecter les principes suivants :

1. Chaque entreprise possède ses propres automatisations.
2. Les workflows doivent être configurables sans programmation.
3. Les automatisations doivent fonctionner indépendamment de l'interface PWA.
4. Les traitements longs doivent être exécutés en arrière-plan.
5. Chaque exécution doit être traçable.
6. Les actions doivent respecter les permissions existantes.
7. Les erreurs doivent être enregistrées.
8. Les opérations sensibles doivent être sécurisées.
9. Les automatisations doivent pouvoir être activées, désactivées et modifiées.
10. Les workflows doivent être isolés entre les entreprises.

---

# 2. ARCHITECTURE GLOBALE DU MOTEUR D'AUTOMATISATION

## 2.1. Architecture générale

Le moteur sera organisé autour de plusieurs composants.

### A. Workflow Builder

Interface permettant aux utilisateurs autorisés de créer des workflows.

### B. Trigger Engine

Détecte les événements susceptibles de déclencher une automatisation.

### C. Condition Engine

Évalue les conditions configurées dans les workflows.

### D. Action Engine

Exécute les actions demandées.

### E. Scheduler Engine

Gère les automatisations planifiées et les déclencheurs temporels.

### F. Execution Engine

Coordonne l'exécution complète des workflows.

### G. Queue System

Gère les traitements asynchrones.

### H. Automation Monitoring

Permet de surveiller les exécutions et les erreurs.

## 2.2. Architecture technique Laravel

L'architecture reposera principalement sur :

- Laravel Events.
- Laravel Listeners.
- Laravel Jobs.
- Laravel Queues.
- Laravel Scheduler.
- Laravel Notifications.
- Laravel Policies.
- Laravel Cache.
- Laravel Database Transactions.
- Laravel Broadcasting.

Les composants devront être organisés en modules indépendants.

## 2.3. Cycle général d'exécution

Le fonctionnement sera le suivant :

1. Un événement est généré dans ServiceFlow.
2. Le Trigger Engine identifie les workflows concernés.
3. Les workflows actifs sont récupérés.
4. Le système vérifie leur disponibilité.
5. Le Condition Engine évalue les conditions.
6. Les conditions sont validées ou rejetées.
7. Les actions correspondantes sont préparées.
8. Les actions sont placées dans les files d'exécution appropriées.
9. L'Execution Engine exécute les actions.
10. Les résultats sont enregistrés.
11. Les erreurs éventuelles sont traitées.
12. L'historique est actualisé.

---

# 3. GESTION DES WORKFLOWS

## 3.1. Définition

Un workflow représente une succession d'opérations automatisées exécutées selon des événements, des conditions et des actions prédéfinies.

## 3.2. Création d'un workflow

Chaque workflow devra posséder :

- Un identifiant unique.
- Un nom.
- Une description.
- Une catégorie.
- Une entreprise propriétaire.
- Un déclencheur.
- Une liste de conditions.
- Une liste d'actions.
- Une configuration.
- Un statut.
- Une version.
- Une date de création.
- Une date de modification.
- Un créateur.
- Un historique des modifications.

## 3.3. Statuts des workflows

Les statuts disponibles seront :

| Statut   | Description                                     |
| -------- | ----------------------------------------------- |
| Draft    | Workflow en préparation                         |
| Active   | Workflow opérationnel                           |
| Paused   | Workflow temporairement suspendu                |
| Disabled | Workflow désactivé                              |
| Archived | Workflow archivé                                |
| Error    | Workflow présentant une erreur de configuration |

Un workflow archivé ne doit plus recevoir de nouveaux déclenchements.

## 3.4. Actions de gestion

Les utilisateurs autorisés pourront :

- Créer un workflow.
- Modifier un workflow.
- Dupliquer un workflow.
- Activer un workflow.
- Suspendre un workflow.
- Désactiver un workflow.
- Archiver un workflow.
- Supprimer un workflow.
- Consulter son historique.
- Tester son fonctionnement.

## 3.5. Versionnement

Chaque modification importante devra produire une nouvelle version du workflow.

Le système devra conserver :

- Le numéro de version.
- La configuration précédente.
- La configuration actuelle.
- L'auteur de la modification.
- La date de modification.
- Le motif éventuel.

Les exécutions déjà commencées devront conserver la version de workflow avec laquelle elles ont démarré.

---

# 4. SYSTÈME DE DÉCLENCHEURS (TRIGGERS)

## 4.1. Définition

Un trigger est un événement ou une condition temporelle permettant de lancer un workflow.

## 4.2. Catégories de déclencheurs

Le système devra prendre en charge plusieurs catégories.

### A. Déclencheurs liés aux clients

- Client créé.
- Client modifié.
- Client désactivé.
- Client supprimé.
- Client devenu inactif.
- Nouveau contact ajouté.
- Informations du client modifiées.

### B. Déclencheurs liés aux projets

- Projet créé.
- Projet modifié.
- Projet démarré.
- Projet terminé.
- Projet suspendu.
- Projet annulé.
- Date limite approchant.
- Projet en retard.
- Budget modifié.

### C. Déclencheurs liés aux tâches

- Tâche créée.
- Tâche attribuée.
- Tâche modifiée.
- Tâche terminée.
- Tâche en retard.
- Priorité modifiée.
- Échéance approchant.
- Commentaire ajouté.

### D. Déclencheurs liés aux factures

- Facture créée.
- Facture envoyée.
- Facture consultée.
- Facture partiellement payée.
- Facture payée.
- Facture échue.
- Facture annulée.
- Facture en retard.

### E. Déclencheurs liés aux paiements

- Paiement enregistré.
- Paiement confirmé.
- Paiement échoué.
- Paiement remboursé.
- Paiement partiel enregistré.

### F. Déclencheurs liés aux dépenses

- Dépense créée.
- Dépense modifiée.
- Dépense soumise.
- Dépense approuvée.
- Dépense rejetée.
- Dépense dépassant un seuil.

### G. Déclencheurs liés aux utilisateurs

- Utilisateur créé.
- Utilisateur invité.
- Utilisateur activé.
- Utilisateur désactivé.
- Rôle modifié.
- Utilisateur affecté à un projet.

### H. Déclencheurs système

- Début d'une journée.
- Fin d'une journée.
- Début d'une semaine.
- Début d'un mois.
- Date spécifique.
- Intervalle régulier.
- Événement système.
- Événement personnalisé.

---

# 5. MOTEUR DE CONDITIONS MÉTIER

## 5.1. Objectif

Le Condition Engine permet de déterminer si un workflow doit poursuivre son exécution.

Il doit prendre en charge les conditions simples et complexes.

## 5.2. Opérateurs disponibles

| Opérateur        | Signification     |
| ---------------- | ----------------- |
| Equals           | Égal à            |
| Not Equals       | Différent de      |
| Greater Than     | Supérieur à       |
| Less Than        | Inférieur à       |
| Greater or Equal | Supérieur ou égal |
| Less or Equal    | Inférieur ou égal |
| Contains         | Contient          |
| Does Not Contain | Ne contient pas   |
| Starts With      | Commence par      |
| Ends With        | Se termine par    |
| Is Empty         | Est vide          |
| Is Not Empty     | N'est pas vide    |
| Is True          | Est vrai          |
| Is False         | Est faux          |
| Before           | Avant             |
| After            | Après             |
| Between          | Entre             |
| In               | Appartient à      |
| Not In           | N'appartient pas  |

## 5.3. Conditions multiples

Le système devra prendre en charge :

### AND

Toutes les conditions doivent être satisfaites.

### OR

Au moins une condition doit être satisfaite.

### NOT

Inverse le résultat d'une condition ou d'un groupe de conditions.

## 5.4. Groupes conditionnels

Exemple :

SI :

- Le statut de la facture est impayé.
- ET la date d'échéance est dépassée.

ALORS :

- Envoyer un rappel au client.
- Notifier le responsable financier.

Le système devra également permettre des groupes imbriqués.

## 5.5. Comparaison des valeurs

Les comparaisons devront respecter les types de données :

- Texte.
- Nombre.
- Montant monétaire.
- Date.
- Date et heure.
- Booléen.
- Statut.
- Liste.
- Identifiant de relation.

Les conversions implicites ambiguës devront être évitées.

---

# 6. MOTEUR D'ACTIONS AUTOMATIQUES

## 6.1. Présentation

Une action représente une opération exécutée automatiquement par le système.

Un workflow pourra contenir plusieurs actions.

## 6.2. Actions générales

- Créer un enregistrement.
- Modifier un enregistrement.
- Mettre à jour un statut.
- Assigner un utilisateur.
- Ajouter un commentaire.
- Ajouter une étiquette.
- Créer une activité.
- Générer un document.
- Ajouter une relation.
- Archiver un enregistrement.

## 6.3. Actions de communication

- Envoyer une notification interne.
- Envoyer un e-mail.
- Envoyer un SMS.
- Envoyer une notification push.
- Notifier un utilisateur.
- Notifier un groupe.
- Envoyer une notification au responsable.

Les communications devront respecter les préférences de notification, les autorisations et les règles applicables.

## 6.4. Actions temporelles

- Attendre une durée.
- Attendre une date.
- Attendre un événement.
- Exécuter une action après un délai.
- Programmer une action.
- Annuler une action planifiée.

## 6.5. Actions conditionnelles

- Vérifier une condition.
- Comparer deux valeurs.
- Exécuter une branche.
- Ignorer une branche.
- Arrêter un workflow.
- Passer à l'étape suivante.

---

# 7. AUTOMATISATION DES TÂCHES

Le système devra permettre d'automatiser la gestion des tâches.

## 7.1. Création automatique

Exemple :

Lorsqu'un projet est créé :

- Créer automatiquement les tâches de démarrage.
- Assigner les tâches aux membres concernés.
- Définir les échéances.
- Ajouter les priorités.
- Notifier les responsables.

## 7.2. Gestion automatique des échéances

Le système pourra :

- Envoyer un rappel avant échéance.
- Notifier le responsable lorsqu'une tâche est en retard.
- Modifier le statut selon les règles autorisées.
- Créer une activité de suivi.
- Escalader une tâche non traitée.

## 7.3. Réaffectation

Le système pourra proposer ou effectuer une réaffectation selon des règles prédéfinies.

Toute réaffectation devra respecter les permissions et les règles de responsabilité.

---

# 8. AUTOMATISATION DES PROJETS

## 8.1. Création de projets

Lorsqu'un nouveau projet est créé, le système pourra automatiquement :

- Créer une structure de tâches.
- Ajouter des membres.
- Définir des étapes.
- Créer des activités.
- Envoyer des notifications.

## 8.2. Suivi des projets

Automatisations possibles :

- Alerte lorsque le projet approche de son échéance.
- Notification lorsque le budget atteint un seuil.
- Alerte en cas de retard.
- Notification lorsque toutes les tâches sont terminées.
- Mise à jour automatique de certains indicateurs.

## 8.3. Clôture des projets

Lorsque toutes les conditions de clôture sont satisfaites :

- Générer un récapitulatif.
- Notifier les responsables.
- Enregistrer une activité.
- Déclencher les opérations de clôture autorisées.

La clôture définitive devra respecter les validations métier.

---

# 9. AUTOMATISATION DES CLIENTS

## 9.1. Gestion des nouveaux clients

À la création d'un client, le système pourra :

- Créer une activité de bienvenue.
- Assigner un responsable.
- Ajouter des étiquettes.
- Programmer un suivi.
- Notifier l'équipe commerciale.

## 9.2. Suivi des clients

Le système pourra détecter :

- Les clients sans activité récente.
- Les clients nécessitant un suivi.
- Les clients dont les informations sont incomplètes.
- Les clients associés à des projets en retard.

## 9.3. Fidélisation

Les automatisations pourront programmer :

- Des rappels de suivi.
- Des messages de bienvenue.
- Des notifications d'anniversaire professionnel.
- Des rappels de renouvellement.

---

# 10. AUTOMATISATION DES FACTURES

## 10.1. Factures impayées

Lorsqu'une facture devient échue :

- Détecter son statut.
- Vérifier le montant restant.
- Déterminer le nombre de jours de retard.
- Identifier le client.
- Déclencher les actions correspondantes.

## 10.2. Rappels automatiques

Exemple de configuration :

| Moment                 | Action                      |
| ---------------------- | --------------------------- |
| 3 jours avant échéance | Premier rappel              |
| Jour d'échéance        | Rappel d'échéance           |
| 3 jours après          | Deuxième rappel             |
| 7 jours après          | Notification au responsable |
| 14 jours après         | Escalade financière         |

Ces délais devront être entièrement configurables.

## 10.3. Factures payées

Lorsqu'une facture est intégralement payée :

- Mettre à jour son statut.
- Enregistrer l'activité.
- Notifier le responsable.
- Envoyer une confirmation au client si autorisé.
- Actualiser les indicateurs financiers.

Le moteur ne devra jamais considérer une facture comme payée uniquement sur la base d'un événement de paiement non confirmé.

---

# 11. AUTOMATISATION DES PAIEMENTS

Les automatisations liées aux paiements devront prendre en charge :

- Confirmation d'un paiement.
- Détection d'un paiement échoué.
- Mise à jour du montant restant.
- Mise à jour du statut de facture.
- Notification du service financier.
- Génération d'un reçu.
- Détection des paiements en attente.

Les remboursements et opérations financières sensibles devront toujours respecter les mécanismes d'autorisation et de validation du module financier.

Le moteur ne devra pas déclencher arbitrairement un transfert d'argent.

---

# 12. AUTOMATISATION DES DÉPENSES

Le système devra permettre :

- La notification d'une nouvelle dépense.
- La demande d'approbation.
- La notification d'une dépense approuvée.
- La notification d'une dépense rejetée.
- La détection des dépassements budgétaires.
- L'escalade des dépenses non validées.

Exemple :

SI le montant d'une dépense dépasse le seuil configuré :

ALORS :

- Envoyer une demande d'approbation.
- Notifier le responsable financier.
- Enregistrer l'opération dans l'historique.

Les workflows ne devront pas contourner les circuits d'approbation.

---

# 13. AUTOMATISATION DES NOTIFICATIONS

Le moteur devra être entièrement compatible avec le document 14 — NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS.

Il devra pouvoir utiliser les différents canaux disponibles :

- Notifications internes.
- Notifications en temps réel.
- Notifications push PWA.
- E-mails.
- SMS.

## 13.1. Gestion des destinataires

Les destinataires pourront être :

- Le créateur d'un enregistrement.
- Le responsable.
- Le propriétaire du projet.
- Un utilisateur spécifique.
- Un rôle.
- Une équipe.
- Un groupe.
- Un contact client autorisé.

## 13.2. Modèles de notifications

Les messages devront accepter des variables dynamiques.

Exemple :

Bonjour {{client.name}},

Votre facture {{invoice.number}} d'un montant de {{invoice.amount}} arrive à échéance le {{invoice.due_date}}.

## 13.3. Prévention des doublons

Le système devra empêcher l'envoi répétitif d'une même notification pour un même événement, selon les règles de déduplication configurées.

---

# 14. DÉLAIS ET PLANIFICATIONS

## 14.1. Objectif

Le moteur devra permettre d'exécuter des actions immédiatement ou ultérieurement.

## 14.2. Types de planification

- Exécution immédiate.
- Exécution après quelques minutes.
- Exécution après plusieurs heures.
- Exécution après plusieurs jours.
- Exécution à une date précise.
- Exécution à une heure précise.
- Exécution quotidienne.
- Exécution hebdomadaire.
- Exécution mensuelle.
- Exécution annuelle.

## 14.3. Gestion des fuseaux horaires

Chaque entreprise devra disposer d'un fuseau horaire configurable.

Les dates seront stockées de manière cohérente en UTC et présentées selon le fuseau horaire de l'entreprise.

## 14.4. Gestion des jours ouvrables

Le système pourra prendre en charge :

- Les jours ouvrables.
- Les week-ends.
- Les jours fériés.
- Les horaires de travail.
- Les calendriers personnalisés.

---

# 15. WORKFLOWS CONDITIONNELS AVANCÉS

Le moteur devra permettre de construire des scénarios complexes.

## 15.1. Branches conditionnelles

Exemple :

Lorsqu'une facture arrive à échéance :

- SI elle est payée : terminer le workflow.
- SI elle est partiellement payée : envoyer un rappel du solde.
- SI elle est impayée : envoyer un rappel complet.

## 15.2. Exécution parallèle

Certaines actions pourront être exécutées simultanément.

Exemple :

Lorsqu'un projet démarre :

- Notifier le responsable.
- Notifier les membres.
- Créer les tâches initiales.

Le moteur devra gérer les dépendances et la synchronisation des branches.

## 15.3. Points de convergence

Plusieurs branches pourront rejoindre une même étape lorsque les conditions de convergence seront satisfaites.

## 15.4. Attente d'un événement

Un workflow pourra rester en attente d'un événement métier précis.

Exemple :

Attendre la confirmation du paiement avant de poursuivre la procédure.

Une durée maximale d'attente devra être configurable.

---

# 16. INTERFACE VISUELLE DE CRÉATION DES WORKFLOWS

## 16.1. Objectif

L'interface devra permettre de créer des automatisations sans connaissances techniques.

## 16.2. Workflow Builder

L'éditeur devra proposer une interface visuelle composée de blocs connectés.

Les principaux blocs seront :

- Trigger.
- Condition.
- Action.
- Delay.
- Branch.
- Parallel.
- Wait.
- End.

## 16.3. Organisation de l'interface

L'interface comportera :

### A. Barre supérieure

- Nom du workflow.
- Statut.
- Enregistrement.
- Test.
- Activation.
- Menu des options.

### B. Bibliothèque de blocs

Catégories :

- Déclencheurs.
- Conditions.
- Actions.
- Notifications.
- Délais.
- Intégrations.

### C. Zone de construction

Espace central permettant de positionner et connecter les blocs.

### D. Panneau de configuration

Permet de configurer le bloc sélectionné.

### E. Panneau de validation

Affiche :

- Les erreurs.
- Les champs manquants.
- Les connexions invalides.
- Les avertissements.
- Les éventuels conflits.

## 16.4. Modèles prédéfinis

ServiceFlow devra proposer une bibliothèque de workflows prêts à utiliser.

Exemples :

1. Rappel automatique des factures impayées.
2. Notification de nouvelle tâche.
3. Suivi automatique des projets en retard.
4. Création automatique de tâches à la création d'un projet.
5. Notification de nouveau client.
6. Suivi des dépenses en attente.
7. Rappel des échéances.
8. Notification de paiement confirmé.
9. Relance des clients inactifs.
10. Escalade des tâches non terminées.

## 16.5. Expérience mobile

L'éditeur devra être adapté à la PWA.

Sur mobile :

- Les blocs devront être accessibles.
- Les formulaires devront être adaptés.
- Les connexions devront rester faciles à gérer.
- Les configurations complexes pourront utiliser une présentation verticale.

---

# 17. EXÉCUTION DES AUTOMATISATIONS

## 17.1. Moteur d'exécution

Chaque exécution devra posséder un identifiant unique.

Le système devra enregistrer :

- Workflow concerné.
- Version utilisée.
- Événement déclencheur.
- Entreprise propriétaire.
- Date de démarrage.
- Date de fin.
- Statut.
- Résultat.
- Nombre d'actions exécutées.
- Nombre d'actions échouées.

## 17.2. Statuts d'exécution

| Statut    | Description                        |
| --------- | ---------------------------------- |
| Pending   | En attente                         |
| Queued    | Placé dans une file                |
| Running   | En cours                           |
| Waiting   | En attente d'un événement ou délai |
| Completed | Terminé                            |
| Failed    | Échec                              |
| Cancelled | Annulé                             |
| Retrying  | Nouvelle tentative                 |

## 17.3. Exécution asynchrone

Les opérations longues devront être exécutées dans des jobs Laravel.

Les actions rapides et critiques pourront être exécutées selon une stratégie synchrone lorsque cela est justifié.

## 17.4. Gestion des dépendances

Une action ne pourra être exécutée que lorsque ses dépendances auront été satisfaites.

## 17.5. Idempotence

Chaque action sensible devra disposer d'une protection contre les exécutions multiples non désirées.

Un même événement ne devra pas provoquer plusieurs modifications identiques à cause d'une répétition technique.

---

# 18. GESTION DES ERREURS

## 18.1. Types d'erreurs

Le système devra identifier :

- Erreur de configuration.
- Erreur de validation.
- Erreur de permission.
- Erreur de communication.
- Erreur de base de données.
- Erreur de traitement.
- Erreur de délai d'attente.
- Erreur de dépendance.
- Erreur de service externe.

## 18.2. Politique de nouvelles tentatives

Le système devra permettre de configurer :

- Le nombre maximal de tentatives.
- Le délai entre les tentatives.
- Le délai maximal d'exécution.
- Les erreurs pouvant être réessayées.
- Les erreurs définitives.

Une stratégie de backoff progressif devra être utilisée pour éviter de surcharger les services défaillants.

## 18.3. Échec définitif

Lorsqu'une action échoue définitivement :

- Enregistrer l'erreur.
- Conserver le contexte technique nécessaire.
- Marquer l'exécution.
- Notifier les administrateurs autorisés si nécessaire.
- Permettre une intervention manuelle.

## 18.4. Dead Letter Queue

Les jobs ayant épuisé leurs tentatives devront être conservés dans un mécanisme de traitement des échecs.

Les administrateurs pourront examiner les erreurs et relancer les opérations lorsque cela est sûr.

---

# 19. HISTORIQUE ET JOURNALISATION

Le moteur devra être compatible avec le document 17 — ACTIVITY_LOG_AUDIT_TRAIL_AND_SYSTEM_HISTORY_SPECIFICATIONS.

## 19.1. Historique des workflows

Chaque workflow devra posséder un historique contenant :

- Création.
- Modification.
- Activation.
- Désactivation.
- Suspension.
- Archivage.
- Suppression.

## 19.2. Historique des exécutions

Chaque exécution devra présenter :

- Heure de démarrage.
- Heure de fin.
- Déclencheur.
- Conditions évaluées.
- Actions exécutées.
- Résultats.
- Erreurs.
- Durée totale.

## 19.3. Journal détaillé

L'utilisateur devra pouvoir consulter le parcours d'une exécution étape par étape.

Les journaux devront éviter d'exposer les mots de passe, jetons, données bancaires sensibles ou autres secrets.

## 19.4. Filtrage

Les historiques pourront être filtrés par :

- Workflow.
- Statut.
- Date.
- Utilisateur.
- Catégorie.
- Type d'erreur.
- Durée d'exécution.

---

# 20. API LARAVEL

## 20.1. Architecture

Le moteur devra exposer des services internes et des endpoints API sécurisés.

Les endpoints devront respecter l'architecture API globale de ServiceFlow.

## 20.2. Endpoints principaux

### Gestion des workflows

POST /api/v1/automations

GET /api/v1/automations

GET /api/v1/automations/{id}

PUT /api/v1/automations/{id}

DELETE /api/v1/automations/{id}

POST /api/v1/automations/{id}/activate

POST /api/v1/automations/{id}/pause

POST /api/v1/automations/{id}/duplicate

### Gestion des exécutions

GET /api/v1/automation-runs

GET /api/v1/automation-runs/{id}

POST /api/v1/automation-runs/{id}/cancel

POST /api/v1/automation-runs/{id}/retry

### Gestion des modèles

GET /api/v1/automation-templates

POST /api/v1/automation-templates/{id}/install

### Tests

POST /api/v1/automations/{id}/validate

POST /api/v1/automations/{id}/test

Les opérations de relance et d'annulation devront vérifier l'état réel de l'exécution avant toute intervention.

## 20.3. Validation API

Toutes les données reçues devront être validées.

Les configurations de workflows devront être contrôlées avant leur activation.

## 20.4. Format des réponses

Les réponses devront respecter le format JSON standard de ServiceFlow.

---

# 21. STRUCTURE DE LA BASE DE DONNÉES

Les tables suivantes devront être prévues.

## 21.1. workflows

Champs principaux :

- id
- organization_id
- name
- description
- category
- status
- current_version
- created_by
- created_at
- updated_at
- deleted_at

## 21.2. workflow_versions

- id
- organization_id
- workflow_id
- version_number
- definition_json
- change_summary
- created_by
- created_at

## 21.3. workflow_triggers

- id
- organization_id
- workflow_id
- trigger_type
- event_name
- configuration_json
- is_active
- created_at

## 21.4. workflow_conditions

- id
- organization_id
- workflow_id
- condition_group
- condition_json
- created_at

## 21.5. workflow_actions

- id
- organization_id
- workflow_id
- action_type
- action_order
- configuration_json
- created_at

## 21.6. workflow_executions

- id
- organization_id
- workflow_id
- workflow_version_id
- trigger_event_id
- status
- started_at
- completed_at
- execution_context
- error_summary
- created_at

## 21.7. workflow_execution_steps

- id
- organization_id
- execution_id
- step_identifier
- step_type
- status
- input_data
- output_data
- error_message
- started_at
- completed_at

## 21.8. workflow_schedules

- id
- organization_id
- workflow_id
- schedule_type
- scheduled_at
- timezone
- recurrence_rule
- status
- created_at

## 21.9. workflow_templates

- id
- name
- description
- category
- definition_json
- is_system_template
- created_at

Les modèles système devront être séparés des modèles propres aux entreprises.

## 21.10. workflow_audit_logs

- id
- organization_id
- workflow_id
- user_id
- action
- previous_data
- new_data
- created_at

## 21.11. workflow_event_inbox

Table destinée à enregistrer les événements reçus et à faciliter leur traitement fiable.

Champs :

- id
- organization_id
- event_key
- event_type
- payload
- status
- received_at
- processed_at

## 21.12. workflow_action_idempotency

Table permettant de conserver les clés d'idempotence des actions.

Champs :

- id
- organization_id
- execution_id
- action_identifier
- idempotency_key
- result_reference
- status
- created_at

Les contraintes d'unicité devront empêcher les doublons correspondant à une même opération logique.

---

# 22. PERMISSIONS ET SÉCURITÉ

## 22.1. Gestion des permissions

Le système devra s'intégrer au RBAC défini dans le document 04 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS.

Permissions proposées :

- automation.view
- automation.create
- automation.edit
- automation.delete
- automation.activate
- automation.pause
- automation.execute
- automation.cancel
- automation.retry
- automation.view_history
- automation.manage_templates

## 22.2. Contrôle des actions

Chaque action devra vérifier :

- L'identité de l'entreprise.
- Les permissions nécessaires.
- Le contexte de l'exécution.
- L'autorisation d'accès aux données.
- La validité des relations utilisées.

## 22.3. Isolation multi-tenant

Toutes les opérations devront respecter l'isolation des entreprises.

Un workflow appartenant à une entreprise ne pourra jamais accéder aux données d'une autre entreprise.

Le organization_id devra être vérifié au niveau des services, requêtes et traitements asynchrones.

## 22.4. Sécurité des expressions

Les expressions conditionnelles devront utiliser un moteur d'évaluation contrôlé.

Il sera interdit d'exécuter directement du code PHP arbitraire fourni par les utilisateurs.

Les actions disponibles devront appartenir à une liste blanche.

## 22.5. Protection contre les boucles

Le système devra détecter et limiter les workflows susceptibles de se déclencher mutuellement de manière répétitive.

Des mécanismes devront contrôler :

- Le nombre maximal d'étapes.
- Le nombre maximal d'exécutions en chaîne.
- Les cycles de déclenchement.
- La fréquence d'exécution.
- Les délais maximaux.

---

# 23. ARCHITECTURE MULTI-TENANT

## 23.1. Isolation des workflows

Chaque entreprise disposera de son propre espace d'automatisation.

Les entreprises pourront créer leurs workflows indépendamment.

## 23.2. Configuration par entreprise

Chaque tenant pourra configurer :

- Ses workflows.
- Ses déclencheurs.
- Ses conditions.
- Ses actions.
- Ses modèles.
- Ses planifications.
- Ses quotas.
- Ses permissions.

## 23.3. Quotas

Le système devra prévoir des limites configurables :

- Nombre de workflows actifs.
- Nombre d'exécutions mensuelles.
- Nombre d'actions exécutées.
- Nombre d'actions simultanées.
- Fréquence des déclencheurs.
- Capacité de stockage des historiques.

Les limites devront être contrôlées selon les offres commerciales de ServiceFlow.

## 23.4. Priorisation

Les traitements pourront être répartis selon plusieurs niveaux de priorité.

Une entreprise ne devra pas pouvoir monopoliser les ressources du moteur.

---

# 24. PERFORMANCE ET SCALABILITÉ

Le moteur devra pouvoir supporter une augmentation progressive du nombre d'entreprises et d'exécutions.

## 24.1. Optimisation

Les mesures suivantes devront être appliquées :

- Indexation des tables.
- Traitements asynchrones.
- Mise en cache des configurations.
- Pagination des historiques.
- Optimisation des requêtes.
- Traitement par lots.
- Limitation des événements inutiles.

## 24.2. Files d'attente

Les files pourront être réparties par catégories :

- automation-high.
- automation-default.
- automation-low.
- automation-scheduled.
- automation-notifications.
- automation-retries.

## 24.3. Monitoring

Le système devra surveiller :

- Le nombre d'exécutions.
- Le temps moyen d'exécution.
- Le taux d'échec.
- Les files d'attente.
- Les jobs bloqués.
- Les actions les plus utilisées.
- La consommation des ressources.

---

# 25. INTÉGRATION AVEC LES AUTRES MODULES SERVICEFLOW

Le moteur devra communiquer avec les modules déjà définis.

| Document | Module                   | Intégration                   |
| -------- | ------------------------ | ----------------------------- |
| 08       | Architecture technique   | Infrastructure Laravel        |
| 09       | Authentification         | Identité des utilisateurs     |
| 10       | Gestion des utilisateurs | Affectations                  |
| 11       | Gestion des rôles        | Permissions                   |
| 12       | Gestion des clients      | Triggers et actions           |
| 13       | Gestion des projets      | Triggers et actions           |
| 14       | Gestion des tâches       | Automatisations               |
| 15       | Gestion financière       | Dépenses et budgets           |
| 16       | Facturation              | Rappels et statuts            |
| 17       | Paiements                | Confirmation et rapprochement |
| 20       | Sécurité                 | Contrôle des accès            |
| 23       | Frontend et UI/UX        | Workflow Builder              |
| 24       | Administration           | Configuration                 |
| 25       | Recherche                | Recherche des workflows       |
| 26       | Audit Trail              | Traçabilité                   |
| 27       | Fichiers                 | Documents générés             |
| 28       | Import/Export            | Importation des modèles       |
| 29       | Notifications            | Communications automatiques   |

Le moteur devra utiliser les services métier existants plutôt que reproduire directement la logique des autres modules.

---

# 26. INTERFACE DE GESTION DES AUTOMATISATIONS

## 26.1. Tableau de bord

Une page dédiée présentera :

- Nombre de workflows.
- Workflows actifs.
- Workflows suspendus.
- Exécutions aujourd'hui.
- Exécutions réussies.
- Exécutions échouées.
- Taux de réussite.
- Dernières automatisations exécutées.

## 26.2. Liste des workflows

Colonnes :

- Nom.
- Catégorie.
- Déclencheur.
- Statut.
- Dernière exécution.
- Nombre d'exécutions.
- Créateur.
- Date de création.

## 26.3. Détails d'un workflow

La page de détail devra afficher :

- Description.
- Configuration.
- Version.
- Statut.
- Déclencheurs.
- Conditions.
- Actions.
- Historique.
- Statistiques.

## 26.4. Centre des erreurs

Une interface permettra de consulter :

- Les exécutions échouées.
- Les actions problématiques.
- Les erreurs techniques.
- Les tentatives restantes.
- Les opérations nécessitant une intervention.

---

# 27. TESTS ET VALIDATION

Le moteur devra posséder un système de test avant activation.

## 27.1. Validation structurelle

Vérifier :

- La présence d'un déclencheur.
- La validité des conditions.
- La configuration des actions.
- La cohérence des connexions.
- Les champs obligatoires.
- Les dépendances.

## 27.2. Simulation

L'utilisateur pourra simuler un workflow avec des données de test.

La simulation devra présenter :

- Le déclencheur simulé.
- Les conditions évaluées.
- Les branches sélectionnées.
- Les actions prévues.
- Les résultats théoriques.

Aucune action réelle ne devra être exécutée pendant une simulation.

## 27.3. Tests automatisés

Les développeurs devront prévoir :

- Tests unitaires.
- Tests d'intégration.
- Tests de permissions.
- Tests multi-tenant.
- Tests d'idempotence.
- Tests de concurrence.
- Tests de planification.
- Tests de reprise après erreur.
- Tests de charge.

---

# 28. RÈGLES MÉTIER IMPORTANTES

Les règles suivantes seront obligatoires.

1. Un workflow ne peut être activé sans validation.
2. Un workflow désactivé ne reçoit plus de nouveaux déclenchements.
3. Une exécution déjà commencée conserve sa version initiale.
4. Une action sensible vérifie toujours les permissions.
5. Une entreprise ne peut accéder aux workflows d'une autre entreprise.
6. Une action ne doit pas être exécutée plusieurs fois à cause d'un doublon technique.
7. Les opérations financières doivent utiliser les services financiers officiels.
8. Les communications respectent les préférences applicables.
9. Les actions échouées doivent être journalisées.
10. Les workflows doivent être protégés contre les boucles.
11. Les actions différées doivent conserver leur contexte.
12. Les modifications ne doivent pas corrompre les exécutions en cours.
13. Les opérations critiques doivent être traçables.
14. Les quotas doivent être contrôlés.
15. Les workflows doivent être annulables lorsque leur état le permet.
16. Les événements doivent être traités de manière fiable.
17. Les exécutions doivent être isolées par tenant.
18. Les secrets ne doivent jamais apparaître dans les journaux.

---

# 29. STRUCTURE DES DOSSIERS LARAVEL

Organisation indicative :

app/

Modules/

    Automation/

      Models/

        Workflow.php

        WorkflowVersion.php

        WorkflowTrigger.php

        WorkflowCondition.php

        WorkflowAction.php

        WorkflowExecution.php

        WorkflowExecutionStep.php

      Services/

        WorkflowService.php

        TriggerEngine.php

        ConditionEngine.php

        ActionEngine.php

        ExecutionEngine.php

        SchedulerEngine.php

        WorkflowValidator.php

        WorkflowSimulator.php

        IdempotencyService.php

      Actions/

        BaseAction.php

        CreateTaskAction.php

        UpdateRecordAction.php

        SendNotificationAction.php

        SendEmailAction.php

        AssignUserAction.php

      Triggers/

        BaseTrigger.php

        ModelCreatedTrigger.php

        ModelUpdatedTrigger.php

        ScheduledTrigger.php

      Jobs/

        ProcessWorkflowJob.php

        ExecuteWorkflowActionJob.php

        ProcessScheduledWorkflowJob.php

      Events/

        WorkflowStarted.php

        WorkflowCompleted.php

        WorkflowFailed.php

      Listeners/

        DispatchWorkflowListener.php

      Policies/

        WorkflowPolicy.php

      Http/

        Controllers/

        Requests/

        Resources/

      Database/

        Migrations/

        Seeders/

      Enums/

      Exceptions/

      Tests/

L'organisation exacte pourra évoluer avec l'architecture générale de ServiceFlow.

---

# 30. ÉVOLUTIONS FUTURES

Le moteur devra être conçu pour permettre l'ajout ultérieur de nouvelles fonctionnalités.

## 30.1. Automatisations avancées

- Workflows intermodules complexes.
- Bibliothèque publique de modèles.
- Automatisations réutilisables.
- Sous-workflows.
- Workflows déclenchés par API.
- Webhooks entrants et sortants.
- Connecteurs externes.

## 30.2. Intelligence artificielle

Des fonctionnalités assistées par IA pourront être ajoutées ultérieurement :

- Suggestion de workflows.
- Génération de workflows à partir d'instructions textuelles.
- Analyse des automatisations.
- Détection des anomalies.
- Suggestions d'optimisation.
- Explication des erreurs.

Les actions financières, les permissions et les opérations sensibles devront conserver des contrôles déterministes et des validations appropriées.

## 30.3. Marketplace

Une marketplace pourra permettre aux utilisateurs de partager ou d'installer des modèles d'automatisation.

Les modèles devront être validés avant leur publication.

---

# 31. CRITÈRES D'ACCEPTATION

Le module sera considéré comme fonctionnel lorsque les conditions suivantes seront remplies.

| ID      | Critère                        | Priorité |
| ------- | ------------------------------ | -------- |
| AUT-001 | Création d'un workflow         | Critique |
| AUT-002 | Modification d'un workflow     | Critique |
| AUT-003 | Activation et désactivation    | Critique |
| AUT-004 | Déclencheurs événementiels     | Critique |
| AUT-005 | Conditions simples             | Critique |
| AUT-006 | Conditions multiples           | Haute    |
| AUT-007 | Actions automatiques           | Critique |
| AUT-008 | Actions conditionnelles        | Haute    |
| AUT-009 | Planification                  | Haute    |
| AUT-010 | Notifications automatiques     | Haute    |
| AUT-011 | Exécution asynchrone           | Critique |
| AUT-012 | Gestion des erreurs            | Critique |
| AUT-013 | Historique des exécutions      | Critique |
| AUT-014 | Protection contre les doublons | Critique |
| AUT-015 | Isolation multi-tenant         | Critique |
| AUT-016 | Gestion des permissions        | Critique |
| AUT-017 | Workflow Builder visuel        | Haute    |
| AUT-018 | Simulation                     | Haute    |
| AUT-019 | Bibliothèque de modèles        | Moyenne  |
| AUT-020 | Monitoring                     | Haute    |
| AUT-021 | Versionnement                  | Haute    |
| AUT-022 | Gestion des branches           | Haute    |
| AUT-023 | Gestion des délais             | Haute    |
| AUT-024 | Gestion des quotas             | Haute    |
| AUT-025 | API de gestion                 | Haute    |

---

# 32. CONCLUSION GÉNÉRALE

Le moteur d'automatisation constitue un composant stratégique de ServiceFlow.

Il permettra de transformer la plateforme en un véritable système de gestion intelligent des opérations d'entreprise.

Grâce à ce module, les entreprises pourront automatiser leurs processus administratifs, commerciaux, financiers et opérationnels.

L'architecture devra privilégier :

- La modularité.
- La fiabilité.
- La sécurité.
- La scalabilité.
- L'extensibilité.
- La traçabilité.
- L'isolation multi-tenant.
- La facilité d'utilisation.

Le moteur devra être suffisamment flexible pour accompagner les petites entreprises comme les organisations ayant des processus métier plus complexes.

**OBJECTIF FINAL :** permettre à chaque entreprise utilisant ServiceFlow de construire ses propres automatisations métier, de réduire les tâches répétitives et de centraliser l'ensemble de ses processus automatisés dans une seule plateforme.

---

**FIN DU DOCUMENT 30**

**Référence :** 20 — AUTOMATION_WORKFLOW_AND_BUSINESS_RULES_ENGINE_SPECIFICATIONS

**Projet :** ServiceFlow

**Technologies principales :** Laravel + PWA

**Architecture :** Modular Monolith évolutif, Multi-tenant SaaS

---

## Prochaine étape recommandée

Nous avons maintenant **30 grands documents de spécifications pour ServiceFlow**.

Je recommande de passer au document suivant :
