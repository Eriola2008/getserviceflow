# 13 — ONBOARDING AND COMPANY REGISTRATION

> **Portée :** MVP V1 simplifié (parcours de base) · multi-sites/établissements différé en V2+
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Entité "companies" renommée en `organizations` (table et colonnes). Le concept d'établissements multiples (`company_locations`) n'est pas retenu pour le MVP V1 : une organisation = un espace de travail, sans multi-site. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 18 — ONBOARDING_AND_COMPANY_REGISTRATION_SPECIFICATIONS)_

Ce document définira précisément le parcours d'inscription et de démarrage des entreprises sur ServiceFlow.

Il couvrira notamment :

1. La page d'inscription.
2. La création d'un compte administrateur.
3. La création d'une entreprise.
4. Le choix du secteur d'activité.
5. La vérification de l'adresse email.
6. La vérification du numéro de téléphone.
7. La configuration initiale de l'entreprise.
8. Le choix d'une formule.
9. L'activation de la période d'essai.
10. Le premier paiement.
11. L'assistant de configuration initiale.
12. La création du premier établissement.
13. L'ajout des premiers employés.
14. La configuration des services.
15. La personnalisation de l'espace de travail.
16. L'activation du compte.
17. La gestion des inscriptions incomplètes.
18. Les règles anti-abus et anti-spam.
19. Les emails automatiques.
20. Les API Laravel nécessaires.

**Ce document sera essentiel : il définira comment une entreprise découvre ServiceFlow, s'inscrit et arrive jusqu'à son premier tableau de bord opérationnel.**

Nous allons maintenant définir le **document 18 de référence de ServiceFlow**.

Ce document est particulièrement important : il doit permettre à une nouvelle entreprise de créer son compte, configurer son organisation et accéder à un espace de travail immédiatement exploitable.

Je vais le structurer comme un véritable document de spécifications fonctionnelles et techniques, destiné directement aux développeurs Laravel, frontend et backend.

**Projet :** ServiceFlow  
**Document :** 18  
**Nom technique :** ONBOARDING_AND_COMPANY_REGISTRATION_SPECIFICATIONS  
**Catégorie :** Spécifications fonctionnelles et techniques  
**Version :** 1.0  
**Statut :** Document de référence  
**Backend :** Laravel API  
**Frontend :** Progressive Web App (PWA)  
**Architecture :** SaaS Multi-Tenant  
**Base de données :** PostgreSQL 16+ (décision définitive, voir `02_TECHNICAL_ARCHITECTURE.md`).

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit intégralement le système d'inscription, de création d'entreprise et de configuration initiale de ServiceFlow.

Il décrit le parcours permettant à un nouvel utilisateur de :

1. Découvrir ServiceFlow.
2. Créer son compte personnel.
3. Vérifier son adresse email.
4. Vérifier son numéro de téléphone.
5. Créer son entreprise.
6. Choisir son secteur d'activité.
7. Sélectionner une formule d'abonnement.
8. Activer une période d'essai si elle est disponible.
9. Configurer son entreprise.
10. Créer son premier établissement.
11. Ajouter ses premiers employés.
12. Configurer ses services.
13. Personnaliser son espace de travail.
14. Terminer son inscription.
15. Accéder à son tableau de bord.

L'objectif est de proposer une expérience simple, professionnelle, sécurisée et entièrement automatisée.

# 2. PRINCIPES FONDAMENTAUX

Le système d'onboarding doit respecter les principes suivants.

## 2.1 Architecture SaaS multi-tenant

Chaque entreprise inscrite doit disposer de son propre environnement logique.

Les données d'une entreprise ne doivent jamais être accessibles à une autre entreprise.

Chaque entreprise possède notamment :

- Un identifiant unique.
- Un administrateur propriétaire.
- Ses utilisateurs.
- Ses établissements.
- Ses employés.
- Ses services.
- Ses abonnements.
- Ses paramètres.
- Ses données métier.

## 2.2 Inscription progressive

L'inscription doit être divisée en plusieurs étapes.

Un utilisateur ne doit pas être obligé de terminer toute la configuration en une seule session.

Le système doit enregistrer automatiquement sa progression.

## 2.3 Configuration personnalisée

Les étapes de configuration doivent s'adapter au secteur d'activité sélectionné.

Par exemple :

- Salon de coiffure.
- Institut de beauté.
- Centre médical.
- Cabinet professionnel.
- Garage automobile.
- Centre de formation.
- Restaurant.
- Entreprise de services.
- Autres activités.

Les secteurs peuvent proposer des configurations initiales différentes.

## 2.4 Activation contrôlée

Une entreprise ne doit pas être considérée comme pleinement opérationnelle tant que les conditions d'activation définies par le système ne sont pas satisfaites.

Les règles doivent notamment tenir compte :

- De la vérification du compte.
- De la validation des informations obligatoires.
- De l'état de l'abonnement.
- Des éventuelles obligations de paiement.

---

# 3. ARCHITECTURE GÉNÉRALE DU PARCOURS

Le parcours standard est organisé comme suit :

ÉTAPE 1 : Découverte de ServiceFlow.

ÉTAPE 2 : Création du compte utilisateur.

ÉTAPE 3 : Vérification de l'adresse email.

ÉTAPE 4 : Vérification du numéro de téléphone.

ÉTAPE 5 : Création de l'entreprise.

ÉTAPE 6 : Sélection du secteur d'activité.

ÉTAPE 7 : Configuration des informations générales.

ÉTAPE 8 : Sélection de la formule commerciale.

ÉTAPE 9 : Activation de la période d'essai ou paiement.

ÉTAPE 10 : Création du premier établissement.

