# 19 — NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS

Ce document définira le système centralisé de communication de ServiceFlow :

1. Centre de notifications.
2. Notifications internes.
3. Notifications email.
4. Notifications SMS.
5. Notifications WhatsApp.
6. Notifications push PWA.
7. Notifications en temps réel.
8. Modèles de messages.
9. Préférences de notification.
10. Gestion des notifications par entreprise.
11. Rappels automatiques.
12. Notifications de réservation.
13. Notifications de paiement.
14. Notifications de facturation.
15. Notifications aux employés.
16. Notifications aux clients.
17. Files d'attente et traitements asynchrones.
18. Historique des communications.
19. Gestion des erreurs d'envoi.
20. API Laravel nécessaires.

**Ce document permettra de centraliser toutes les communications de ServiceFlow dans un système unique, réutilisable par tous les modules de l'application.**

Nous allons maintenant rédiger le **document 19 de référence de ServiceFlow**.

Ce document est particulièrement important : ServiceFlow possédera plusieurs modules (réservations, clients, employés, paiements, facturation, etc.). Chacun devra pouvoir communiquer avec les utilisateurs sans développer son propre système de notification.

Nous allons donc concevoir un **système centralisé, évolutif, multi-entreprises et entièrement intégré à Laravel et à la PWA**.

Voici le document complet.

# 19 — NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS

## SERVICEFLOW

### Spécifications fonctionnelles et techniques du système de notifications et de communication

**Identifiant :** SF-DOC-019  
**Nom du document :** NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS  
**Version :** 1.0  
**Statut :** Document de référence  
**Catégorie :** Architecture fonctionnelle et technique  
**Application :** ServiceFlow  
**Architecture :** SaaS Multi-Tenant  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)

---

# 1. PRÉSENTATION GÉNÉRALE

## 1.1 Objectif du document

Ce document définit intégralement le fonctionnement du système de notifications et de communication de ServiceFlow.

Le système devra permettre à toutes les fonctionnalités de ServiceFlow de communiquer avec les utilisateurs à travers différents canaux.

Les communications pourront être destinées :

- Aux administrateurs d'entreprise.
- Aux responsables d'entreprise.
- Aux employés.
- Aux clients.
- Aux Super Administrateurs de ServiceFlow.

Le système devra centraliser les notifications, les messages automatiques, les rappels et les communications transactionnelles.

## 1.2 Objectifs principaux

Le système devra :

1. Centraliser toutes les notifications.
2. Permettre plusieurs canaux de communication.
3. Automatiser les rappels.
4. Informer les utilisateurs des événements importants.
5. Permettre aux entreprises de personnaliser leurs communications.
6. Gérer les préférences individuelles.
7. Conserver un historique des communications.
8. Gérer les échecs d'envoi.
9. Fonctionner de manière asynchrone.
10. Garantir l'isolation des données entre entreprises.
11. Permettre l'ajout de nouveaux canaux de communication.
12. Fournir une API réutilisable par tous les modules.

## 1.3 Principe architectural fondamental

Tous les modules de ServiceFlow devront utiliser un système de communication centralisé.

Exemple :

Lorsqu'un client effectue une réservation :

1. Le module Réservations enregistre la réservation.
2. Un événement de réservation est déclenché.
3. Le système central de notifications récupère cet événement.
4. Les règles de communication sont vérifiées.
5. Les destinataires sont identifiés.
6. Les préférences de notification sont consultées.
7. Les messages nécessaires sont générés.
8. Les notifications sont envoyées par les canaux autorisés.
9. Les résultats sont enregistrés dans l'historique.

Les modules métier ne devront pas gérer directement les fournisseurs d'emails, SMS ou WhatsApp.

---

# 2. ARCHITECTURE GÉNÉRALE

## 2.1 Architecture du système

Le système sera organisé autour des composants suivants :

1. Notification Manager.
2. Notification Center.
3. Notification Dispatcher.
4. Notification Template Engine.
5. Communication Preferences Manager.
6. Channel Providers.
7. Reminder Scheduler.
8. Queue Management System.
9. Communication History.
10. Delivery Status Manager.

## 2.2 Notification Manager

Le Notification Manager sera le composant central.

Ses responsabilités :

- Recevoir les événements métier.
- Identifier les notifications nécessaires.
- Déterminer les destinataires.
- Vérifier les préférences.
- Charger les modèles.
- Déterminer les canaux autorisés.
- Transmettre les notifications aux files d'attente.
- Enregistrer les résultats.

## 2.3 Notification Dispatcher

Le Dispatcher distribuera les notifications vers les différents canaux.

Canaux pris en charge :

- Notifications internes.
- Email.
- SMS.
- WhatsApp.
- Push PWA.

Chaque canal devra disposer de son propre adaptateur technique.

## 2.4 Architecture événementielle

ServiceFlow utilisera une architecture basée sur les événements Laravel.

Exemples :

- AppointmentCreated.
- AppointmentConfirmed.
- AppointmentCancelled.
- AppointmentRescheduled.
- PaymentReceived.
- PaymentFailed.
- InvoiceCreated.
- InvoiceOverdue.
- EmployeeAssigned.
- CustomerRegistered.
- SubscriptionExpiring.

Les événements pourront déclencher plusieurs notifications.

Un même événement pourra informer simultanément un client et un employé, avec des messages différents.

---

# 3. CENTRE DE NOTIFICATIONS

## 3.1 Présentation

Chaque utilisateur connecté disposera d'un centre de notifications accessible depuis l'interface PWA.

Il sera accessible depuis une icône de notification située dans la barre supérieure de l'application.

## 3.2 Éléments de l'interface

Le centre de notifications devra afficher :

- Icône de notification.
- Badge indiquant les notifications non lues.
- Liste des notifications.
- Date et heure.
- Catégorie.
- Titre.
- Description.
- Icône associée.
- Niveau de priorité.
- Statut de lecture.
- Lien vers l'élément concerné.

## 3.3 Catégories

Les notifications seront classées par catégories :

- Réservations.
- Paiements.
- Facturation.
- Clients.
- Employés.
- Activité de l'entreprise.
- Abonnements.
- Sécurité.
- Système.

## 3.4 Filtres

L'utilisateur pourra filtrer les notifications :

- Toutes.
- Non lues.
- Lues.
- Réservations.
- Paiements.
- Facturation.
- Employés.
- Système.

