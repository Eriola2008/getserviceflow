# 14 — NOTIFICATION AND COMMUNICATION SYSTEM

> **Portée :** MVP V1 : canal interne uniquement · email/SMS/WhatsApp/push différés en V2+. **Exception explicite (Phase 8, décision validée) : l'invitation d'un membre utilise un envoi e-mail réel dès le V1**, car c'est le seul canal capable d'atteindre une personne sans compte ni session active — à la différence des notifications comportementales (nouveau rendez-vous, etc.), qui restent internes uniquement en V1. Détail du mécanisme : `04_SECURITY_AND_PERMISSIONS.md` §9. `MAIL_MAILER=log` est conservé en développement/tests ; un fournisseur réel sera configuré uniquement en production.
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Ce document reprend le contenu le plus complet trouvé (ex-document 29) ; le doublon plus court (ex-document 19) est conservé dans `archive/14_NOTIFICATION_duplicate.md`. Seul le canal de notification interne (en base, affiché dans l'app) est implémenté en V1. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 29 — NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS)_

Ce document définira entièrement le système de notifications et de communication de ServiceFlow.

Il couvrira notamment :

1. Architecture globale des notifications.
2. Notifications internes.
3. Notifications en temps réel.
4. Notifications push PWA.
5. Notifications par e-mail.
6. Notifications SMS.
7. Notifications liées aux clients.
8. Notifications liées aux projets.
9. Notifications liées aux tâches.
10. Notifications liées aux factures.
11. Notifications liées aux paiements.
12. Notifications liées aux dépenses.
13. Notifications administratives.
14. Notifications système.
15. Notifications automatiques.
16. Modèles de notifications.
17. Gestion des préférences utilisateur.
18. Gestion des abonnements aux notifications.
19. Centre de notifications.
20. Compteur de notifications non lues.
21. Marquage comme lu.
22. Archivage.
23. Suppression.
24. Règles de déclenchement.
25. File d'attente des notifications.
26. Gestion des échecs.
27. Historique des envois.
28. Gestion des fournisseurs e-mail et SMS.
29. API Laravel.
30. Interface frontend PWA.
31. Permissions et sécurité.
32. Architecture multi-tenant.

**Nous poursuivrons avec le même niveau d'exigence afin de construire une documentation de référence cohérente pour l'ensemble de ServiceFlow.**

Nous passons officiellement au **document 29 de la documentation technique et fonctionnelle de ServiceFlow**.

Ce document est particulièrement important : les notifications permettront à ServiceFlow de communiquer automatiquement avec les utilisateurs, de signaler les événements importants et de faciliter le suivi des activités de chaque entreprise.

Nous conserverons les choix architecturaux déjà établis :

- **Type d'application :** SaaS multi-tenant.
- **Backend :** Laravel.
- **Frontend :** Progressive Web App (PWA).
- **Architecture :** API REST.
- **Base de données :** relationnelle.
- **Communication temps réel :** WebSockets.
- **Traitement asynchrone :** Laravel Queues.
- **Notifications :** internes, push, e-mail et SMS.

Voici le document de référence complet.

**Projet :** ServiceFlow  
**Document :** 29  
**Nom technique :** NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS  
**Catégorie :** Functional Specifications / Technical Specifications  
**Backend :** Laravel  
**Frontend :** PWA  
**Architecture :** Multi-Tenant SaaS  
**Version :** 1.0  
**Statut :** Spécification de référence

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit intégralement le système de notifications et de communication de ServiceFlow.

Il décrit les mécanismes permettant à la plateforme d'informer automatiquement les utilisateurs des événements importants concernant :

- Les clients.
- Les contacts.
- Les projets.
- Les tâches.
- Les factures.
- Les paiements.
- Les dépenses.
- Les utilisateurs.
- Les activités administratives.
- Les abonnements.
- Les opérations système.

Le système devra permettre de communiquer avec les utilisateurs à travers plusieurs canaux :

1. Notifications internes.
2. Notifications en temps réel.
3. Notifications push PWA.
4. Notifications par e-mail.
5. Notifications par SMS.

L'objectif est de construire un système centralisé, fiable, évolutif, configurable et entièrement compatible avec l'architecture multi-tenant de ServiceFlow.

# 2. OBJECTIFS FONCTIONNELS

Le système devra permettre :

1. D'informer les utilisateurs des événements importants.
2. D'automatiser les communications.
3. De réduire les oublis de tâches et d'échéances.
4. De faciliter le suivi des activités.
5. De notifier les utilisateurs en temps réel.
6. De personnaliser les préférences de notification.
7. De gérer plusieurs canaux de communication.
8. De conserver un historique des notifications.
9. De gérer les échecs d'envoi.
10. De contrôler les notifications selon les permissions.
11. De permettre aux administrateurs de configurer les règles.
12. De garantir l'isolation des données entre entreprises.

# 3. ARCHITECTURE GLOBALE

Le système reposera sur une architecture centralisée.

Composants principaux :

- Notification Event Manager.
- Notification Trigger Engine.
- Notification Dispatcher.
- Notification Template Engine.
- Notification Preference Manager.
- Notification Queue Manager.
- Real-Time Notification Gateway.
- Web Push Service.
- Email Delivery Service.
- SMS Delivery Service.
- Notification History Manager.
- Notification Center.

## 3.1. Flux général

Le fonctionnement sera le suivant :

1. Un événement survient dans ServiceFlow.
2. Le backend Laravel détecte l'événement.
3. Le moteur identifie les règles de notification applicables.
4. Le système détermine les destinataires.
5. Les permissions des destinataires sont vérifiées.
6. Les préférences de notification sont consultées.
7. Les modèles de notification sont chargés.
8. Les notifications sont créées.
9. Les notifications sont placées dans les files d'attente appropriées.
10. Les différents canaux effectuent les envois.
11. Les résultats sont enregistrés.
12. Le centre de notifications est actualisé.

## 3.2. Architecture événementielle

Le système utilisera les événements Laravel.

Exemples :

- ClientCreated.
- ClientUpdated.
- ProjectCreated.
- ProjectUpdated.
- TaskAssigned.
- TaskCompleted.
- TaskOverdue.
- InvoiceCreated.
- InvoiceSent.
- InvoiceOverdue.
- PaymentReceived.
- PaymentFailed.
- ExpenseCreated.
- ExpenseApproved.
- UserInvited.
- UserJoined.
- SubscriptionExpiring.

Chaque événement pourra déclencher une ou plusieurs notifications.

# 4. NOTIFICATIONS INTERNES

Les notifications internes seront accessibles directement depuis l'interface ServiceFlow.

Elles seront regroupées dans un centre de notifications accessible depuis la navigation principale.

## 4.1. Informations d'une notification

Chaque notification devra contenir :

- Identifiant.
- Entreprise.
- Destinataire.
- Catégorie.
- Type.
- Titre.
- Message.
- Icône.
- Niveau de priorité.
- Type d'entité concernée.
- Identifiant de l'entité.
- URL de redirection.
- Date de création.
- Date de lecture.
- Date d'archivage.
- Statut.

## 4.2. Catégories

Les catégories principales seront :

- Clients.
- Projets.
- Tâches.
- Factures.
- Paiements.
- Dépenses.
- Utilisateurs.
- Administration.
- Système.
- Abonnement.

## 4.3. Niveaux de priorité

Quatre niveaux seront disponibles :

**Low :** information secondaire.

**Normal :** information standard.

**High :** événement important nécessitant une attention particulière.

**Urgent :** événement critique nécessitant une intervention rapide.

La priorité déterminera notamment l'ordre d'affichage et les éventuelles règles d'envoi.

# 5. NOTIFICATIONS EN TEMPS RÉEL

ServiceFlow devra afficher les nouvelles notifications sans nécessiter un rechargement manuel de la page.

## 5.1. Technologie

Le système pourra utiliser :

- Laravel Broadcasting.
- Laravel Reverb.
- WebSockets.
- Laravel Echo.
- Redis.

## 5.2. Fonctionnement

Lorsqu'une notification est créée :

1. Laravel enregistre la notification.
2. Un événement de diffusion est déclenché.
3. Le serveur transmet l'événement.
4. Le frontend reçoit la notification.
5. L'interface actualise automatiquement le compteur.
6. La nouvelle notification apparaît dans le centre de notifications.

## 5.3. Canaux privés

Les notifications devront être diffusées sur des canaux privés.

Exemple :

`private-company.{organization_id}.user.{user_id}`

L'accès devra être vérifié côté serveur.

Un utilisateur ne devra jamais pouvoir écouter les notifications d'un autre utilisateur sans autorisation explicite.

# 6. NOTIFICATIONS PUSH PWA

ServiceFlow devra prendre en charge les notifications push sur les appareils compatibles.

## 6.1. Technologies

- Service Workers.
- Web Push API.
- Push API.
- VAPID.
- Laravel Web Push compatible package.

## 6.2. Activation

L'utilisateur pourra activer les notifications push depuis les paramètres de son compte.

Le système devra :

1. Vérifier la compatibilité du navigateur.
2. Demander l'autorisation de l'utilisateur.
3. Enregistrer le service worker.
4. Créer un abonnement push.
5. Transmettre l'abonnement au backend.
6. Enregistrer l'appareil.

## 6.3. Informations d'un abonnement

Chaque abonnement devra contenir :

- Identifiant.
- User ID.
- Company ID.
- Endpoint.
- Clé publique.
- Clé d'authentification.
- Type d'appareil.
- Navigateur.
- Date d'inscription.
- Dernière utilisation.
- Statut.

Les clés privées et données sensibles devront être protégées.

## 6.4. Gestion multi-appareils

Un utilisateur pourra disposer de plusieurs abonnements push.

Exemples :

- Ordinateur professionnel.
- Smartphone.
- Tablette.

Il pourra désactiver un appareil sans affecter les autres.

## 6.5. Gestion des erreurs

Le système devra supprimer ou désactiver les abonnements devenus invalides.

Les erreurs temporaires pourront être réessayées.

# 7. NOTIFICATIONS PAR E-MAIL

ServiceFlow devra intégrer un système d'envoi d'e-mails automatisés.

## 7.1. Technologies

Le système utilisera :

- Laravel Mail.
- Laravel Notifications.
- SMTP.
- API des fournisseurs e-mail.

## 7.2. Types d'e-mails

Les catégories comprendront :

- Invitations.
- Notifications de projets.
- Notifications de tâches.
- Factures.
- Paiements.
- Rappels.
- Alertes administratives.
- Alertes système.
- Abonnement.

## 7.3. Structure des e-mails

Chaque e-mail devra contenir :

- Expéditeur.
- Nom de l'expéditeur.
- Destinataire.
- Sujet.
- Contenu HTML.
- Version texte.
- Date d'envoi.
- Identifiant du modèle.
- Identifiant de l'événement.

## 7.4. Personnalisation

Les entreprises pourront personnaliser :

- Le nom de l'expéditeur, dans les limites du fournisseur.
- Le logo.
- Les couleurs.
- Le pied de page.
- Les informations de contact.

L'identité visuelle devra être isolée par entreprise.

## 7.5. Statuts

Les statuts possibles seront :

- Pending.
- Queued.
- Sending.
- Sent.
- Delivered, lorsque confirmé par le fournisseur.
- Failed.
- Bounced.
- Rejected.

Un e-mail marqué comme envoyé ne devra pas automatiquement être considéré comme délivré.

# 8. NOTIFICATIONS PAR SMS

ServiceFlow devra pouvoir envoyer des SMS pour les communications nécessitant une attention particulière.

## 8.1. Utilisation

Les SMS pourront être utilisés pour :

- Alertes importantes.
- Rappels d'échéances.
- Informations de paiement.
- Notifications administratives.
- Alertes de sécurité.
- Confirmations importantes.

## 8.2. Fournisseurs

L'architecture devra permettre l'intégration de plusieurs fournisseurs SMS.

Exemples :

- Twilio.
- Vonage.
- Termii.
- Autres fournisseurs compatibles.

## 8.3. Gestion des numéros

Les numéros devront être stockés dans un format international normalisé.

Le système devra vérifier :

- La validité du numéro.
- L'indicatif du pays.
- La disponibilité du service.
- Les préférences de communication.

## 8.4. Statuts

- Pending.
- Queued.
- Sending.
- Sent.
- Delivered.
- Failed.
- Undelivered.

La disponibilité du statut Delivered dépendra des informations transmises par le fournisseur.

## 8.5. Contrôle des coûts

L'administrateur devra pouvoir :

- Consulter le nombre de SMS envoyés.
- Consulter les coûts lorsque disponibles.
- Définir des limites d'utilisation.
- Identifier les entreprises consommatrices.
- Désactiver les envois automatiques.
- Configurer des plafonds.

# 9. NOTIFICATIONS LIÉES AUX CLIENTS

Le système devra notifier les utilisateurs des événements importants concernant les clients.

Événements :

1. Nouveau client créé.
2. Informations du client modifiées.
3. Nouveau contact ajouté.
4. Contact supprimé.
5. Client attribué à un utilisateur.
6. Changement de responsable.
7. Nouveau document ajouté.
8. Note ajoutée.
9. Client archivé.
10. Client réactivé.

Les destinataires seront déterminés selon les responsabilités et permissions.

# 10. NOTIFICATIONS LIÉES AUX PROJETS

Événements :

1. Nouveau projet créé.
2. Projet attribué.
3. Utilisateur ajouté au projet.
4. Utilisateur retiré du projet.
5. Projet modifié.
6. Changement de statut.
7. Nouvelle activité.
8. Nouveau commentaire.
9. Nouveau fichier.
10. Projet proche de son échéance.
11. Projet en retard.
12. Projet terminé.
13. Projet archivé.

Les membres concernés pourront recevoir les notifications correspondantes.

# 11. NOTIFICATIONS LIÉES AUX TÂCHES

Événements :

1. Nouvelle tâche créée.
2. Tâche attribuée.
3. Changement d'assignation.
4. Modification de priorité.
5. Modification de statut.
6. Nouvelle échéance.
7. Échéance proche.
8. Tâche en retard.
9. Commentaire ajouté.
10. Mention dans un commentaire.
11. Fichier ajouté.
12. Tâche terminée.
13. Tâche réouverte.
14. Tâche annulée.

## 11.1. Rappels automatiques

Les rappels pourront être programmés :

- 24 heures avant l'échéance.
- 12 heures avant l'échéance.
- 1 heure avant l'échéance.
- À la date d'échéance.
- Après dépassement de l'échéance.

Les délais devront être configurables.

Le système devra éviter les rappels en double.

# 12. NOTIFICATIONS LIÉES AUX FACTURES

Événements :

1. Facture créée.
2. Facture modifiée.
3. Facture envoyée.
4. Facture consultée, si le mécanisme de suivi est activé.
5. Facture proche de son échéance.
6. Facture échue.
7. Facture partiellement payée.
8. Facture entièrement payée.
9. Facture annulée.
10. Facture en retard.

Les notifications devront distinguer les informations destinées aux collaborateurs de celles destinées aux clients.

# 13. NOTIFICATIONS LIÉES AUX PAIEMENTS

Événements :

1. Paiement initié.
2. Paiement reçu.
3. Paiement confirmé.
4. Paiement échoué.
5. Paiement rejeté.
6. Remboursement initié.
7. Remboursement confirmé.
8. Remboursement échoué.
9. Paiement en attente.
10. Paiement rapproché avec une facture.

Les notifications devront respecter les règles de confidentialité financière.

Aucune donnée bancaire sensible ne devra être incluse dans les messages.

# 14. NOTIFICATIONS LIÉES AUX DÉPENSES

Événements :

1. Nouvelle dépense créée.
2. Dépense soumise à validation.
3. Dépense approuvée.
4. Dépense rejetée.
5. Dépense modifiée.
6. Nouvelle pièce justificative.
7. Dépense associée à un projet.
8. Dépense supprimée.

Les notifications devront respecter le circuit de validation défini dans le module financier.

# 15. NOTIFICATIONS ADMINISTRATIVES

Les administrateurs devront recevoir des notifications concernant :

- Nouvel utilisateur.
- Invitation acceptée.
- Invitation expirée.
- Modification des rôles.
- Modification des permissions.
- Désactivation d'un utilisateur.
- Changement de configuration.
- Modification des paramètres de sécurité.
- Connexion inhabituelle, lorsque détectée.
- Modification des paramètres de communication.

Les actions sensibles devront également être inscrites dans le journal d'audit.

# 16. NOTIFICATIONS SYSTÈME

Les notifications système concerneront le fonctionnement général de ServiceFlow.

Exemples :

- Maintenance programmée.
- Maintenance terminée.
- Incident technique.
- Indisponibilité d'un service.
- Échec d'une intégration.
- Problème de synchronisation.
- Limite de stockage atteinte.
- Limite d'utilisation atteinte.
- Échec de sauvegarde.
- Problème de traitement asynchrone.

Les notifications globales pourront être envoyées à toutes les entreprises concernées.

Les notifications propres à une entreprise devront rester isolées.

# 17. NOTIFICATIONS AUTOMATIQUES

ServiceFlow devra intégrer un moteur de règles automatiques.

## 17.1. Règles disponibles

Une règle pourra être définie selon :

- Un événement.
- Une condition.
- Un délai.
- Un destinataire.
- Un canal.
- Un modèle.
- Une priorité.

## 17.2. Exemple

Règle :

Lorsqu'une tâche arrive à échéance dans 24 heures :

1. Identifier le responsable.
2. Vérifier que la tâche est toujours active.
3. Vérifier les préférences.
4. Vérifier qu'un rappel équivalent n'a pas déjà été envoyé.
5. Générer la notification.
6. Enregistrer le résultat.

## 17.3. Planification

Les notifications différées seront gérées avec Laravel Scheduler.

Les tâches planifiées devront être exécutées dans un environnement fiable.

# 18. MODÈLES DE NOTIFICATIONS

Un système centralisé de templates sera développé.

## 18.1. Informations

Chaque modèle contiendra :

- ID.
- Company ID, facultatif pour les modèles globaux.
- Nom.
- Code unique.
- Catégorie.
- Canal.
- Sujet.
- Contenu.
- Langue.
- Statut.
- Date de création.
- Date de modification.

## 18.2. Variables dynamiques

Exemples :

`{{user_name}}`

`{{company_name}}`

`{{client_name}}`

`{{project_name}}`

`{{task_name}}`

`{{invoice_number}}`

`{{invoice_amount}}`

`{{due_date}}`

`{{action_url}}`

Les variables devront être validées avant rendu.

Le moteur de templates devra échapper les contenus dynamiques pour éviter les injections HTML.

## 18.3. Gestion multilingue

Les modèles devront prendre en charge plusieurs langues.

La langue du destinataire sera prioritaire.

En l'absence de traduction, la langue par défaut de l'entreprise sera utilisée.

# 19. PRÉFÉRENCES UTILISATEUR

Chaque utilisateur pourra configurer ses préférences de notification.

## 19.1. Préférences générales

- Notifications internes activées.
- Notifications push activées.
- E-mails activés.
- SMS activés.
- Résumés automatiques activés.

## 19.2. Préférences par catégorie

L'utilisateur pourra choisir les notifications qu'il souhaite recevoir pour :

- Clients.
- Projets.
- Tâches.
- Factures.
- Paiements.
- Dépenses.
- Administration.
- Système.

## 19.3. Préférences par canal

Exemple :

| Catégorie      | Interne | Push | E-mail | SMS         |
| -------------- | ------- | ---- | ------ | ----------- |
| Clients        | Oui     | Oui  | Oui    | Non         |
| Projets        | Oui     | Oui  | Non    | Non         |
| Tâches         | Oui     | Oui  | Oui    | Non         |
| Factures       | Oui     | Oui  | Oui    | Oui         |
| Paiements      | Oui     | Oui  | Oui    | Selon règle |
| Dépenses       | Oui     | Non  | Oui    | Non         |
| Administration | Oui     | Oui  | Oui    | Selon règle |

Cette configuration constitue un exemple initial. Chaque utilisateur pourra adapter les préférences autorisées.

Les notifications de sécurité et certaines communications obligatoires pourront suivre des règles spécifiques qui ne sont pas désactivables depuis les préférences ordinaires.

# 20. GESTION DES ABONNEMENTS AUX NOTIFICATIONS

Les utilisateurs devront pouvoir s'abonner aux événements qui les concernent.

Exemples :

- Suivre un projet.
- Suivre une tâche.
- Suivre un client.
- Recevoir les modifications d'un document.
- Suivre une facture.

L'abonnement devra être associé à :

- L'utilisateur.
- L'entreprise.
- Le type d'entité.
- L'identifiant de l'entité.
- Les événements concernés.
- Les canaux autorisés.

Un utilisateur ne pourra s'abonner qu'à des entités auxquelles il a accès.

# 21. CENTRE DE NOTIFICATIONS

Le centre de notifications sera accessible depuis l'interface principale.

## 21.1. Interface

Il comprendra :

- Icône de notification.
- Compteur non lu.
- Liste des notifications.
- Date et heure.
- Catégorie.
- Priorité.
- État de lecture.
- Action principale.
- Accès au centre complet.

## 21.2. Organisation

Les notifications pourront être regroupées :

- Toutes.
- Non lues.
- Lues.
- Archivées.
- Par catégorie.

## 21.3. Actions

L'utilisateur pourra :

- Ouvrir une notification.
- Marquer comme lue.
- Marquer comme non lue.
- Archiver.
- Supprimer.
- Tout marquer comme lu.
- Accéder à l'élément concerné.

## 21.4. Actualisation

Le centre devra se mettre à jour automatiquement grâce aux WebSockets.

Une synchronisation périodique pourra servir de mécanisme de secours.

# 22. COMPTEUR DE NOTIFICATIONS NON LUES

Un compteur sera affiché sur l'icône de notification.

Exemple :

- 0 : aucune notification non lue.
- 1 : une notification non lue.
- 12 : douze notifications non lues.
- 99+ : plus de 99 notifications non lues.

Le compteur devra être actualisé :

- À la réception d'une notification.
- Après lecture.
- Après suppression.
- Après archivage, selon les règles retenues.
- Après synchronisation.

Le calcul devra être effectué côté serveur.

# 23. MARQUAGE COMME LU

Chaque notification devra posséder un état de lecture propre au destinataire.

Actions :

- Marquer une notification comme lue.
- Marquer plusieurs notifications comme lues.
- Tout marquer comme lu.

Le système devra enregistrer la date de lecture.

L'ouverture d'une notification pourra automatiquement la marquer comme lue.

# 24. ARCHIVAGE ET SUPPRESSION

## 24.1. Archivage

L'archivage permettra de retirer une notification de la liste principale sans supprimer son historique.

## 24.2. Suppression

La suppression devra être contrôlée.

Les utilisateurs pourront supprimer leurs notifications personnelles.

Les administrateurs pourront appliquer des règles de conservation selon leurs permissions.

La suppression d'une notification interne ne devra pas supprimer automatiquement les traces d'envoi externes nécessaires à l'audit.

## 24.3. Conservation

Une politique de rétention devra être configurable.

Les notifications anciennes pourront être archivées automatiquement.

# 25. RÈGLES DE DÉCLENCHEMENT

Chaque événement devra être associé à une configuration de déclenchement.

Exemple :

| Événement              | Destinataire              | Canal           |
| ---------------------- | ------------------------- | --------------- |
| Nouvelle tâche         | Responsable               | Interne, Push   |
| Tâche en retard        | Responsable               | Interne, E-mail |
| Nouveau projet         | Membres                   | Interne, Push   |
| Facture envoyée        | Destinataire autorisé     | E-mail          |
| Paiement reçu          | Administrateur financier  | Interne, E-mail |
| Dépense à valider      | Validateur                | Interne, Push   |
| Invitation utilisateur | Utilisateur invité        | E-mail          |
| Incident système       | Administrateurs concernés | Interne, E-mail |

Les règles seront configurables sans nécessiter de modification du code pour les scénarios standards.

# 26. FILE D'ATTENTE DES NOTIFICATIONS

Le système utilisera Laravel Queues pour les traitements asynchrones.

## 26.1. Files

Files recommandées :

- notifications_internal.
- notifications_email.
- notifications_sms.
- notifications_push.
- notifications_realtime.
- notifications_critical.

## 26.2. Traitement

Chaque notification devra être traitée indépendamment.

Un échec d'envoi par e-mail ne devra pas empêcher l'envoi de la notification interne.

## 26.3. Gestion des tentatives

Le système devra prévoir :

- Nombre maximal de tentatives.
- Délais entre les tentatives.
- Backoff progressif.
- Détection des erreurs définitives.
- Gestion des tâches abandonnées.

## 26.4. Idempotence

Une même notification ne devra pas être envoyée plusieurs fois à cause d'une répétition accidentelle d'un événement.

Le système utilisera des clés d'idempotence adaptées.

## 26.5. Priorités

Les notifications urgentes devront pouvoir être traitées avant les notifications ordinaires.

# 27. GESTION DES ÉCHECS

Le système devra identifier les différents types d'erreurs.

Exemples :

- Adresse e-mail invalide.
- Numéro de téléphone invalide.
- Fournisseur indisponible.
- Erreur SMTP.
- Abonnement push expiré.
- Erreur WebSocket.
- Délai d'attente dépassé.
- Limite d'envoi atteinte.

Chaque erreur devra être enregistrée.

Les erreurs temporaires pourront être réessayées.

Les erreurs définitives devront être signalées sans provoquer des tentatives inutiles.

# 28. HISTORIQUE DES ENVOIS

ServiceFlow devra conserver un historique des communications.

Informations :

- ID.
- Company ID.
- User ID.
- Notification ID.
- Canal.
- Fournisseur.
- Destinataire.
- Modèle utilisé.
- Statut.
- Identifiant externe.
- Date de création.
- Date d'envoi.
- Date de confirmation.
- Message d'erreur.

Les informations sensibles devront être masquées ou protégées.

Les administrateurs autorisés pourront consulter l'historique.

# 29. GESTION DES FOURNISSEURS E-MAIL ET SMS

Le système devra utiliser une architecture permettant de changer de fournisseur sans modifier les fonctionnalités métier.

## 29.1. Configuration e-mail

Paramètres :

- Fournisseur.
- Hôte SMTP ou endpoint API.
- Port.
- Nom d'utilisateur.
- Identifiants sécurisés.
- Adresse expéditrice.
- Nom expéditeur.
- Statut.

## 29.2. Configuration SMS

Paramètres :

- Fournisseur.
- API endpoint.
- Identifiant du compte.
- Clé API.
- Expéditeur.
- Limite d'envoi.
- Statut.

## 29.3. Sécurité

Les identifiants devront être chiffrés au repos.

Ils ne devront jamais être exposés dans les réponses API.

Les clés devront être masquées dans les interfaces administratives.

## 29.4. Webhooks

Les fournisseurs pourront transmettre des événements :

- E-mail délivré.
- E-mail rejeté.
- E-mail retourné.
- SMS délivré.
- SMS échoué.

Les webhooks devront être authentifiés et protégés contre les répétitions frauduleuses.

# 30. API LARAVEL

L'API devra permettre au frontend PWA de gérer les notifications.

Préfixe :

`/api/v1/notifications`

## 30.1. Consultation

`GET /api/v1/notifications`

Récupère les notifications de l'utilisateur connecté.

Paramètres :

- page.
- per_page.
- category.
- status.
- priority.
- archived.

## 30.2. Compteur

`GET /api/v1/notifications/unread-count`

Retourne le nombre de notifications non lues.

## 30.3. Détails

`GET /api/v1/notifications/{id}`

Récupère une notification.

## 30.4. Marquer comme lue

`PATCH /api/v1/notifications/{id}/read`

## 30.5. Marquer comme non lue

`PATCH /api/v1/notifications/{id}/unread`

## 30.6. Tout marquer comme lu

`POST /api/v1/notifications/mark-all-read`

## 30.7. Archivage

`PATCH /api/v1/notifications/{id}/archive`

## 30.8. Suppression

`DELETE /api/v1/notifications/{id}`

## 30.9. Suppression multiple

`POST /api/v1/notifications/bulk-delete`

## 30.10. Préférences

`GET /api/v1/notification-preferences`

`PUT /api/v1/notification-preferences`

## 30.11. Abonnements push

`POST /api/v1/push-subscriptions`

`GET /api/v1/push-subscriptions`

`DELETE /api/v1/push-subscriptions/{id}`

## 30.12. Abonnements aux événements

`GET /api/v1/notification-subscriptions`

`POST /api/v1/notification-subscriptions`

`DELETE /api/v1/notification-subscriptions/{id}`

Toutes les routes devront utiliser les middlewares d'authentification, de tenant et d'autorisation appropriés.

Les identifiants transmis devront être vérifiés pour empêcher l'accès aux notifications d'autres utilisateurs.

# 31. INTERFACE FRONTEND PWA

L'interface devra être conçue pour ordinateur, tablette et smartphone.

## 31.1. Barre de navigation

L'icône de notification sera visible dans la navigation principale.

Elle affichera le compteur de notifications non lues.

## 31.2. Panneau rapide

Un panneau déroulant permettra de consulter les notifications récentes.

Il affichera :

- Titre.
- Message.
- Date.
- Catégorie.
- État.
- Action.

## 31.3. Page complète

Une page dédiée affichera l'ensemble des notifications.

Elle proposera :

- Recherche.
- Filtres.
- Tri.
- Pagination.
- Actions multiples.
- Navigation vers les entités concernées.

## 31.4. Paramètres

Une page permettra de configurer les préférences.

Sections :

1. Notifications générales.
2. Notifications internes.
3. Notifications push.
4. Notifications e-mail.
5. Notifications SMS.
6. Préférences par catégorie.
7. Appareils connectés.

## 31.5. Responsive Design

L'interface devra s'adapter aux différentes tailles d'écran.

Sur mobile, le centre de notifications pourra utiliser une page dédiée ou un panneau plein écran.

# 32. PERMISSIONS ET SÉCURITÉ

Les notifications devront respecter les permissions de ServiceFlow.

## 32.1. Règles

Un utilisateur ne pourra consulter que ses propres notifications.

Les administrateurs pourront disposer de permissions supplémentaires.

## 32.2. Permissions proposées

- notifications.view_own
- notifications.mark_read
- notifications.archive
- notifications.delete_own
- notifications.manage_preferences
- notifications.manage_templates
- notifications.manage_rules
- notifications.view_history
- notifications.manage_providers
- notifications.manage_global

## 32.3. Protection

Le système devra protéger contre :

- Accès non autorisé.
- Fuite de données entre entreprises.
- Manipulation des identifiants.
- Injection HTML.
- Falsification de webhooks.
- Abus d'API.
- Envoi massif non autorisé.

Les informations confidentielles ne devront pas apparaître dans les notifications affichées sur les écrans verrouillés des appareils.

# 33. ARCHITECTURE MULTI-TENANT

Le système devra respecter strictement l'isolation des entreprises.

Chaque notification liée à une entreprise devra être associée à son tenant.

## 33.1. Isolation

Une entreprise ne devra jamais accéder aux notifications d'une autre entreprise.

## 33.2. Notifications globales

Certaines notifications pourront être émises par la plateforme.

Exemples :

- Maintenance.
- Mise à jour.
- Incident global.
- Communication officielle.

Elles seront distinguées des notifications propres aux entreprises.

## 33.3. Configuration par entreprise

Chaque entreprise pourra configurer :

- Ses modèles.
- Ses préférences globales.
- Ses règles autorisées.
- Ses fournisseurs personnalisés, si cette fonctionnalité est activée.
- Sa langue par défaut.
- Ses limites d'envoi.

## 33.4. Utilisateurs appartenant à plusieurs entreprises

Les notifications devront être associées au contexte de l'entreprise concernée.

Le système devra éviter de mélanger les notifications provenant de différents tenants.

# 34. STRUCTURE DE LA BASE DE DONNÉES

Les tables suivantes devront être prévues.

## 34.1. notifications

Champs :

- id
- organization_id
- user_id
- category
- type
- title
- message
- data
- priority
- notifiable_type
- notifiable_id
- action_url
- read_at
- archived_at
- created_at
- updated_at

## 34.2. notification_preferences

Champs :

- id
- organization_id
- user_id
- category
- channel
- enabled
- created_at
- updated_at

Une contrainte d'unicité devra empêcher les doublons de préférences pour un même utilisateur, tenant, catégorie et canal.

## 34.3. notification_templates

Champs :

- id
- organization_id
- name
- code
- category
- channel
- language
- subject
- content
- status
- created_at
- updated_at

## 34.4. notification_rules

Champs :

- id
- organization_id
- name
- event_name
- conditions
- recipients
- channels
- template_id
- delay
- priority
- is_active
- created_at
- updated_at

## 34.5. notification_logs

Champs :

- id
- organization_id
- notification_id
- user_id
- channel
- provider
- recipient
- external_id
- status
- error_message
- sent_at
- delivered_at
- created_at
- updated_at

## 34.6. push_subscriptions

Champs :

- id
- organization_id
- user_id
- endpoint
- public_key
- auth_token
- device_name
- device_type
- browser
- is_active
- last_used_at
- created_at
- updated_at

## 34.7. notification_subscriptions

Champs :

- id
- organization_id
- user_id
- entity_type
- entity_id
- events
- channels
- is_active
- created_at
- updated_at

## 34.8. communication_providers

Champs :

- id
- organization_id
- provider_type
- provider_name
- configuration
- is_active
- created_at
- updated_at

Les configurations contenant des secrets devront être chiffrées.

## 34.9. notification_delivery_attempts

Champs :

- id
- organization_id
- notification_log_id
- attempt_number
- status
- error_code
- error_message
- attempted_at
- created_at

## 34.10. Contraintes techniques

Les tables devront disposer :

- De clés primaires.
- De clés étrangères lorsque pertinentes.
- D'index sur les colonnes de recherche.
- D'index composites tenant/utilisateur/statut.
- De contraintes d'unicité.
- De politiques de suppression cohérentes.

Les données de livraison devront être conservées indépendamment du cycle de vie de la notification interne lorsque les obligations d'audit l'exigent.

# 35. ARCHITECTURE DES SERVICES LARAVEL

L'architecture backend devra être organisée autour de services spécialisés.

Services proposés :

- NotificationManagerService.
- NotificationTriggerService.
- NotificationDispatcherService.
- NotificationPreferenceService.
- NotificationTemplateService.
- NotificationRuleService.
- NotificationQueueService.
- NotificationHistoryService.
- PushNotificationService.
- EmailNotificationService.
- SmsNotificationService.
- NotificationSubscriptionService.
- NotificationCleanupService.

## 35.1. Events

Les événements métier déclencheront les traitements appropriés.

## 35.2. Listeners

Les listeners identifieront les notifications à générer.

## 35.3. Jobs

Les Jobs traiteront les envois asynchrones.

## 35.4. Notifications Laravel

Le système pourra exploiter le mécanisme Laravel Notifications tout en conservant une couche métier propre à ServiceFlow.

# 36. PERFORMANCE ET OPTIMISATION

Le système devra pouvoir gérer un volume important de notifications.

Mesures :

- Traitement asynchrone.
- Indexation SQL.
- Pagination.
- Cache des compteurs.
- Diffusion WebSocket.
- Regroupement des notifications similaires.
- Limitation des requêtes.
- Nettoyage automatique.
- Surveillance des files d'attente.

Le compteur non lu devra être optimisé sans compromettre sa cohérence.

# 37. GESTION DES DOUBLONS

Le système devra identifier les notifications équivalentes.

Exemples :

- Plusieurs modifications successives d'une même tâche.
- Plusieurs rappels pour une même échéance.
- Répétition d'un événement métier.
- Réexécution d'un Job.

Des mécanismes de déduplication et d'idempotence seront obligatoires.

# 38. REGROUPEMENT DES NOTIFICATIONS

Pour éviter de surcharger les utilisateurs, certaines notifications pourront être regroupées.

Exemple :

Au lieu d'envoyer dix notifications distinctes concernant dix modifications mineures d'un même projet, le système pourra produire une notification groupée.

Le regroupement devra respecter :

- La catégorie.
- L'entité concernée.
- Le destinataire.
- La période.
- Le niveau de priorité.

Les notifications urgentes ne devront pas être retardées par un mécanisme de regroupement.

# 39. RÉSUMÉS AUTOMATIQUES

ServiceFlow pourra proposer des résumés périodiques.

Exemples :

- Résumé quotidien.
- Résumé hebdomadaire.
- Tâches en attente.
- Projets en retard.
- Factures à échéance.
- Activités importantes.

Les utilisateurs pourront activer ou désactiver ces résumés lorsque la réglementation et les règles de communication le permettent.

# 40. PARAMÈTRES ADMINISTRATIFS

L'administration de ServiceFlow devra disposer d'un espace de gestion des communications.

Fonctionnalités :

- Gestion des fournisseurs.
- Gestion des modèles.
- Gestion des règles.
- Consultation des journaux.
- Suivi des envois.
- Statistiques.
- Gestion des limites.
- Configuration des notifications globales.
- Gestion des erreurs.

Les administrateurs d'entreprise ne devront pas accéder aux paramètres réservés à l'administration de la plateforme.

# 41. STATISTIQUES ET ANALYTICS

Le système devra proposer des indicateurs :

- Nombre de notifications créées.
- Nombre de notifications envoyées.
- Nombre de notifications lues.
- Nombre de notifications non lues.
- Nombre d'e-mails envoyés.
- Nombre de SMS envoyés.
- Nombre de notifications push.
- Taux d'échec.
- Taux de délivrabilité lorsque disponible.
- Temps moyen de traitement.
- Coût des communications lorsque disponible.

Les statistiques devront pouvoir être filtrées par :

- Entreprise.
- Utilisateur.
- Canal.
- Catégorie.
- Période.
- Fournisseur.

# 42. ACCESSIBILITÉ ET EXPÉRIENCE UTILISATEUR

Le système devra respecter les bonnes pratiques UX.

Exigences :

- Contrastes suffisants.
- Icônes compréhensibles.
- Textes lisibles.
- Navigation clavier.
- Compatibilité avec les lecteurs d'écran.
- Indication visuelle des notifications non lues.
- Gestion des préférences.
- Messages d'erreur compréhensibles.

Les notifications ne devront pas perturber inutilement le travail de l'utilisateur.

# 43. TESTS ET VALIDATION

Les tests suivants seront obligatoires.

## 43.1. Tests fonctionnels

- Création d'une notification.
- Réception d'une notification.
- Marquage comme lu.
- Archivage.
- Suppression.
- Gestion des préférences.
- Gestion des abonnements.

## 43.2. Tests de communication

- Envoi d'e-mail.
- Envoi de SMS.
- Envoi push.
- Diffusion WebSocket.
- Gestion des erreurs fournisseurs.

## 43.3. Tests de sécurité

- Isolation multi-tenant.
- Vérification des permissions.
- Protection des API.
- Protection des webhooks.
- Protection des identifiants fournisseurs.

## 43.4. Tests de performance

- Création massive.
- Envoi simultané.
- Traitement des files.
- Actualisation du compteur.
- Gestion des notifications groupées.

## 43.5. Tests PWA

- Autorisation push.
- Révocation des permissions.
- Appareils multiples.
- Service Worker.
- Fonctionnement avec connexion instable.

# 44. CRITÈRES D'ACCEPTATION

Le système sera considéré comme fonctionnel lorsque :

1. Les événements métier déclenchent les notifications appropriées.
2. Les notifications internes sont accessibles.
3. Les notifications temps réel fonctionnent.
4. Les notifications push fonctionnent sur les navigateurs compatibles.
5. Les e-mails peuvent être envoyés.
6. Les SMS peuvent être envoyés.
7. Les préférences utilisateur sont respectées.
8. Les notifications peuvent être archivées.
9. Les notifications peuvent être supprimées.
10. Le compteur non lu est fonctionnel.
11. Les historiques sont conservés.
12. Les erreurs sont correctement enregistrées.
13. Les doublons sont contrôlés.
14. Les permissions sont respectées.
15. L'isolation multi-tenant est garantie.
16. Les files d'attente fonctionnent.
17. Les fournisseurs peuvent être remplacés.
18. L'interface PWA est responsive.
19. Les notifications automatiques sont opérationnelles.
20. Les tests de sécurité et de performance sont validés.

# 45. ÉVOLUTIONS FUTURES

L'architecture devra permettre d'intégrer ultérieurement :

- Notifications WhatsApp Business via fournisseur officiel.
- Notifications Telegram via intégration autorisée.
- Notifications Microsoft Teams.
- Notifications Slack.
- Centre de communication client.
- Campagnes e-mail.
- Campagnes SMS.
- Notifications intelligentes.
- Résumés assistés par intelligence artificielle.
- Règles de communication avancées.
- Segmentation des destinataires.
- Automatisations multicanales.

Ces fonctionnalités ne seront pas obligatoirement incluses dans la première version.

# 46. DÉCISIONS ARCHITECTURALES FINALES

Les décisions suivantes sont retenues pour ServiceFlow :

| Élément                | Décision                                         |
| ---------------------- | ------------------------------------------------ |
| Backend                | Laravel                                          |
| Frontend               | PWA                                              |
| Communication          | API REST                                         |
| Notifications internes | Laravel Notifications + stockage métier          |
| Temps réel             | Laravel Broadcasting                             |
| WebSockets             | Laravel Reverb                                   |
| Frontend temps réel    | Laravel Echo                                     |
| Push                   | Web Push API                                     |
| E-mail                 | Laravel Mail                                     |
| SMS                    | Fournisseurs externes                            |
| Traitement asynchrone  | Laravel Queues                                   |
| Cache et files         | Redis                                            |
| Planification          | Laravel Scheduler                                |
| Templates              | Moteur centralisé                                |
| Préférences            | Configurables par utilisateur                    |
| Historique             | Base de données                                  |
| Isolation              | Multi-tenant                                     |
| Sécurité               | Authentification, permissions et contrôle tenant |

# 47. CONCLUSION

Le système de notifications et de communication de ServiceFlow constituera un composant transversal de toute la plateforme.

Il devra fonctionner indépendamment des modules métier tout en étant capable de communiquer avec chacun d'eux.

Son architecture devra être suffisamment flexible pour supporter plusieurs fournisseurs, plusieurs canaux de communication, plusieurs langues et un nombre croissant d'entreprises.

La fiabilité des envois, la sécurité, l'isolation multi-tenant, la personnalisation et les performances constitueront les principales exigences de développement.

**Le document 29 définit ainsi la référence fonctionnelle et technique du système de notifications et de communication de ServiceFlow.**

---

_(Fin du contenu source — ancien marqueur : FIN DU CONTENU SOURCE)_

Nous disposons maintenant de **29 grands documents de référence pour ServiceFlow**.

Le prochain document recommandé sera :