ÉTAPE 11 : Ajout des premiers employés.

ÉTAPE 12 : Configuration des services.

ÉTAPE 13 : Personnalisation de l'espace de travail.

ÉTAPE 14 : Vérification de la configuration.

ÉTAPE 15 : Activation de l'entreprise.

ÉTAPE 16 : Accès au tableau de bord.

Le système doit permettre de reprendre une inscription interrompue.

---

# 4. PAGE D'INSCRIPTION

## 4.1 Objectif

Permettre à un nouvel utilisateur de créer son compte ServiceFlow.

## 4.2 Informations demandées

Champs obligatoires :

- Prénom.
- Nom.
- Adresse email.
- Numéro de téléphone.
- Mot de passe.
- Confirmation du mot de passe.
- Acceptation des conditions générales.
- Acceptation de la politique de confidentialité.

Champs facultatifs :

- Code de parrainage.
- Code promotionnel.

## 4.3 Validation des champs

### Prénom et nom

- Obligatoires.
- Longueur maximale définie par la configuration.
- Suppression des espaces inutiles.
- Refus des valeurs manifestement invalides.

### Adresse email

- Format email valide.
- Normalisation en minuscules.
- Unicité dans la table des utilisateurs.
- Vérification obligatoire.

### Numéro de téléphone

- Format international.
- Normalisation selon une bibliothèque téléphonique.
- Vérification du pays.
- Unicité lorsque cette règle est activée.

### Mot de passe

Le mot de passe doit respecter une politique de sécurité configurable.

Minimum recommandé :

- 12 caractères.
- Présence de plusieurs catégories de caractères.
- Refus des mots de passe compromis connus.
- Protection contre les tentatives répétées.

Le système doit également proposer une fonctionnalité d'affichage temporaire du mot de passe.

## 4.4 Actions disponibles

- Créer mon compte.
- Se connecter.
- Continuer avec Google (si cette intégration est activée).
- Consulter les conditions générales.
- Consulter la politique de confidentialité.

---

# 5. CRÉATION DU COMPTE ADMINISTRATEUR

Lorsqu'un utilisateur termine son inscription, Laravel doit créer son compte.

## 5.1 Rôle initial

L'utilisateur reçoit le rôle :

OWNER

Ce rôle représente le propriétaire de l'entreprise.

Il dispose initialement des autorisations nécessaires pour :

- Configurer son entreprise.
- Gérer ses établissements.
- Inviter des employés.
- Gérer les services.
- Configurer les paramètres.
- Consulter son abonnement.
- Administrer son espace de travail.

Les autorisations définitives restent soumises au document SECURITY_AND_PERMISSIONS.

## 5.2 Statut initial

Le compte utilisateur reçoit le statut :

PENDING_VERIFICATION

Il ne peut pas accéder aux fonctionnalités métier protégées avant la vérification requise.

## 5.3 Création technique

Laravel doit :

1. Valider les données.
2. Vérifier l'unicité de l'adresse email.
3. Vérifier les règles relatives au téléphone.
4. Hasher le mot de passe.
5. Créer l'utilisateur.
6. Créer le contexte d'inscription.
7. Générer un jeton de vérification email.
8. Envoyer l'email de vérification.
9. Enregistrer les événements d'audit.

Les opérations de création doivent être protégées contre les doublons.

---

# 6. VÉRIFICATION DE L'ADRESSE EMAIL

## 6.1 Objectif

Confirmer que l'utilisateur possède l'adresse email renseignée.

## 6.2 Fonctionnement

Après inscription :

- Un email automatique est envoyé.
- Un lien de vérification est généré.
- Le lien contient un jeton sécurisé.
- Le jeton possède une durée de validité configurable.
- Le jeton est invalidé après utilisation.

Durée recommandée : 24 heures.

## 6.3 Actions disponibles

Sur la page de vérification :

- Confirmer mon adresse email.
- Renvoyer le lien.
- Modifier mon adresse email.
- Retourner à la connexion.

## 6.4 Sécurité

Le système doit :

- Utiliser des liens signés ou des jetons sécurisés.
- Limiter les demandes de renvoi.
- Empêcher la réutilisation des jetons.
- Enregistrer la date de vérification.
- Invalider les anciens jetons lors d'une nouvelle demande.

## 6.5 Statut

Après vérification :

email_verified_at = CURRENT_TIMESTAMP

Le statut email devient :

VERIFIED

---

# 7. VÉRIFICATION DU NUMÉRO DE TÉLÉPHONE

La vérification téléphonique doit être configurable selon les exigences commerciales et de sécurité.

## 7.1 Fonctionnement

1. L'utilisateur demande une vérification.
2. Le système génère un code OTP.
3. Le code est envoyé par SMS.
4. L'utilisateur saisit le code.
5. Laravel vérifie le code.
6. Le numéro est marqué comme vérifié.

## 7.2 Règles OTP

Configuration recommandée :

- Code à 6 chiffres.
- Validité de 5 minutes.
- Nombre limité de tentatives.
- Nombre limité de renvois.
- Invalidation après utilisation.
- Stockage sécurisé du code sous forme hachée.

## 7.3 Statuts

- NOT_VERIFIED.
- PENDING.
- VERIFIED.
- EXPIRED.

---

# 8. CRÉATION DE L'ENTREPRISE