## 3.5 Actions disponibles

L'utilisateur pourra :

- Ouvrir une notification.
- Marquer une notification comme lue.
- Marquer toutes les notifications comme lues.
- Supprimer une notification de sa liste.
- Consulter les notifications précédentes.

La suppression d'une notification de la liste personnelle ne devra pas nécessairement supprimer l'historique technique de communication.

## 3.6 Badge de notification

Le badge devra afficher le nombre de notifications non lues.

Exemple :

- 0 : aucun badge.
- 1 : une notification.
- 5 : cinq notifications.
- 99+ : plus de 99 notifications.

---

# 4. NOTIFICATIONS INTERNES

## 4.1 Définition

Les notifications internes sont les notifications directement enregistrées dans ServiceFlow.

Elles sont indépendantes des emails, SMS et WhatsApp.

Elles constituent le canal de communication interne principal.

## 4.2 Exemples

Lorsqu'une réservation est créée :

- L'administrateur reçoit une notification.
- L'employé concerné reçoit une notification.
- Le responsable peut recevoir une notification selon ses permissions.

Lorsqu'un paiement est reçu :

- L'administrateur est informé.
- Le responsable financier peut être informé.

Lorsqu'une facture est créée :

- L'utilisateur autorisé reçoit une notification.

## 4.3 Gestion

Chaque notification interne devra comporter :

- Identifiant.
- Entreprise concernée.
- Utilisateur destinataire.
- Catégorie.
- Titre.
- Contenu.
- Type d'événement.
- Identifiant de la ressource concernée.
- Date de création.
- Date de lecture.
- Statut.

## 4.4 Isolation

Un utilisateur ne pourra consulter que les notifications auxquelles il a accès.

Les notifications d'une entreprise ne devront jamais être accessibles depuis une autre entreprise.

---

# 5. NOTIFICATIONS EMAIL

## 5.1 Objectif

ServiceFlow devra permettre l'envoi automatique d'emails transactionnels et informatifs.

## 5.2 Types d'emails

Les emails pourront concerner :

- Confirmation d'inscription.
- Vérification d'adresse email.
- Réinitialisation du mot de passe.
- Création d'entreprise.
- Invitation d'un employé.
- Confirmation de réservation.
- Modification d'une réservation.
- Annulation d'une réservation.
- Rappel de réservation.
- Confirmation de paiement.
- Échec de paiement.
- Création de facture.
- Envoi de devis.
- Rappel de facture impayée.
- Expiration d'abonnement.
- Renouvellement d'abonnement.

## 5.3 Personnalisation

Chaque entreprise pourra personnaliser les éléments autorisés de ses emails :

- Nom commercial.
- Logo.
- Couleurs.
- Coordonnées.
- Signature.
- Informations de contact.

Les emails transactionnels liés directement à ServiceFlow pourront conserver une identité visuelle distincte.

## 5.4 Fournisseurs

L'architecture devra permettre l'intégration de plusieurs fournisseurs d'emails.

Exemples :

- SMTP.
- Amazon SES.
- Resend.
- Mailgun.
- SendGrid.

Le fournisseur devra être configurable sans modifier les modules métier.

## 5.5 Gestion des erreurs

Le système devra identifier :

- Adresse invalide.
- Rejet du fournisseur.
- Échec temporaire.
- Limite d'envoi atteinte.
- Erreur de configuration.
- Message rejeté.

Les erreurs temporaires pourront déclencher une nouvelle tentative.

Les erreurs permanentes ne devront pas être répétées inutilement.

---

# 6. NOTIFICATIONS SMS

## 6.1 Objectif

ServiceFlow devra permettre l'envoi de SMS pour les communications importantes.

## 6.2 Cas d'utilisation

Les SMS pourront être utilisés pour :

- Confirmation de réservation.
- Rappel de réservation.
- Annulation de réservation.
- Modification de réservation.
- Confirmation de paiement.
- Alertes importantes.
- Codes de vérification lorsque nécessaire.

## 6.3 Fournisseurs

L'architecture devra permettre l'intégration de fournisseurs comme :

- Twilio.
- Vonage.
- Africa's Talking.
- Autres fournisseurs compatibles.

Les fournisseurs devront pouvoir être configurés selon les besoins géographiques.

## 6.4 Contraintes

Le système devra :

- Vérifier la validité du numéro.
- Gérer les indicatifs internationaux.
- Respecter les préférences des destinataires.
- Contrôler les coûts d'envoi.
- Enregistrer les résultats.
- Gérer les limites des fournisseurs.

Les SMS devront être utilisés de manière raisonnable afin d'éviter les communications inutiles.

---

# 7. NOTIFICATIONS WHATSAPP

## 7.1 Objectif

ServiceFlow devra permettre l'envoi de communications via WhatsApp Business.

## 7.2 Cas d'utilisation

Les messages pourront concerner :

- Confirmation de réservation.
- Rappel de réservation.
- Modification de réservation.
- Annulation.
- Confirmation de paiement.
- Envoi d'informations importantes.
- Communication avec les clients.

## 7.3 Intégration

L'architecture devra permettre l'utilisation de WhatsApp Business Platform.

L'intégration devra notamment prendre en charge :

- Configuration du compte professionnel.
- Numéro WhatsApp Business.
- Identifiants API.
- Modèles de messages approuvés.
- Envoi des messages.
- Réception des statuts.
- Webhooks.
- Gestion des erreurs.

## 7.4 Modèles WhatsApp

Les messages utilisant des modèles approuvés devront respecter les exigences du fournisseur.

Les variables devront être remplacées automatiquement.

Exemple de structure :

Bonjour {{customer_name}},

Votre réservation auprès de {{company_name}} est confirmée.

Date : {{appointment_date}}

Heure : {{appointment_time}}

Nous vous remercions pour votre confiance.

## 7.5 Contraintes

Le système devra respecter :

- Les règles WhatsApp Business.
- Les fenêtres de communication applicables.
- Les modèles approuvés.
- Les consentements nécessaires.
- Les limites d'envoi.

---

# 8. NOTIFICATIONS PUSH PWA

## 8.1 Objectif

ServiceFlow devra prendre en charge les notifications push des navigateurs compatibles.

Elles permettront d'informer les utilisateurs même lorsqu'ils ne consultent pas activement l'application.

## 8.2 Technologies

L'implémentation reposera sur :

- Service Workers.
- Push API.
- Notifications API.
- Web Push Protocol.
- VAPID.

## 8.3 Abonnement

L'utilisateur devra pouvoir autoriser les notifications push depuis son navigateur.

Le système devra :

1. Vérifier la compatibilité du navigateur.
2. Demander l'autorisation.
3. Enregistrer la souscription.
4. Associer la souscription à l'utilisateur.
5. Envoyer les notifications autorisées.
6. Gérer la désactivation.

## 8.4 Événements concernés

Les notifications push pourront concerner :

- Nouvelle réservation.
- Réservation confirmée.
- Réservation annulée.
- Nouveau paiement.
- Nouvelle facture.
- Nouveau message important.
- Affectation d'une réservation à un employé.

## 8.5 Gestion des appareils

Un utilisateur pourra disposer de plusieurs appareils.

ServiceFlow devra donc permettre plusieurs souscriptions push par utilisateur.

Les souscriptions invalides devront être désactivées automatiquement.

## 8.6 Contraintes

Le système devra respecter les limitations des navigateurs et des systèmes d'exploitation.

Les notifications push ne devront jamais être considérées comme un canal garantissant la réception.

---

# 9. NOTIFICATIONS EN TEMPS RÉEL

## 9.1 Objectif

ServiceFlow devra permettre l'actualisation immédiate des notifications dans l'interface.

## 9.2 Technologie

L'architecture Laravel devra permettre l'utilisation de :

- Laravel Broadcasting.
- Laravel Reverb.
- WebSockets.
- Laravel Echo.

## 9.3 Fonctionnement

Lorsqu'une notification interne est créée :

1. Elle est enregistrée dans la base de données.
2. Un événement de diffusion est déclenché.
3. Le serveur transmet l'événement.
4. L'application PWA reçoit l'information.
5. Le badge est actualisé.
6. La nouvelle notification apparaît dans le centre.

## 9.4 Événements en temps réel

Exemples :

- Nouvelle notification.
- Notification lue.
- Mise à jour du compteur.
- Nouvelle réservation.
- Paiement reçu.
- Affectation d'un employé.

## 9.5 Sécurité

Les canaux privés devront être protégés par authentification.

Un utilisateur ne pourra écouter que les canaux auxquels il est autorisé à accéder.

Les canaux devront notamment tenir compte :

- De l'identifiant utilisateur.
- De l'identifiant entreprise.
- Des permissions.
- Du contexte multi-tenant.

---

# 10. MODÈLES DE MESSAGES

## 10.1 Objectif

ServiceFlow devra disposer d'un système centralisé de modèles de messages.

Les modèles permettront de générer automatiquement les contenus des communications.

## 10.2 Types de modèles

Chaque modèle devra être associé à :

- Un événement.
- Un canal.
- Une langue.
- Un destinataire éventuel.
- Un contenu.
- Un statut d'activation.

## 10.3 Variables dynamiques

Les modèles devront accepter des variables.

Exemples :

{{customer_name}}

{{company_name}}

{{employee_name}}

{{appointment_date}}

{{appointment_time}}

{{appointment_reference}}

{{invoice_number}}

{{invoice_amount}}

{{payment_amount}}

{{payment_method}}

{{company_phone}}

{{company_address}}

## 10.4 Exemple de modèle de réservation

Titre :

Confirmation de réservation.

Contenu :

Bonjour {{customer_name}},

Votre réservation auprès de {{company_name}} a été confirmée.

Date : {{appointment_date}}

Heure : {{appointment_time}}

Employé : {{employee_name}}

Référence : {{appointment_reference}}

Merci pour votre confiance.

## 10.5 Gestion multilingue

Les modèles devront pouvoir exister dans plusieurs langues.

Langues initialement envisagées :

- Français.
- Anglais.

D'autres langues pourront être ajoutées ultérieurement.

La langue préférée du destinataire sera utilisée lorsque le modèle correspondant sera disponible.

À défaut, la langue par défaut de l'entreprise sera utilisée.

## 10.6 Gestion des versions

Chaque modèle devra disposer d'un système de versionnement.

Une modification ne devra pas altérer rétroactivement les messages déjà envoyés.

## 10.7 Prévisualisation

L'administrateur pourra prévisualiser un message avant son activation.

Le système devra détecter les variables inconnues et les erreurs de formatage.

---

# 11. PRÉFÉRENCES DE NOTIFICATION

## 11.1 Objectif

Chaque utilisateur devra pouvoir gérer ses préférences de communication.

## 11.2 Préférences individuelles

L'utilisateur pourra configurer les notifications autorisées selon :

- La catégorie.
- Le canal.
- Le type d'événement.

Exemple :

| Type        | Interne | Email | SMS | Push |
| ----------- | ------- | ----- | --- | ---- |
| Réservation | Oui     | Oui   | Oui | Oui  |
| Paiement    | Oui     | Oui   | Non | Oui  |
| Facturation | Oui     | Oui   | Non | Oui  |
| Actualités  | Oui     | Non   | Non | Non  |

Les valeurs du tableau sont illustratives et non des paramètres imposés.

## 11.3 Préférences de fréquence

Le système pourra proposer :

- Notifications immédiates.
- Résumé quotidien.
- Résumé hebdomadaire.
- Désactivation des notifications non essentielles.

Les communications transactionnelles et les alertes de sécurité devront suivre des règles spécifiques.

## 11.4 Heures silencieuses

L'utilisateur pourra définir des plages horaires pendant lesquelles les notifications non urgentes seront différées.

Les notifications urgentes et les communications légalement ou contractuellement nécessaires suivront leurs règles propres.

## 11.5 Gestion du consentement

Les communications commerciales devront être séparées des communications transactionnelles.

Le système devra conserver les informations nécessaires concernant :

- Le consentement.
- Sa date.
- Son origine.
- Son périmètre.
- Son éventuel retrait.

Le retrait d'un consentement marketing ne devra pas automatiquement désactiver les communications transactionnelles nécessaires.

---

# 12. GESTION DES NOTIFICATIONS PAR ENTREPRISE

## 12.1 Objectif

Chaque entreprise devra disposer de ses propres paramètres de communication.

## 12.2 Paramètres disponibles

L'administrateur pourra configurer :