> **Écart documentaire constaté à l'implémentation :** la version V1 simplifiée réellement implémentée (`CreateOrganization`, `OrganizationCreationController`) ne couvre que les champs réellement présents dans `03_DATABASE_SCHEMA.md` §3 (nom, raison sociale, e-mail, téléphone, adresse, ville, code postal) — pas de secteur d'activité, informations fiscales, numéro d'enregistrement commercial ni statut `ONBOARDING` (le schéma réel n'admet que `active|suspended|archived`, `PROJECT_MASTER_CONTEXT.md` §4 donnant raison au schéma en cas de contradiction). Les sections 8 à 22 ci-dessous (secteur, abonnement, essai, paiement, établissement, assistant de configuration) décrivent un parcours V2/V3+ non implémenté et non spécifié au niveau du schéma actuel — à ne pas construire sans révision préalable et validation explicite du périmètre.

## 8.1 Objectif

Créer l'organisation qui utilisera ServiceFlow.

La création de l'entreprise représente le début de l'environnement multi-tenant.

## 8.2 Informations demandées

Informations générales :

- Nom commercial.
- Raison sociale.
- Secteur d'activité.
- Description.
- Pays.
- Ville.
- Adresse.
- Code postal.
- Adresse email professionnelle.
- Téléphone professionnel.
- Site internet.

Informations complémentaires :

- Numéro d'identification fiscale.
- Numéro d'enregistrement commercial.
- Devise principale.
- Fuseau horaire.
- Langue principale.

Certains champs doivent être obligatoires uniquement selon le pays ou le secteur d'activité.

## 8.3 Création technique

Laravel doit créer :

- L'entreprise.
- La relation entre le propriétaire et l'entreprise.
- Les paramètres initiaux.
- Les préférences régionales.
- Le contexte multi-tenant.
- L'historique de création.

## 8.4 Statut initial

ONBOARDING

L'entreprise existe, mais sa configuration n'est pas terminée.

---

# 9. SÉLECTION DU SECTEUR D'ACTIVITÉ

## 9.1 Objectif

Adapter ServiceFlow au fonctionnement de l'entreprise.

## 9.2 Secteurs proposés

La liste doit être administrable depuis le Super Admin.

Exemples :

1. Beauté et esthétique.
2. Coiffure et barber shop.
3. Santé et bien-être.
4. Cabinets professionnels.
5. Automobile et mécanique.
6. Restauration.
7. Formation.
8. Services à domicile.
9. Sport et fitness.
10. Autres services.

## 9.3 Configuration par secteur

Chaque secteur peut posséder :

- Une icône.
- Une description.
- Une liste de services suggérés.
- Des catégories de services.
- Des paramètres prédéfinis.
- Des modèles de configuration.
- Des modules recommandés.

## 9.4 Modification ultérieure

L'entreprise doit pouvoir modifier son secteur d'activité.

Cependant, le système doit vérifier les éventuelles conséquences sur les configurations existantes.

---

# 10. CONFIGURATION GÉNÉRALE DE L'ENTREPRISE

L'assistant doit demander les principales préférences.

## 10.1 Paramètres régionaux

- Langue.
- Devise.
- Fuseau horaire.
- Format de date.
- Format horaire.

## 10.2 Paramètres commerciaux

- Coordonnées professionnelles.
- Horaires habituels.
- Informations de facturation.
- Politique d'annulation.
- Conditions de réservation.

## 10.3 Identité visuelle

- Logo.
- Couleur principale.
- Couleur secondaire.
- Nom affiché.
- Coordonnées publiques.

Le téléchargement du logo doit être soumis à des contrôles de format, de taille et de sécurité.

---

# 11. CHOIX DE LA FORMULE D'ABONNEMENT

Cette étape doit être entièrement synchronisée avec le document :

11 — SUBSCRIPTION_AND_SAAS_BILLING_SPECIFICATIONS.

## 11.1 Formules disponibles

Le système doit récupérer dynamiquement les offres actives.

Exemples :

- FREE.
- STARTER.
- PROFESSIONAL.
- BUSINESS.
- ENTERPRISE.

Ces appellations sont indicatives et doivent être administrables.

## 11.2 Informations affichées

Pour chaque formule :

- Nom.
- Prix.
- Devise.
- Période de facturation.
- Nombre d'utilisateurs autorisés.
- Nombre d'établissements autorisés.
- Modules inclus.
- Limites d'utilisation.
- Fonctionnalités disponibles.

## 11.3 Sélection

L'utilisateur peut :

- Sélectionner une formule.
- Consulter les détails.
- Comparer les offres.
- Modifier son choix avant activation.

## 11.4 Compatibilité

Laravel doit vérifier :

- Que la formule existe.
- Qu'elle est active.
- Qu'elle est disponible dans le pays concerné.
- Que ses conditions commerciales sont valides.

Les prix et les limites ne doivent jamais être considérés comme fiables lorsqu'ils proviennent uniquement du frontend.

---

# 12. ACTIVATION DE LA PÉRIODE D'ESSAI

Si la formule sélectionnée propose une période d'essai, le système doit pouvoir l'activer automatiquement.

## 12.1 Paramètres

La durée doit être configurable depuis le Super Admin.

Exemple :

- 7 jours.
- 14 jours.
- 30 jours.

## 12.2 Conditions

Avant activation, Laravel vérifie :

- L'éligibilité de l'entreprise.
- L'absence d'essai antérieur incompatible.
- La formule sélectionnée.
- Les règles commerciales.
- Les éventuelles conditions de paiement.

## 12.3 Informations enregistrées

- Date de début.
- Date de fin.
- Formule concernée.
- Statut.
- Conditions acceptées.
- Éventuelles informations de paiement.

## 12.4 Statuts

- TRIAL_PENDING.
- TRIAL_ACTIVE.
- TRIAL_EXPIRED.
- TRIAL_CONVERTED.

## 12.5 Fin de période d'essai

Le système doit automatiquement :

1. Détecter la fin de la période.
2. Envoyer les notifications nécessaires.
3. Vérifier les éventuelles conversions.
4. Appliquer les règles de facturation.
5. Adapter les accès selon les règles de l'abonnement.

Aucune facturation automatique ne doit être déclenchée sans consentement et conditions contractuelles appropriés.

---

# 13. PREMIER PAIEMENT

Cette étape est conditionnelle.

Elle dépend de la formule choisie et des règles commerciales.

## 13.1 Fonctionnement

1. L'utilisateur sélectionne une formule payante.
2. Laravel crée une session de paiement.
3. L'utilisateur est redirigé vers le prestataire.
4. Le prestataire traite le paiement.
5. Le prestataire transmet une notification serveur.
6. Laravel vérifie la notification.
7. Le paiement est enregistré.
8. L'abonnement est activé selon les règles définies.

## 13.2 Statuts du paiement

- PENDING.
- PROCESSING.
- SUCCESS.
- FAILED.
- CANCELLED.
- REFUNDED.

## 13.3 Sécurité

Le système doit impérativement :

- Vérifier les signatures des webhooks.
- Utiliser des clés d'idempotence.
- Éviter les doubles paiements.
- Ne jamais faire confiance à une simple redirection frontend.
- Enregistrer les transactions.
- Conserver les références du prestataire.

---

# 14. CRÉATION DU PREMIER ÉTABLISSEMENT

## 14.1 Objectif

Permettre à l'entreprise de créer son premier lieu d'activité.

## 14.2 Informations

- Nom de l'établissement.
- Description.
- Adresse.
- Pays.
- Ville.
- Téléphone.
- Email.
- Horaires d'ouverture.
- Fuseau horaire.
- Responsable.

## 14.3 Paramètres

- Établissement principal.
- Statut actif.
- Réservations autorisées.
- Services disponibles.
- Employés affectés.

## 14.4 Règles

Le système doit automatiquement :

- Associer l'établissement à l'entreprise.
- Définir son identifiant.
- Appliquer les limites de l'abonnement.
- Créer ses paramètres initiaux.
- Enregistrer son historique.

Le premier établissement peut être marqué comme établissement principal.

---

# 15. AJOUT DES PREMIERS EMPLOYÉS

## 15.1 Objectif

Permettre au propriétaire d'ajouter son équipe.

## 15.2 Informations

- Prénom.
- Nom.
- Email.
- Téléphone.
- Fonction.
- Poste.
- Établissement.
- Services proposés.
- Horaires de travail.

## 15.3 Méthode d'ajout

Deux méthodes doivent être disponibles :

**Méthode A : Invitation**

Le propriétaire renseigne les informations de l'employé.

Le système envoie une invitation sécurisée.

L'employé crée son propre accès.

**Méthode B : Création simplifiée**

Le propriétaire peut préparer une fiche employé sans créer immédiatement un compte utilisateur.

L'accès sera activé ultérieurement.

## 15.4 Permissions

Le système ne doit pas attribuer automatiquement des permissions administratives aux employés.

Les rôles doivent respecter le document SECURITY_AND_PERMISSIONS.

## 15.5 Limites

Le nombre d'employés autorisés doit être vérifié selon la formule d'abonnement.

---

# 16. CONFIGURATION DES SERVICES

## 16.1 Objectif

Permettre à l'entreprise de définir ses prestations commerciales.

## 16.2 Informations

- Nom du service.
- Description.
- Catégorie.
- Prix.
- Durée.
- Temps de préparation.
- Temps supplémentaire.
- Employés autorisés.
- Établissements disponibles.
- Statut.

## 16.3 Fonctionnalités

L'entreprise peut :

- Ajouter un service.
- Modifier un service.
- Supprimer un service.
- Dupliquer un service.
- Affecter un employé.
- Définir un tarif.
- Définir une durée.
- Activer ou désactiver les réservations.

## 16.4 Modèles prédéfinis

ServiceFlow peut proposer des services types selon le secteur choisi.

Exemple pour un salon de coiffure :

- Coupe.
- Brushing.
- Coloration.
- Soins capillaires.

L'entreprise reste libre de modifier ces propositions.

---

# 17. PERSONNALISATION DE L'ESPACE DE TRAVAIL

L'utilisateur peut personnaliser son environnement.

## 17.1 Options

- Logo.
- Nom de l'entreprise.
- Couleurs.
- Langue.
- Devise.
- Fuseau horaire.
- Préférences de notifications.
- Préférences d'affichage.

## 17.2 Notifications

L'entreprise peut configurer :

- Notifications email.
- Notifications SMS.
- Notifications internes.
- Notifications de réservation.
- Notifications de paiement.

La disponibilité dépend des intégrations et de la formule souscrite.

---

# 18. ASSISTANT DE CONFIGURATION INITIALE

## 18.1 Objectif

L'ensemble du parcours doit être piloté par un assistant de configuration.

L'assistant doit présenter une étape à la fois.

## 18.2 Interface

L'écran doit comprendre :

- Un titre.
- Une description.
- Un indicateur de progression.
- Le formulaire de l'étape actuelle.
- Un bouton Continuer.
- Un bouton Retour.
- Un bouton Enregistrer et quitter.

## 18.3 Progression

Exemple :

Étape 1 : Compte utilisateur — TERMINÉE.

Étape 2 : Entreprise — TERMINÉE.

Étape 3 : Abonnement — TERMINÉE.

Étape 4 : Établissement — EN COURS.

Étape 5 : Employés — À FAIRE.

Étape 6 : Services — À FAIRE.

Étape 7 : Personnalisation — À FAIRE.

## 18.4 Sauvegarde automatique

Chaque étape doit être sauvegardée côté serveur.

Le système doit pouvoir reprendre la configuration même après :