- Notifications activées.
- Canaux disponibles.
- Fournisseurs autorisés.
- Adresse email d'expédition.
- Nom d'expéditeur.
- Numéro SMS.
- Compte WhatsApp Business.
- Logo.
- Signature.
- Langue par défaut.
- Modèles de messages.

## 12.3 Isolation multi-tenant

Chaque configuration devra être associée à une entreprise.

Une entreprise ne pourra jamais utiliser les identifiants techniques d'une autre entreprise sans autorisation explicite.

Les informations sensibles devront être chiffrées.

## 12.4 Configuration globale et locale

Le système devra distinguer :

**Configuration globale ServiceFlow :**

- Fournisseurs disponibles.
- Limites générales.
- Configuration technique.
- Politiques de sécurité.
- Canaux supportés.

**Configuration de l'entreprise :**

- Préférences de communication.
- Identité visuelle.
- Modèles personnalisés.
- Fournisseurs autorisés.
- Limites contractuelles.

---

# 13. RAPPELS AUTOMATIQUES

## 13.1 Objectif

ServiceFlow devra proposer un moteur de rappels automatiques.

Il permettra de prévenir les utilisateurs avant les événements importants.

## 13.2 Rappels de réservation

Exemples de délais configurables :

- 24 heures avant.
- 12 heures avant.
- 3 heures avant.
- 1 heure avant.

Ces délais seront configurables par entreprise.

## 13.3 Rappels de paiement

Le système pourra déclencher :

- Confirmation après paiement.
- Rappel avant échéance.
- Rappel après échéance.
- Alerte de paiement échoué.

## 13.4 Rappels de facturation

Les rappels pourront être déclenchés :

- Avant la date d'échéance.
- Le jour de l'échéance.
- Après expiration.
- Selon une fréquence configurée.

## 13.5 Moteur de planification

Les rappels seront programmés à l'aide du système de tâches planifiées de Laravel.

Les tâches devront être exécutées de manière fiable et éviter les doublons.

## 13.6 Annulation automatique des rappels

Si une réservation est annulée, les rappels associés devront être annulés.

Si une réservation est déplacée, les rappels devront être recalculés.

Si une facture est payée, les rappels de paiement correspondants devront être arrêtés.

---

# 14. NOTIFICATIONS DE RÉSERVATION

Le module Réservations devra pouvoir déclencher les communications suivantes :

| Événement             | Destinataire   | Communication        |
| --------------------- | -------------- | -------------------- |
| Nouvelle réservation  | Administrateur | Notification interne |
| Nouvelle réservation  | Employé        | Notification interne |
| Réservation créée     | Client         | Confirmation         |
| Réservation confirmée | Client         | Confirmation         |
| Réservation modifiée  | Client         | Mise à jour          |
| Réservation annulée   | Client         | Annulation           |
| Réservation annulée   | Employé        | Notification interne |
| Rappel de réservation | Client         | Rappel automatique   |
| Nouvelle affectation  | Employé        | Notification interne |

Les canaux seront déterminés selon les paramètres de communication et les préférences applicables.

---

# 15. NOTIFICATIONS DE PAIEMENT

Le module Paiements devra communiquer les événements suivants :

- Paiement reçu.
- Paiement confirmé.
- Paiement échoué.
- Paiement en attente.
- Paiement remboursé.
- Remboursement échoué.

Les destinataires pourront être :

- Le client.
- L'administrateur.
- Le responsable financier.

Les notifications devront inclure les informations pertinentes :

- Référence du paiement.
- Montant.
- Devise.
- Date.
- Statut.
- Référence de la transaction.

Aucune donnée bancaire confidentielle ne devra être exposée dans les messages.

---

# 16. NOTIFICATIONS DE FACTURATION

Le système devra prendre en charge :

- Création de facture.
- Envoi de facture.
- Création de devis.
- Acceptation de devis.
- Refus de devis.
- Échéance de facture.
- Facture impayée.
- Paiement de facture.
- Annulation de facture.

Les communications pourront inclure un lien sécurisé permettant au destinataire de consulter le document correspondant.

L'accès aux documents devra respecter les règles d'autorisation de ServiceFlow.

---

# 17. NOTIFICATIONS AUX EMPLOYÉS

Les employés devront recevoir les notifications correspondant à leurs responsabilités.

Exemples :

- Nouvelle réservation affectée.
- Modification de réservation.
- Annulation de réservation.
- Changement d'horaire.
- Nouvelle tâche.
- Message de l'administrateur.
- Modification du planning.

Les employés ne devront pas recevoir les informations auxquelles leurs permissions ne leur donnent pas accès.

---

# 18. NOTIFICATIONS AUX CLIENTS

Les clients pourront recevoir des notifications relatives à leurs interactions avec une entreprise.

Exemples :

- Confirmation d'inscription.
- Confirmation de réservation.
- Modification de réservation.
- Annulation.
- Rappel.
- Confirmation de paiement.
- Facture disponible.
- Devis disponible.

Les communications devront être professionnelles, compréhensibles et personnalisées.

Les clients ne devront jamais accéder aux informations internes de l'entreprise.

---

# 19. FILES D'ATTENTE ET TRAITEMENTS ASYNCHRONES

## 19.1 Objectif

Les communications externes ne devront pas ralentir les opérations principales de ServiceFlow.

Le système devra utiliser les files d'attente Laravel.

## 19.2 Technologies

L'architecture devra permettre :

- Laravel Queues.
- Redis.
- Laravel Horizon.
- Jobs asynchrones.
- Workers.
- Retry Mechanism.

## 19.3 Organisation des files

Files recommandées :

| File                    | Responsabilité         |
| ----------------------- | ---------------------- |
| notifications-internal  | Notifications internes |
| notifications-email     | Emails                 |
| notifications-sms       | SMS                    |
| notifications-whatsapp  | WhatsApp               |
| notifications-push      | Push PWA               |
| notifications-reminders | Rappels                |
| notifications-realtime  | Événements temps réel  |

L'organisation exacte pourra être adaptée aux capacités de l'infrastructure.

## 19.4 Priorités

Trois niveaux seront définis :

**Priorité haute :**

- Alertes de sécurité.
- Confirmations de paiement.
- Événements critiques.

**Priorité normale :**

- Confirmations de réservation.
- Messages de facturation.
- Notifications aux employés.

**Priorité basse :**

- Résumés.
- Informations générales.
- Communications non urgentes.