- Une déconnexion.
- Une fermeture du navigateur.
- Un changement d'appareil.
- Une interruption réseau.
- Une expiration de session.

## 18.5 Navigation

L'utilisateur peut revenir aux étapes précédentes.

Cependant, les modifications sensibles doivent être revalidées.

---

# 19. FINALISATION ET ACTIVATION

## 19.1 Vérifications

Avant la finalisation, Laravel vérifie :

- Existence du propriétaire.
- Vérification de l'email.
- Vérification téléphonique si obligatoire.
- Existence de l'entreprise.
- Présence des informations obligatoires.
- Existence d'un établissement principal.
- Validité de l'abonnement.
- Paiement validé si nécessaire.
- Respect des conditions commerciales.

Les employés et services peuvent être obligatoires ou facultatifs selon les paramètres du parcours.

## 19.2 Statut final

Une entreprise correctement configurée reçoit le statut :

ACTIVE

L'utilisateur peut alors accéder à son espace de travail.

## 19.3 Première connexion opérationnelle

Après activation, le système doit :

- Afficher un message de bienvenue.
- Rediriger vers le tableau de bord.
- Présenter les principales fonctionnalités.
- Proposer une visite guidée.
- Afficher les prochaines étapes recommandées.

---

# 20. GESTION DES INSCRIPTIONS INCOMPLÈTES

## 20.1 Objectif

Éviter la perte de progression des utilisateurs.

## 20.2 Statuts

Le système doit gérer :

- REGISTERED.
- PENDING_EMAIL_VERIFICATION.
- PENDING_PHONE_VERIFICATION.
- COMPANY_CREATION_PENDING.
- COMPANY_CREATED.
- ONBOARDING_IN_PROGRESS.
- PAYMENT_PENDING.
- ONBOARDING_COMPLETED.
- ABANDONED.
- SUSPENDED.
- CANCELLED.

## 20.3 Reprise

Lorsqu'un utilisateur revient :

1. Laravel identifie son inscription.
2. Récupère sa dernière étape validée.
3. Vérifie les éventuelles expirations.
4. Restaure les informations.
5. Redirige vers la prochaine étape.

## 20.4 Expiration

Les inscriptions incomplètes doivent être conservées pendant une durée configurable.

Exemple de politique initiale :

- 7 jours : rappel de reprise.
- 14 jours : deuxième rappel.
- 30 jours : examen de l'inscription inactive.
- Après la durée de conservation définie : suppression ou anonymisation selon les obligations légales.

Les comptes associés à une entreprise active ne doivent jamais être supprimés par ce mécanisme.

---

# 21. RÈGLES ANTI-ABUS ET ANTI-SPAM

Le système doit protéger ServiceFlow contre les inscriptions frauduleuses et automatisées.

## 21.1 Protection des formulaires

- Limitation des requêtes.
- Protection CSRF lorsque applicable.
- Validation backend.
- Protection contre les robots.
- CAPTCHA adaptatif.
- Détection des inscriptions répétitives.

## 21.2 Protection des comptes

- Limitation des tentatives de connexion.
- Vérification email.
- Vérification téléphonique selon les règles.
- Détection des comportements anormaux.
- Journalisation des événements suspects.

## 21.3 Protection des inscriptions

Le système doit détecter :

- Les créations répétées.
- Les emails temporaires lorsque la politique le justifie.
- Les numéros utilisés abusivement.
- Les tentatives de contournement des périodes d'essai.
- Les demandes excessives de vérification.

## 21.4 Blocage

Un mécanisme de protection peut temporairement suspendre une inscription suspecte.

Toute suspension doit être journalisée.

Le Super Admin doit disposer des outils nécessaires pour examiner et traiter les situations litigieuses.

---

# 22. EMAILS AUTOMATIQUES

ServiceFlow doit disposer d'un système centralisé de notifications email.

## 22.1 Emails obligatoires

| Événement                | Email                                 |
| ------------------------ | ------------------------------------- |
| Création du compte       | Bienvenue sur ServiceFlow             |
| Vérification email       | Confirmez votre adresse               |
| Rappel de vérification   | Vérifiez votre adresse email          |
| Vérification réussie     | Adresse email confirmée               |
| Entreprise créée         | Votre entreprise est créée            |
| Abonnement activé        | Confirmation d'abonnement             |
| Paiement réussi          | Confirmation de paiement              |
| Paiement échoué          | Échec du paiement                     |
| Début de période d'essai | Votre essai a commencé                |
| Fin prochaine d'essai    | Votre essai arrive à expiration       |
| Invitation employé       | Invitation à rejoindre une entreprise |
| Onboarding terminé       | Votre espace ServiceFlow est prêt     |

## 22.2 Caractéristiques

Chaque email doit :

- Utiliser le design officiel.
- Être responsive.
- Contenir les informations pertinentes.
- Disposer d'un identifiant de suivi.
- Être envoyé via une file d'attente.
- Être enregistré dans les journaux d'envoi.

Les modèles doivent être administrables.

---

# 23. MODÈLE DE DONNÉES

Les tables suivantes constituent une proposition de structure pour le système d'onboarding.

Elles doivent être harmonisées avec le document DATABASE_SCHEMA.

## 23.1 users

Principaux champs :

- id.
- first_name.
- last_name.
- email.
- phone.
- password.
- email_verified_at.
- phone_verified_at.
- status.
- created_at.
- updated_at.

## 23.2 companies

- id.
- uuid.
- name.
- legal_name.
- slug.
- industry_id.
- owner_id.
- email.
- phone.
- country.
- city.
- address.
- currency.
- timezone.
- status.
- created_at.
- updated_at.

## 23.3 industries

- id.
- name.
- slug.
- description.
- icon.
- is_active.
- configuration_template.
- created_at.
- updated_at.

## 23.4 organization_members

- id.
- organization_id.
- user_id.
- role_id.
- status.
- joined_at.
- created_at.

Cette table permet de gérer les relations entre utilisateurs et entreprises.

## 23.5 onboarding_sessions

- id.
- uuid.
- user_id.
- organization_id.
- current_step.
- completed_steps.
- progress_percentage.
- status.
- started_at.
- completed_at.
- expires_at.
- created_at.
- updated_at.

## 23.6 onboarding_step_logs

- id.
- onboarding_session_id.
- step_key.
- status.
- started_at.
- completed_at.
- metadata.
- created_at.

## 23.7 company_locations

- id.
- organization_id.
- name.
- address.
- city.
- country.
- phone.
- email.
- timezone.
- is_primary.
- status.
- created_at.
- updated_at.

## 23.8 company_invitations

> **Note d'harmonisation (Phase 8) :** cette table n'est pas la référence canonique. La table officielle, implémentée et documentée dans `03_DATABASE_SCHEMA.md`, est `organization_invitations` (colonnes équivalentes : `role` au lieu de `role_id` — enum fixe `manager|employee`, pas de table de rôles — et `invited_by`/`accepted_by` en plus). `company_invitations` est conservée ici à titre historique uniquement, à ne pas implémenter.

- id.
- organization_id.
- email.
- role_id.
- token_hash.
- expires_at.
- accepted_at.
- status.
- created_at.

## 23.9 email_verifications

- id.
- user_id.
- token_hash.
- expires_at.
- verified_at.
- created_at.

## 23.10 phone_verifications

- id.
- user_id.
- phone.
- code_hash.
- expires_at.
- attempts.
- verified_at.
- created_at.

## 23.11 onboarding_events

- id.
- user_id.
- organization_id.
- event_type.
- metadata.
- ip_address.
- user_agent.
- created_at.

## 23.12 Relations principales

- Un utilisateur peut appartenir à plusieurs entreprises.
- Une entreprise possède un ou plusieurs utilisateurs.
- Une entreprise possède plusieurs établissements.
- Une entreprise possède un propriétaire.
- Une entreprise possède un abonnement.
- Une entreprise possède plusieurs employés.
- Une entreprise possède plusieurs services.
- Un utilisateur peut posséder plusieurs sessions d'onboarding.
- Une session possède plusieurs étapes.

Toutes les relations doivent respecter les contraintes multi-tenant.

---

# 24. API LARAVEL

Toutes les routes doivent respecter les conventions définies dans API_SPECIFICATIONS.

Préfixe :

/api/v1

## 24.1 Inscription

POST /api/v1/auth/register

Fonction :

Créer un compte utilisateur.

POST /api/v1/auth/resend-verification

Fonction :

Renvoyer un email de vérification.

GET /api/v1/auth/verify-email

Fonction :

Vérifier une adresse email à partir d'un jeton sécurisé.

## 24.2 Vérification téléphonique

POST /api/v1/auth/phone/send-code

POST /api/v1/auth/phone/verify-code

POST /api/v1/auth/phone/resend-code

## 24.3 Entreprise

POST /api/v1/onboarding/company

Créer une entreprise.

GET /api/v1/onboarding/company

Récupérer les informations de l'entreprise en cours de création.

PUT /api/v1/onboarding/company

Modifier les informations de l'entreprise.

## 24.4 Secteurs

GET /api/v1/onboarding/industries

Récupérer les secteurs disponibles.

GET /api/v1/onboarding/industries/{id}

Récupérer les informations d'un secteur.

## 24.5 Abonnements

GET /api/v1/onboarding/plans

Récupérer les formules disponibles.

POST /api/v1/onboarding/subscription/select

Sélectionner une formule.

POST /api/v1/onboarding/trial/activate

Activer une période d'essai si éligible.

POST /api/v1/onboarding/payment/checkout

Créer une session de paiement.

## 24.6 Établissements

POST /api/v1/onboarding/locations

Créer un établissement.

GET /api/v1/onboarding/locations

Récupérer les établissements.

PUT /api/v1/onboarding/locations/{id}

Modifier un établissement.

## 24.7 Employés

POST /api/v1/onboarding/employees

Créer une fiche employé.

POST /api/v1/onboarding/employees/invite

Envoyer une invitation.

GET /api/v1/onboarding/employees

Récupérer les employés.

## 24.8 Services

POST /api/v1/onboarding/services

Créer un service.

GET /api/v1/onboarding/services

Récupérer les services.

PUT /api/v1/onboarding/services/{id}

Modifier un service.

## 24.9 Progression

GET /api/v1/onboarding/progress

Récupérer la progression.

POST /api/v1/onboarding/progress

Enregistrer la progression.

POST /api/v1/onboarding/complete

Finaliser l'onboarding.

## 24.10 Configuration

GET /api/v1/onboarding/settings

Récupérer les paramètres initiaux.

PUT /api/v1/onboarding/settings

Enregistrer les paramètres.

---

# 25. ARCHITECTURE BACKEND LARAVEL

Le code doit être organisé en modules fonctionnels.

Structure indicative :

app/

├── Modules/

│ ├── Authentication/

│ ├── Users/

│ ├── Companies/

│ ├── Industries/

│ ├── Onboarding/

│ ├── Subscriptions/

│ ├── Payments/

│ ├── Locations/

│ ├── Employees/

│ ├── Services/

│ └── Notifications/

Chaque module doit séparer :

- Controllers.
- Services.
- Requests.
- Models.
- Policies.
- Events.
- Listeners.
- Jobs.
- Resources.