## 19.5 Nouvelle tentative

Le système devra permettre plusieurs tentatives en cas d'échec temporaire.

Une stratégie de backoff exponentiel devra être utilisée.

Exemple de principe :

- Première tentative.
- Attente progressive.
- Nouvelle tentative.
- Dernière tentative autorisée.

Le nombre maximal de tentatives devra être configurable.

## 19.6 Idempotence

Une même notification ne devra pas être envoyée plusieurs fois à cause d'une répétition accidentelle d'un événement ou d'un traitement.

Chaque opération devra disposer d'une clé d'idempotence appropriée.

## 19.7 Dead Letter Queue

Les communications définitivement échouées devront être conservées dans un espace spécifique.

Un administrateur technique pourra :

- Consulter l'erreur.
- Identifier le fournisseur.
- Examiner le nombre de tentatives.
- Relancer un envoi autorisé.
- Marquer un problème comme résolu.

---

# 20. HISTORIQUE DES COMMUNICATIONS

## 20.1 Objectif

ServiceFlow devra conserver un historique des communications.

## 20.2 Informations enregistrées

Chaque communication devra contenir :

- Identifiant.
- Entreprise.
- Destinataire.
- Canal.
- Catégorie.
- Événement déclencheur.
- Objet du message.
- Contenu ou référence du contenu.
- Fournisseur.
- Identifiant externe.
- Date de création.
- Date d'envoi.
- Date de livraison si disponible.
- Statut.
- Nombre de tentatives.
- Informations d'erreur.

## 20.3 Statuts

Les statuts possibles :

- Pending.
- Queued.
- Processing.
- Sent.
- Delivered.
- Read.
- Failed.
- Cancelled.
- Rejected.

Tous les fournisseurs ne prendront pas en charge l'ensemble de ces statuts.

## 20.4 Consultation

Les administrateurs autorisés pourront consulter l'historique de leur entreprise.

Les Super Administrateurs pourront consulter les informations techniques nécessaires à l'exploitation de la plateforme, dans le respect des règles d'accès aux données.

## 20.5 Conservation

Les durées de conservation devront être configurables selon :

- La catégorie de communication.
- Les obligations légales.
- Les besoins opérationnels.
- Les politiques de confidentialité.

Les contenus sensibles ne devront pas être conservés inutilement.

---

# 21. GESTION DES ERREURS D'ENVOI

## 21.1 Types d'erreurs

Le système devra reconnaître :

- Erreur réseau.
- Erreur serveur fournisseur.
- Identifiants invalides.
- Destinataire invalide.
- Quota dépassé.
- Limite de débit atteinte.
- Message rejeté.
- Modèle non approuvé.
- Souscription push expirée.

## 21.2 Classification

Les erreurs seront classées en deux catégories :

**Erreurs temporaires :**

Elles pourront être résolues automatiquement.

**Erreurs permanentes :**

Elles nécessiteront une intervention ou une correction.

## 21.3 Journalisation

Toutes les erreurs importantes devront être enregistrées.

Les informations sensibles devront être masquées.

## 21.4 Alertes techniques

Le système pourra avertir les administrateurs techniques lorsque :

- Un fournisseur devient indisponible.
- Un taux d'échec anormal est détecté.
- Une file d'attente accumule trop de messages.
- Les quotas sont presque atteints.
- Les workers ne fonctionnent plus correctement.

---

# 22. API LARAVEL

## 22.1 Principes

Toutes les opérations de communication devront être accessibles à travers des services internes et des API sécurisées lorsque nécessaire.

Les routes API devront respecter les conventions générales définies dans le document API_SPECIFICATIONS.

Les noms ci-dessous représentent les endpoints fonctionnels recommandés. Leur versionnement et leur préfixe devront être harmonisés avec l'architecture API globale.

## 22.2 API du centre de notifications

| Méthode | Endpoint                           | Fonction                         |
| ------- | ---------------------------------- | -------------------------------- |
| GET     | /api/v1/notifications              | Liste des notifications          |
| GET     | /api/v1/notifications/unread-count | Nombre de notifications non lues |
| GET     | /api/v1/notifications/{id}         | Détails                          |
| PATCH   | /api/v1/notifications/{id}/read    | Marquer comme lue                |
| PATCH   | /api/v1/notifications/read-all     | Tout marquer comme lu            |
| DELETE  | /api/v1/notifications/{id}         | Supprimer de la liste            |

## 22.3 API des préférences

| Méthode | Endpoint                                  | Fonction                  |
| ------- | ----------------------------------------- | ------------------------- |
| GET     | /api/v1/notification-preferences          | Consulter les préférences |
| PUT     | /api/v1/notification-preferences          | Modifier les préférences  |
| GET     | /api/v1/notification-preferences/channels | Canaux disponibles        |

## 22.4 API des souscriptions Push

| Méthode | Endpoint                        | Fonction                     |
| ------- | ------------------------------- | ---------------------------- |
| POST    | /api/v1/push-subscriptions      | Enregistrer une souscription |
| GET     | /api/v1/push-subscriptions      | Lister les appareils         |
| DELETE  | /api/v1/push-subscriptions/{id} | Désactiver une souscription  |

## 22.5 API de communication entreprise

| Méthode | Endpoint                               | Fonction                          |
| ------- | -------------------------------------- | --------------------------------- |
| GET     | /api/v1/company/communication-settings | Consulter la configuration        |
| PUT     | /api/v1/company/communication-settings | Modifier la configuration         |
| GET     | /api/v1/company/communication-history  | Consulter l'historique            |
| GET     | /api/v1/company/message-templates      | Lister les modèles                |
| POST    | /api/v1/company/message-templates      | Créer un modèle                   |
| PUT     | /api/v1/company/message-templates/{id} | Modifier un modèle                |
| DELETE  | /api/v1/company/message-templates/{id} | Désactiver ou supprimer un modèle |

## 22.6 API des rappels

| Méthode | Endpoint                          | Fonction                |
| ------- | --------------------------------- | ----------------------- |
| GET     | /api/v1/company/reminder-settings | Paramètres des rappels  |
| PUT     | /api/v1/company/reminder-settings | Modifier les paramètres |

## 22.7 Webhooks

Le système devra disposer de points d'entrée sécurisés pour recevoir les événements des fournisseurs externes.

Exemples :

- Statut de livraison email.
- Statut SMS.
- Statut WhatsApp.
- Réponse WhatsApp.
- Événement de paiement lié à une communication.

Les webhooks devront vérifier les signatures lorsque le fournisseur le permet.

Ils devront également gérer les événements reçus plusieurs fois.

---

# 23. BASE DE DONNÉES

## 23.1 Objectif

La base de données devra permettre de gérer l'ensemble des communications de manière structurée.

Les tables suivantes sont recommandées.

## 23.2 Table notifications

Champs principaux :

- id.
- company_id.
- user_id.
- type.
- category.
- title.
- message.
- data.
- related_type.
- related_id.
- read_at.
- created_at.
- updated_at.

Cette table pourra être implémentée à partir du système Laravel Database Notifications, avec des extensions adaptées aux besoins multi-tenant.

## 23.3 Table communication_logs

Champs :

- id.
- company_id.
- recipient_type.
- recipient_id.
- channel.
- event_type.
- template_id.
- provider.
- provider_message_id.
- recipient_address.
- subject.
- content_reference.
- status.
- attempts.
- error_code.
- error_message.
- sent_at.
- delivered_at.
- read_at.
- created_at.
- updated_at.

## 23.4 Table message_templates

Champs :

- id.
- company_id nullable.
- name.
- event_type.
- channel.
- language.
- subject.
- content.
- variables.
- version.
- is_active.
- created_at.
- updated_at.

Une valeur company_id nulle pourra représenter un modèle global ServiceFlow.

## 23.5 Table notification_preferences

Champs :

- id.
- user_id.
- category.
- channel.
- is_enabled.
- frequency.
- created_at.
- updated_at.

## 23.6 Table company_communication_settings

Champs :

- id.
- company_id.
- default_language.
- enabled_channels.
- email_configuration.
- sms_configuration.
- whatsapp_configuration.
- sender_name.
- sender_email.
- created_at.
- updated_at.

Les informations d'authentification des fournisseurs devront être stockées de manière sécurisée, idéalement dans un gestionnaire de secrets ou un stockage chiffré approprié.

## 23.7 Table push_subscriptions

Champs :

- id.
- user_id.
- company_id nullable.
- endpoint.
- public_key.
- auth_token.
- device_name.
- last_used_at.
- created_at.
- updated_at.

Les clés et informations de souscription devront être protégées.

## 23.8 Table scheduled_reminders

Champs :

- id.
- company_id.
- event_type.
- related_type.
- related_id.
- recipient_id.
- channel.
- scheduled_at.
- status.
- processed_at.
- created_at.
- updated_at.

## 23.9 Table communication_consents

Champs :

- id.
- company_id.
- customer_id.
- channel.
- purpose.
- consent_status.
- source.
- granted_at.
- withdrawn_at.
- created_at.
- updated_at.

Cette table permettra de conserver les informations relatives aux consentements.

## 23.10 Index et contraintes

Des index devront être créés sur :

- company_id.
- user_id.
- status.
- channel.
- event_type.
- scheduled_at.
- created_at.
- related_type et related_id.

Les identifiants et relations devront respecter les règles d'intégrité référentielle.

---

# 24. STRUCTURE DU CODE LARAVEL

Le système devra être organisé en composants indépendants.

Structure indicative :

app/

├── Notifications/

│ ├── Managers/

│ │ └── NotificationManager.php

│ ├── Dispatchers/

│ │ └── NotificationDispatcher.php

│ ├── Channels/

│ │ ├── InternalChannel.php

│ │ ├── EmailChannel.php

│ │ ├── SmsChannel.php

│ │ ├── WhatsAppChannel.php

│ │ └── PushChannel.php

│ ├── Providers/

│ ├── Templates/

│ ├── Preferences/

│ ├── Reminders/

│ ├── Events/

│ ├── Jobs/

│ ├── Models/

│ └── Services/

Les adaptateurs des fournisseurs externes devront être isolés des règles métier.

L'ajout d'un nouveau fournisseur ne devra pas nécessiter de modifier les modules Réservations, Paiements ou Facturation.

---

# 25. SÉCURITÉ ET PROTECTION DES DONNÉES

## 25.1 Isolation multi-tenant

Toutes les communications liées à une entreprise devront être isolées.

Les vérifications d'autorisation devront être réalisées côté serveur.

## 25.2 Protection des informations

Les données suivantes devront être protégées :

- Adresses email.
- Numéros de téléphone.
- Identifiants fournisseurs.
- Tokens API.
- Informations de souscription Push.
- Contenus confidentiels.

## 25.3 Authentification

Les endpoints sensibles devront nécessiter une authentification.

Les webhooks devront utiliser les mécanismes de vérification appropriés.

## 25.4 Protection contre les abus

Le système devra prévoir :

- Rate limiting.
- Limites d'envoi.
- Détection d'envois répétitifs.
- Protection contre le spam.
- Validation des destinataires.
- Contrôle des permissions.

## 25.5 Confidentialité

Les messages ne devront contenir que les informations nécessaires.

Les liens vers les factures, réservations et autres documents devront être sécurisés.

---

# 26. PARAMÈTRES DU SUPER ADMIN

Le Super Admin devra disposer d'un espace de gestion technique des communications.

## 26.1 Tableau de bord

Il devra afficher :

- Nombre total de notifications.
- Emails envoyés.
- SMS envoyés.
- Messages WhatsApp envoyés.
- Notifications Push envoyées.
- Taux de livraison.
- Taux d'échec.
- Communications en attente.
- Communications échouées.

## 26.2 Gestion des fournisseurs

Le Super Admin pourra :

- Configurer les fournisseurs globaux.
- Activer ou désactiver un fournisseur.
- Consulter son état.
- Définir les limites globales.
- Consulter les erreurs techniques.
- Contrôler les coûts lorsque les données sont disponibles.

## 26.3 Gestion des entreprises

Il pourra consulter :

- Les canaux activés.
- Les volumes de communication.
- Les limites applicables.
- Les problèmes techniques.

## 26.4 Gestion des modèles globaux

Le Super Admin pourra gérer les modèles standards de ServiceFlow.

Les entreprises pourront disposer de modèles personnalisés dans les limites autorisées.

---

# 27. LIMITES ET FACTURATION DES COMMUNICATIONS

Les communications peuvent représenter des coûts importants pour ServiceFlow.