## 25.1 Services principaux

OnboardingService

Gère le parcours global.

RegistrationService

Gère la création des comptes.

CompanyRegistrationService

Gère la création des entreprises.

EmailVerificationService

Gère les vérifications email.

PhoneVerificationService

Gère les vérifications téléphoniques.

SubscriptionActivationService

Gère l'activation des abonnements.

OnboardingProgressService

Gère la progression.

OnboardingCompletionService

Gère la finalisation.

## 25.2 Traitement asynchrone

Les tâches suivantes doivent utiliser les queues Laravel :

- Emails.
- SMS.
- Invitations.
- Notifications.
- Rappels.
- Traitements de nettoyage.

Les tâches critiques doivent être idempotentes.

---

# 26. INTERFACE FRONTEND PWA

Le frontend doit proposer une expérience responsive.

## 26.1 Pages

1. /register
2. /verify-email
3. /verify-phone
4. /onboarding/company
5. /onboarding/industry
6. /onboarding/business-settings
7. /onboarding/plans
8. /onboarding/payment
9. /onboarding/location
10. /onboarding/employees
11. /onboarding/services
12. /onboarding/customization
13. /onboarding/summary
14. /onboarding/completed

## 26.2 Composants réutilisables

- OnboardingLayout.
- ProgressIndicator.
- StepNavigation.
- FormInput.
- PhoneInput.
- PasswordInput.
- IndustrySelector.
- PlanSelector.
- FileUploader.
- LocationForm.
- EmployeeForm.
- ServiceForm.
- SaveIndicator.
- OnboardingSummary.

## 26.3 Expérience mobile

L'interface doit être optimisée pour :

- Smartphones.
- Tablettes.
- Ordinateurs.

Les formulaires doivent être adaptés aux écrans tactiles.

La progression doit être conservée même après une interruption de navigation.

---

# 27. SÉCURITÉ ET PROTECTION DES DONNÉES

Le système doit respecter SECURITY_AND_PERMISSIONS.

Principales règles :

1. Isolation stricte des entreprises.
2. Vérification des permissions côté backend.
3. Protection contre les accès inter-entreprises.
4. Hachage des mots de passe.
5. Protection des jetons de vérification.
6. Limitation des requêtes.
7. Validation stricte des fichiers.
8. Protection contre les injections.
9. Protection contre les attaques automatisées.
10. Journalisation des événements sensibles.
11. Gestion sécurisée des sessions.
12. Respect des règles de protection des données personnelles.

Les données personnelles ne doivent pas être exposées dans les journaux techniques.

Les jetons, codes OTP et secrets ne doivent jamais être enregistrés en clair.

Les opérations sensibles doivent être tracées.

---

# 28. GESTION SUPER ADMIN

Le Super Admin doit pouvoir administrer le système d'inscription.

## 28.1 Tableau de bord

Indicateurs :

- Nombre total d'inscriptions.
- Inscriptions du jour.
- Entreprises créées.
- Entreprises activées.
- Inscriptions incomplètes.
- Inscriptions abandonnées.
- Taux de conversion.
- Périodes d'essai actives.

## 28.2 Gestion des inscriptions

Le Super Admin peut :

- Consulter les inscriptions.
- Rechercher un utilisateur.
- Consulter une progression.
- Identifier une étape bloquante.
- Examiner les erreurs.
- Suspendre une inscription suspecte.
- Réactiver une inscription selon les autorisations.

## 28.3 Configuration

Le Super Admin peut configurer :

- Les étapes obligatoires.
- Les secteurs disponibles.
- Les modèles de configuration.
- Les durées de validité.
- Les règles de vérification.
- Les durées d'essai.
- Les emails automatiques.
- Les règles de conservation.
- Les protections anti-abus.

Toutes les actions administratives sensibles doivent être journalisées.

---

# 29. ÉVÉNEMENTS ET AUTOMATISATIONS

Le système doit utiliser les événements Laravel.

Événements proposés :

- UserRegistered.
- EmailVerificationRequested.
- EmailVerified.
- PhoneVerificationRequested.
- PhoneVerified.
- CompanyCreated.
- IndustrySelected.
- SubscriptionSelected.
- TrialActivated.
- PaymentCompleted.
- LocationCreated.
- EmployeeInvited.
- ServiceCreated.
- OnboardingStepCompleted.
- OnboardingCompleted.

Ces événements peuvent déclencher :

- Notifications.
- Emails.
- SMS.
- Mises à jour statistiques.
- Automatisations commerciales.
- Journaux d'audit.

Les événements doivent être traités sans créer de doublons.

---

# 30. TESTS ET QUALITÉ

Le système doit être couvert par des tests automatisés.

## 30.1 Tests d'inscription

- Création valide.
- Email déjà utilisé.
- Téléphone invalide.
- Mot de passe invalide.
- Données manquantes.
- Inscription répétée.

## 30.2 Tests de vérification

- Vérification valide.
- Jeton expiré.
- Jeton déjà utilisé.
- Code OTP invalide.
- Limite de tentatives dépassée.

## 30.3 Tests multi-tenant

- Isolation des entreprises.
- Protection des établissements.
- Protection des employés.
- Protection des services.
- Protection des abonnements.

## 30.4 Tests d'abonnement

- Formule gratuite.
- Formule payante.
- Essai disponible.
- Essai non éligible.
- Paiement réussi.
- Paiement échoué.
- Webhook répété.

## 30.5 Tests de reprise

- Interruption pendant l'inscription.
- Reconnexion.
- Reprise sur un autre appareil.
- Modification d'une étape précédente.
- Expiration d'une inscription.

## 30.6 Tests de finalisation

- Entreprise correctement configurée.
- Entreprise incomplète.
- Abonnement invalide.
- Vérification manquante.
- Activation répétée.

---

# 31. CRITÈRES D'ACCEPTATION

Le module sera considéré comme terminé lorsque les conditions suivantes seront satisfaites.

| ID      | Critère                                | Priorité |
| ------- | -------------------------------------- | -------- |
| ONB-001 | Création d'un compte utilisateur       | Critique |
| ONB-002 | Vérification email                     | Critique |
| ONB-003 | Vérification téléphonique configurable | Haute    |
| ONB-004 | Création d'une entreprise              | Critique |
| ONB-005 | Sélection du secteur                   | Haute    |
| ONB-006 | Configuration générale                 | Haute    |
| ONB-007 | Sélection d'une formule                | Critique |
| ONB-008 | Activation d'un essai                  | Haute    |
| ONB-009 | Paiement initial                       | Critique |
| ONB-010 | Création du premier établissement      | Critique |
| ONB-011 | Ajout des employés                     | Haute    |
| ONB-012 | Configuration des services             | Haute    |
| ONB-013 | Personnalisation                       | Moyenne  |
| ONB-014 | Sauvegarde automatique                 | Critique |
| ONB-015 | Reprise d'inscription                  | Critique |
| ONB-016 | Finalisation                           | Critique |
| ONB-017 | Protection multi-tenant                | Critique |
| ONB-018 | Gestion des inscriptions incomplètes   | Haute    |
| ONB-019 | Emails automatiques                    | Haute    |
| ONB-020 | Administration Super Admin             | Haute    |

---

# 32. ORDRE DE DÉVELOPPEMENT RECOMMANDÉ

Le développement doit suivre une progression logique.

### PHASE 1 — Fondations

- Architecture du module.
- Tables utilisateurs.
- Tables entreprises.
- Relations multi-tenant.
- Gestion des rôles.

### PHASE 2 — Inscription

- Page d'inscription.
- API d'inscription.
- Création utilisateur.
- Vérification email.
- Vérification téléphonique.

### PHASE 3 — Entreprise

- Création entreprise.
- Sélection du secteur.
- Configuration générale.
- Paramètres régionaux.

### PHASE 4 — Abonnements

- Affichage des formules.
- Sélection de formule.
- Gestion des essais.
- Intégration paiement.
- Activation abonnement.

### PHASE 5 — Configuration métier

- Création établissement.
- Ajout employés.
- Configuration services.
- Personnalisation.

### PHASE 6 — Finalisation

- Assistant de configuration.
- Sauvegarde automatique.
- Reprise de progression.
- Validation finale.
- Activation entreprise.

### PHASE 7 — Administration

- Tableau de bord Super Admin.
- Gestion des inscriptions.
- Gestion des abandons.
- Statistiques.
- Automatisations.

### PHASE 8 — Qualité

- Tests unitaires.
- Tests API.
- Tests multi-tenant.
- Tests de sécurité.
- Tests frontend.
- Tests de bout en bout.

---

# 33. DOCUMENTS DE RÉFÉRENCE ASSOCIÉS

Ce document doit rester cohérent avec les autres spécifications ServiceFlow.

| Document                                 | Dépendance              |
| ---------------------------------------- | ----------------------- |
| 01 — Project Overview                    | Vision générale         |
| 02 — Functional Specifications           | Fonctionnalités         |
| 03 — Modules Specifications              | Modules métier          |
| 08 — Database Schema                     | Structure des données   |
| 09 — Security and Permissions            | Sécurité et rôles       |
| 10 — API Specifications                  | Routes API              |
| 11 — Business Logic and Workflows        | Règles métier           |
| 12 — UI/UX Specifications                | Interfaces              |
| 13 — Testing and Quality Assurance       | Tests                   |
| 14 — Deployment and DevOps               | Déploiement             |
| 15 — Integrations and External Services  | Email, SMS, paiement    |
| 16 — Subscription and SaaS Billing       | Abonnements             |
| 17 — Super Admin and Platform Management | Administration centrale |

Les autres documents fonctionnels doivent également être respectés.

En cas de contradiction, les règles métier centrales et les documents spécialisés doivent être harmonisés avant le développement.

---

# 34. RÉSULTAT FINAL ATTENDU

À la fin du développement, ServiceFlow doit disposer d'un système d'inscription entièrement fonctionnel.

Une nouvelle entreprise doit pouvoir :

1. Visiter ServiceFlow.
2. Créer son compte.
3. Vérifier ses coordonnées.
4. Enregistrer son entreprise.
5. Sélectionner son secteur.
6. Choisir sa formule.
7. Activer son abonnement ou sa période d'essai.
8. Créer son établissement.
9. Ajouter ses employés.
10. Configurer ses services.
11. Personnaliser son environnement.
12. Finaliser son inscription.
13. Accéder à son tableau de bord.

L'ensemble du processus doit être sécurisé, fluide, évolutif et automatisé.

**OBJECTIF FINAL : permettre à une entreprise de passer de simple visiteur à entreprise cliente opérationnelle sur ServiceFlow, sans intervention manuelle obligatoire de l'équipe technique ou administrative.**

---

**FIN DU DOCUMENT 18**

**ONBOARDING_AND_COMPANY_REGISTRATION_SPECIFICATIONS — VERSION 1.0**

---

_(Fin du contenu source — ancien marqueur : FIN DU CONTENU SOURCE)_

Nous disposons maintenant de **18 grands documents de référence pour ServiceFlow**.

Le système d'inscription et d'activation des entreprises est désormais spécifié dans ses grandes dimensions fonctionnelles et techniques.

## Prochaine étape recommandée

Je recommande de préparer :