Le système devra donc permettre un contrôle des consommations.

## 27.1 Suivi des consommations

Pour chaque entreprise :

- Nombre d'emails.
- Nombre de SMS.
- Nombre de messages WhatsApp.
- Nombre de notifications Push.
- Consommation par période.

## 27.2 Limites par abonnement

Les limites pourront être définies dans le système d'abonnement SaaS.

Exemples de paramètres :

- Quota mensuel d'emails.
- Quota mensuel de SMS.
- Quota WhatsApp.
- Notifications incluses.
- Accès à certains canaux.

Les valeurs seront définies dans le document Subscription and SaaS Billing Specifications.

## 27.3 Dépassement des limites

Lorsque les limites sont atteintes, ServiceFlow devra appliquer les règles commerciales définies.

Les communications essentielles ne devront pas être supprimées silencieusement.

L'entreprise devra être informée des restrictions applicables.

---

# 28. PERFORMANCE ET SCALABILITÉ

Le système devra être conçu pour supporter une augmentation progressive du nombre d'entreprises et d'utilisateurs.

## 28.1 Optimisation

Les opérations d'envoi devront être asynchrones.

Les requêtes du centre de notifications devront être paginées.

Les historiques volumineux devront bénéficier d'index adaptés.

## 28.2 Scalabilité

L'architecture devra permettre :

- Plusieurs workers.
- Plusieurs files Redis.
- Plusieurs fournisseurs.
- Des traitements parallèles.
- Une séparation des tâches prioritaires.
- Une augmentation indépendante des capacités d'envoi.

## 28.3 Fiabilité

Le système devra prévoir :

- Détection des jobs bloqués.
- Reprise des traitements.
- Prévention des doublons.
- Surveillance des files.
- Alertes techniques.

---

# 29. INTERFACE UTILISATEUR PWA

Les écrans suivants devront être intégrés à l'application.

## 29.1 Centre de notifications

Contenu :

- Liste des notifications.
- Badge.
- Filtres.
- Statuts.
- Actions.
- Pagination ou chargement progressif.

## 29.2 Préférences de notification

Contenu :

- Notifications internes.
- Emails.
- SMS.
- WhatsApp.
- Push.
- Préférences par catégorie.
- Heures silencieuses.

## 29.3 Paramètres de communication entreprise

Contenu :

- Canaux disponibles.
- Configuration email.
- Configuration SMS.
- Configuration WhatsApp.
- Paramètres Push.
- Langue.
- Modèles de messages.

## 29.4 Gestion des modèles

Contenu :

- Liste des modèles.
- Création.
- Modification.
- Prévisualisation.
- Langue.
- Canal.
- Activation.
- Historique des versions.

## 29.5 Historique des communications

Contenu :

- Date.
- Destinataire.
- Canal.
- Type.
- Statut.
- Fournisseur.
- Détails.
- Erreurs éventuelles.

L'accès à ces écrans dépendra des permissions de l'utilisateur.

---

# 30. RÈGLES MÉTIER FONDAMENTALES

Les règles suivantes seront obligatoires.

**Règle 1 :** Tous les modules devront utiliser le système central de notifications.

**Règle 2 :** Aucun module métier ne devra communiquer directement avec un fournisseur externe.

**Règle 3 :** Chaque communication devra être associée à un événement ou à une action identifiable.

**Règle 4 :** Les préférences des utilisateurs devront être respectées selon les règles applicables.

**Règle 5 :** Les communications devront respecter l'isolation multi-tenant.

**Règle 6 :** Les communications externes devront être exécutées de manière asynchrone.

**Règle 7 :** Les tentatives d'envoi devront être contrôlées.

**Règle 8 :** Les communications devront être historisées.

**Règle 9 :** Les doublons devront être évités.

**Règle 10 :** Les erreurs devront être identifiables et exploitables.

**Règle 11 :** Les modèles devront être personnalisables dans les limites autorisées.

**Règle 12 :** Les notifications transactionnelles devront être distinguées des communications marketing.

**Règle 13 :** Les notifications internes devront être indépendantes de la disponibilité des fournisseurs externes.

**Règle 14 :** Les changements de statut devront être enregistrés lorsqu'ils sont disponibles.

**Règle 15 :** Les paramètres techniques sensibles devront être protégés.

---

# 31. TESTS ET VALIDATION

Le système devra faire l'objet de tests complets.

## 31.1 Tests fonctionnels

- Création d'une notification.
- Lecture d'une notification.
- Modification des préférences.
- Envoi d'un email.
- Envoi d'un SMS.
- Envoi WhatsApp.
- Notification Push.
- Rappel automatique.
- Historique des communications.

## 31.2 Tests multi-tenant

- Isolation des notifications.
- Isolation des historiques.
- Isolation des modèles.
- Isolation des paramètres.
- Protection des canaux privés.

## 31.3 Tests de performance

- Envoi massif de notifications.
- Traitement simultané.
- Gestion des files.
- Temps de réponse.
- Charge des workers.

## 31.4 Tests de fiabilité

- Fournisseur indisponible.
- Erreur réseau.
- Échec de livraison.
- Nouvelle tentative.
- Job bloqué.
- Webhook reçu plusieurs fois.
- Prévention des doublons.

## 31.5 Tests de sécurité

- Accès non autorisé.
- Manipulation des identifiants.
- Injection de contenu.
- Accès inter-entreprises.
- Exposition des secrets.
- Utilisation abusive des API.

---

# 32. CRITÈRES D'ACCEPTATION

Le système sera considéré comme fonctionnel lorsque :

1. Le centre de notifications fonctionne.
2. Les notifications internes sont opérationnelles.
3. Les emails peuvent être envoyés.
4. Les SMS peuvent être envoyés.
5. WhatsApp peut être intégré.
6. Les notifications Push fonctionnent sur les navigateurs compatibles.
7. Les notifications temps réel sont disponibles.
8. Les modèles de messages fonctionnent.
9. Les préférences individuelles sont respectées.
10. Les paramètres des entreprises sont isolés.
11. Les rappels automatiques fonctionnent.
12. Les files d'attente sont opérationnelles.
13. Les erreurs sont enregistrées.
14. Les historiques sont consultables.
15. Les API sont sécurisées.
16. Les communications ne sont pas dupliquées.
17. Les quotas peuvent être contrôlés.
18. Le système est compatible avec l'architecture Laravel et PWA de ServiceFlow.

---

# 33. STRATÉGIE DE DÉVELOPPEMENT

Le développement devra être organisé progressivement.

## PHASE 1 — SOCLE DE NOTIFICATIONS

Développer :

- Notification Manager.
- Notifications internes.
- Centre de notifications.
- API.
- Préférences individuelles.
- Isolation multi-tenant.

## PHASE 2 — EMAILS

Développer :

- Intégration email.
- Modèles.
- Variables dynamiques.
- Historique.
- Gestion des erreurs.

## PHASE 3 — SMS ET WHATSAPP

Développer :

- Architecture des fournisseurs.
- Intégration SMS.
- Intégration WhatsApp.
- Modèles.
- Webhooks.
- Gestion des statuts.

## PHASE 4 — PUSH ET TEMPS RÉEL

Développer :

- Service Workers.
- Push API.
- VAPID.
- Laravel Reverb.
- Laravel Echo.
- Diffusion temps réel.

## PHASE 5 — AUTOMATISATION

Développer :

- Moteur de rappels.
- Planification.
- Files d'attente.
- Relances automatiques.
- Gestion des erreurs.

## PHASE 6 — ADMINISTRATION ET OPTIMISATION

Développer :

- Historique complet.
- Tableau de bord Super Admin.
- Suivi des consommations.
- Limites d'abonnement.
- Monitoring.
- Optimisation des performances.

---

# 34. DÉCISIONS ARCHITECTURALES FINALES

Les décisions suivantes sont retenues pour ServiceFlow :

| Élément                | Décision                        |
| ---------------------- | ------------------------------- |
| Backend                | Laravel                         |
| Frontend               | PWA                             |
| Architecture           | Multi-Tenant                    |
| Notifications internes | Laravel Notifications           |
| Notifications email    | Laravel Mail                    |
| Notifications SMS      | Adaptateurs fournisseurs        |
| WhatsApp               | WhatsApp Business Platform      |
| Push                   | Web Push API                    |
| Temps réel             | Laravel Reverb                  |
| Diffusion frontend     | Laravel Echo                    |
| Files d'attente        | Laravel Queues                  |
| Gestion Redis          | Redis                           |
| Monitoring des queues  | Laravel Horizon                 |
| Planification          | Laravel Scheduler               |
| Modèles                | Moteur centralisé               |
| Historique             | Base de données                 |
| Sécurité               | Authentification et permissions |
| Isolation              | Par entreprise                  |

Les versions exactes des dépendances devront être sélectionnées et validées au moment de l'implémentation.

---

# 35. CONCLUSION

Le système de notifications et de communication constitue un composant transversal essentiel de ServiceFlow.

Il permettra de connecter les différents modules de l'application et de garantir une communication cohérente entre les entreprises, leurs employés et leurs clients.

Son architecture centralisée évitera la duplication du code et facilitera l'évolution de la plateforme.

Elle permettra notamment :

- D'ajouter de nouveaux fournisseurs.
- D'ajouter de nouveaux canaux.
- De personnaliser les communications.
- D'automatiser les rappels.
- De contrôler les coûts.
- De gérer les volumes importants.
- De maintenir une architecture évolutive.

**PRINCIPE FONDAMENTAL :**

Toutes les communications de ServiceFlow devront passer par un système centralisé, sécurisé, traçable et indépendant des modules métier.

Ce document constitue la référence fonctionnelle et technique pour le développement du système de notifications et de communication de ServiceFlow.

---

# ÉTAT D'AVANCEMENT DE SERVICEFLOW

Le document 19 est maintenant rédigé.

| N°  | Document                                             | Statut   |
| --- | ---------------------------------------------------- | -------- |
| 07  | TECHNICAL_ARCHITECTURE                               | Défini   |
| 11  | BUSINESS_LOGIC_AND_WORKFLOWS                         | Défini   |
| 12  | UI_UX_SPECIFICATIONS                                 | Défini   |
| 13  | TESTING_AND_QUALITY_ASSURANCE                        | Défini   |
| 14  | DEPLOYMENT_AND_DEVOPS_SPECIFICATIONS                 | Défini   |
| 15  | INTEGRATIONS_AND_EXTERNAL_SERVICES_SPECIFICATIONS    | Défini   |
| 16  | SUBSCRIPTION_AND_SAAS_BILLING_SPECIFICATIONS         | Défini   |
| 17  | SUPER_ADMIN_AND_PLATFORM_MANAGEMENT_SPECIFICATIONS   | Défini   |
| 18  | ONBOARDING_AND_COMPANY_REGISTRATION_SPECIFICATIONS   | En cours |
| 19  | NOTIFICATION_AND_COMMUNICATION_SYSTEM_SPECIFICATIONS | Rédigé   |

# PROCHAINE ÉTAPE RECOMMANDÉE

Je recommande maintenant de préparer :

## 20 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS

Ce document sera extrêmement important pour protéger ServiceFlow.

Il définira notamment :

1. Architecture globale de sécurité.
2. Authentification.
3. Gestion des mots de passe.
4. Gestion des sessions.
5. Rôles et permissions.
6. Contrôle des accès (RBAC).
7. Isolation multi-tenant.
8. Sécurité des API.
9. Protection contre les attaques courantes.
10. Protection des données personnelles.
11. Chiffrement des données.
12. Gestion des secrets et clés API.
13. Sécurité des fichiers.
14. Journalisation des activités.
15. Audit des actions sensibles.
16. Gestion des connexions suspectes.
17. Protection des comptes administrateurs.
18. Sécurité du Super Admin.
19. Sauvegardes et restauration.
20. Gestion des incidents de sécurité.

**Mon conseil :** ne commençons pas encore le développement. Il est préférable de terminer les documents structurants pour que les développeurs disposent d'une véritable documentation de référence avant de coder.

Nous avançons ainsi vers une architecture SaaS professionnelle et cohérente.

Parfait. Nous passons maintenant au **document 20 de référence de ServiceFlow**.

Ce document est particulièrement stratégique : la sécurité doit être intégrée dès la conception de ServiceFlow, et non ajoutée après le développement.

Compte tenu de notre architecture technique (**Laravel + PWA + SaaS multi-tenant**), nous allons définir des règles de sécurité suffisamment précises pour guider les développeurs backend, frontend et DevOps.

Voici le document de référence complet.
