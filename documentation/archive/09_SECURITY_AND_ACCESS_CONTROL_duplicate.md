# 20 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS

**Projet :** ServiceFlow  
**Catégorie :** Spécifications fonctionnelles et techniques  
**Architecture :** SaaS Multi-Tenant  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Type de document :** Security & Access Control Specifications  
**Numéro :** 20  
**Statut :** Document de référence  
**Priorité :** Critique

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'ensemble des règles, mécanismes, procédures et exigences techniques nécessaires pour assurer la sécurité de ServiceFlow.

Il constitue la référence officielle pour le développement, la configuration, l'exploitation et la maintenance des mécanismes de sécurité de la plateforme.

Les objectifs principaux sont :

1. Protéger les comptes utilisateurs.
2. Empêcher les accès non autorisés.
3. Garantir l'isolation des données entre entreprises.
4. Protéger les informations confidentielles.
5. Sécuriser les communications entre les composants.
6. Prévenir les attaques informatiques courantes.
7. Contrôler les actions sensibles.
8. Protéger les espaces administrateurs.
9. Garantir la traçabilité des opérations.
10. Assurer la disponibilité et l'intégrité des données.

La sécurité doit être appliquée à tous les niveaux de ServiceFlow.

# 2. PRINCIPES FONDAMENTAUX DE SÉCURITÉ

ServiceFlow doit respecter les principes suivants.

## 2.1. Security by Design

La sécurité doit être intégrée dès la conception de chaque fonctionnalité.

Aucune fonctionnalité ne doit être développée sans considérer ses implications en matière de sécurité.

## 2.2. Zero Trust

Aucun utilisateur, appareil, service ou système ne doit être considéré comme automatiquement fiable.

Chaque accès doit être vérifié.

## 2.3. Least Privilege

Chaque utilisateur doit disposer uniquement des permissions nécessaires à ses responsabilités.

## 2.4. Defense in Depth

Plusieurs mécanismes de protection doivent être combinés.

Exemples :

- Authentification.
- Autorisation.
- Validation des données.
- Protection des API.
- Isolation multi-tenant.
- Chiffrement.
- Journalisation.
- Surveillance.

## 2.5. Secure by Default

Les paramètres par défaut doivent privilégier la sécurité.

Exemples :

- Comptes non vérifiés limités.
- Sessions protégées.
- Permissions minimales.
- Accès refusé par défaut.
- API protégées par authentification.
- Fichiers privés par défaut.

# 3. ARCHITECTURE GLOBALE DE SÉCURITÉ

La sécurité de ServiceFlow sera organisée autour de plusieurs couches.

## 3.1. Couche utilisateur

Protection des comptes :

- Authentification.
- Vérification des emails.
- Gestion des mots de passe.
- Gestion des sessions.
- Vérification des connexions.
- Authentification multifacteur.

## 3.2. Couche application

Protection du backend Laravel :

- Middleware de sécurité.
- Validation des requêtes.
- Contrôle des permissions.
- Protection CSRF.
- Protection contre les injections.
- Gestion sécurisée des erreurs.

## 3.3. Couche API

Protection des échanges :

- Authentification des requêtes.
- Autorisation.
- Rate limiting.
- Validation des paramètres.
- Gestion des tokens.
- Contrôle des origines autorisées.

## 3.4. Couche multi-tenant

Protection des entreprises :

- Isolation des données.
- Vérification du tenant courant.
- Contrôle des accès interentreprises.
- Isolation des fichiers.
- Isolation des exports.
- Contrôle des relations entre ressources.

## 3.5. Couche infrastructure

Protection des serveurs :

- HTTPS.
- Pare-feu.
- Sécurisation du serveur.
- Gestion des accès SSH.
- Protection de la base de données.
- Sauvegardes.
- Surveillance.

# 4. AUTHENTIFICATION

## 4.1. Objectif

L'authentification permet de vérifier l'identité d'un utilisateur avant de lui donner accès à ServiceFlow.

## 4.2. Méthodes d'authentification

ServiceFlow doit prendre en charge :

1. Connexion par adresse email et mot de passe.
2. Déconnexion.
3. Vérification de l'adresse email.
4. Réinitialisation du mot de passe.
5. Authentification multifacteur.
6. Gestion des appareils connectés.
7. Déconnexion de toutes les sessions.
8. Vérification supplémentaire pour les opérations sensibles.

## 4.3. Page de connexion

La page de connexion doit comporter :

- Adresse email.
- Mot de passe.
- Bouton afficher/masquer le mot de passe.
- Option de maintien de session, si autorisée.
- Bouton de connexion.
- Lien mot de passe oublié.
- Gestion des erreurs.
- Protection contre les tentatives automatisées.

## 4.4. Vérification de l'adresse email

Lorsqu'un utilisateur crée son compte :

1. Un email de vérification est envoyé.
2. Un lien temporaire est généré.
3. L'utilisateur ouvre le lien.
4. Le système vérifie sa validité.
5. L'adresse email est marquée comme vérifiée.

Les liens doivent avoir une durée de validité limitée et ne pas pouvoir être réutilisés après validation.

## 4.5. Authentification multifacteur (MFA)

ServiceFlow doit proposer une authentification multifacteur.

Méthodes recommandées :

- Application d'authentification TOTP.
- Codes de récupération.
- Passkeys lorsque leur prise en charge est disponible.

La MFA doit être obligatoire pour :

- Les Super Admins.
- Les comptes administrateurs de la plateforme.
- Les opérations administratives particulièrement sensibles.

Les entreprises pourront imposer la MFA à leurs utilisateurs selon leur politique de sécurité.

# 5. GESTION DES MOTS DE PASSE

## 5.1. Politique des mots de passe

ServiceFlow doit appliquer une politique de mots de passe robuste.

Exigences :

- Minimum recommandé : 12 caractères.
- Autorisation des mots de passe longs.
- Acceptation des caractères spéciaux.
- Acceptation des espaces.
- Refus des mots de passe couramment compromis.
- Absence de stockage en clair.
- Protection contre les tentatives répétées.

La plateforme ne doit pas imposer des changements périodiques arbitraires sans indication de compromission ou autre justification de sécurité.

## 5.2. Stockage

Les mots de passe doivent être stockés exclusivement sous forme de hash sécurisé.

Technologie recommandée :

- Argon2id.

Laravel devra utiliser son système de hashage configuré pour cette méthode.

## 5.3. Réinitialisation

Le processus doit fonctionner ainsi :

1. L'utilisateur saisit son email.
2. Le système génère un token sécurisé.
3. Un email de réinitialisation est envoyé.
4. L'utilisateur ouvre le lien.
5. Le token est vérifié.
6. L'utilisateur définit un nouveau mot de passe.
7. Le token est invalidé.
8. Les sessions existantes sont révoquées selon la politique de sécurité.

Le message de confirmation doit rester générique afin de ne pas révéler l'existence d'un compte.

# 6. GESTION DES SESSIONS

## 6.1. Objectif

Contrôler les sessions actives et limiter les risques d'utilisation frauduleuse des comptes.

## 6.2. Informations de session

Le système peut enregistrer :

- Identifiant de session.
- Utilisateur.
- Date de connexion.
- Dernière activité.
- Adresse IP.
- Navigateur.
- Système d'exploitation.
- Type d'appareil.
- Localisation approximative lorsqu'elle est justifiée et autorisée.

## 6.3. Expiration

Les sessions doivent disposer :

- D'une expiration après inactivité.
- D'une durée de vie maximale.
- D'une invalidation lors de la déconnexion.
- D'une invalidation après changement critique du mot de passe lorsque cela est nécessaire.

## 6.4. Gestion des appareils

L'utilisateur doit pouvoir :

- Consulter ses sessions actives.
- Identifier ses appareils.
- Déconnecter une session.
- Déconnecter toutes les autres sessions.

## 6.5. Cookies

Les cookies de session doivent utiliser les protections suivantes :

- HttpOnly.
- Secure en production.
- SameSite adapté à l'architecture.
- Protection contre les accès JavaScript non autorisés.

Les tokens d'authentification ne doivent pas être conservés dans localStorage lorsqu'une architecture de session sécurisée par cookies est utilisée.

# 7. GESTION DES RÔLES ET PERMISSIONS (RBAC)

## 7.1. Objectif

Le système RBAC (Role-Based Access Control) permet de contrôler les fonctionnalités accessibles à chaque utilisateur.

## 7.2. Niveaux d'administration

ServiceFlow possède deux niveaux principaux d'administration.

### Niveau 1 : Super Admin

Administration centrale de toute la plateforme.

Permissions possibles :

- Consulter les entreprises.
- Gérer les comptes entreprises.
- Gérer les abonnements.
- Gérer les plans.
- Gérer les utilisateurs selon les autorisations.
- Consulter les journaux de sécurité.
- Gérer les paramètres globaux.
- Superviser les incidents.

### Niveau 2 : Administrateur d'entreprise

Administration limitée à son entreprise.

Permissions possibles :

- Gérer les utilisateurs de son entreprise.
- Gérer les rôles.
- Gérer les permissions.
- Configurer les modules.
- Consulter les journaux autorisés.
- Gérer les paramètres de l'entreprise.

Un administrateur d'entreprise ne doit jamais pouvoir administrer une autre entreprise.

## 7.3. Rôles métier

ServiceFlow doit prendre en charge les rôles métier définis dans les documents fonctionnels précédents.

Exemples :

- Administrateur.
- Manager.
- Responsable.
- Technicien.
- Agent.
- Commercial.
- Comptable.
- Gestionnaire de stock.
- Utilisateur standard.

La liste définitive doit être cohérente avec les modules de ServiceFlow.

## 7.4. Permissions granulaires

Chaque permission doit suivre une convention :

module.action

Exemples :

- customers.view
- customers.create
- customers.update
- customers.delete
- invoices.view
- invoices.create
- invoices.validate
- invoices.cancel
- users.manage
- reports.export
- settings.update

## 7.5. Actions autorisées

Les permissions doivent pouvoir distinguer :

- Consulter.
- Créer.
- Modifier.
- Supprimer.
- Valider.
- Annuler.
- Exporter.
- Imprimer.
- Approuver.
- Administrer.

## 7.6. Règles de sécurité RBAC

- Refus d'accès par défaut.
- Vérification des permissions côté serveur.
- Aucun contrôle basé uniquement sur l'interface frontend.
- Vérification des permissions à chaque requête sensible.
- Journalisation des modifications de rôles.
- Impossibilité pour un administrateur d'accorder des permissions supérieures à celles qu'il est autorisé à gérer.

## 7.7. Protection contre l'escalade de privilèges

Un utilisateur ne doit pas pouvoir :

- Modifier son propre rôle sans autorisation.
- S'attribuer des permissions supplémentaires.
- Modifier le rôle d'un administrateur supérieur.
- Accéder aux fonctions Super Admin.
- Modifier directement les identifiants de rôle dans une requête API pour obtenir des privilèges.

# 8. ISOLATION MULTI-TENANT

## 8.1. Objectif

C'est l'un des mécanismes de sécurité les plus importants de ServiceFlow.

Chaque entreprise doit disposer d'un espace de données strictement isolé.

Une entreprise ne doit jamais accéder aux informations d'une autre entreprise.

## 8.2. Identification du tenant

Chaque utilisateur professionnel doit être associé à une entreprise.

Le système doit déterminer automatiquement le tenant correspondant à l'utilisateur authentifié.

Le tenant ne doit jamais être considéré comme fiable simplement parce qu'il est fourni dans une requête frontend.

## 8.3. Isolation des données

Les tables contenant des ressources appartenant aux entreprises doivent disposer d'un tenant_id lorsque cela est nécessaire.

Exemples :

- Customers.
- Employees.
- Invoices.
- Quotes.
- Products.
- Services.
- Projects.
- Tasks.
- Expenses.
- Payments.
- Documents.
- Notifications.

## 8.4. Règles obligatoires

Toute requête concernant une ressource appartenant à une entreprise doit vérifier :

1. L'identité de l'utilisateur.
2. Son entreprise.
3. L'appartenance de la ressource à cette entreprise.
4. Ses permissions sur cette ressource.

## 8.5. Protection des relations

Une facture appartenant à l'entreprise A ne doit pas pouvoir être associée à un client appartenant à l'entreprise B.

Les relations entre ressources doivent vérifier la cohérence du tenant.

## 8.6. Isolation des fichiers

Les fichiers doivent être organisés selon une structure logique :

storage/tenants/{tenant_id}/documents/

L'accès doit passer par des mécanismes contrôlés.

Les fichiers privés ne doivent pas être accessibles directement par une URL publique permanente.

## 8.7. Isolation des exports

Les exports Excel, CSV et PDF doivent respecter les mêmes restrictions.

Un utilisateur ne doit exporter que les données auxquelles il est autorisé à accéder.

## 8.8. Tests multi-tenant obligatoires

Les développeurs doivent créer des tests vérifiant :

- L'impossibilité de consulter les données d'une autre entreprise.
- L'impossibilité de modifier une ressource étrangère.
- L'impossibilité de supprimer une ressource étrangère.
- L'impossibilité de créer des relations interentreprises non autorisées.
- L'isolation des fichiers.
- L'isolation des notifications.
- L'isolation des recherches.
- L'isolation des exports.

Aucune fonctionnalité ne peut être considérée comme terminée sans validation de ses règles multi-tenant.

# 9. SÉCURITÉ DES API

## 9.1. Authentification

Toutes les API privées doivent exiger une authentification valide.

Les API publiques doivent être limitées aux fonctionnalités explicitement prévues.

## 9.2. Protection des requêtes

Chaque requête doit être contrôlée :

- Authentification.
- Autorisation.
- Validation des paramètres.
- Vérification du tenant.
- Vérification des permissions.
- Limitation du débit lorsque nécessaire.

## 9.3. Rate Limiting

Des limites doivent être définies pour :

- Connexion.
- Réinitialisation de mot de passe.
- Inscription.
- Vérification email.
- API publiques.
- Envoi de notifications.
- Opérations sensibles.

Les limites doivent être configurables selon le type d'opération.

## 9.4. Protection des tokens

Les tokens doivent :

- Être générés de manière cryptographiquement sécurisée.
- Posséder une durée de validité appropriée.
- Être révocables.
- Avoir des permissions limitées.
- Ne jamais apparaître dans les journaux.

## 9.5. CORS

Les origines autorisées doivent être explicitement configurées.

Les origines génériques ne doivent pas être autorisées en production pour les API authentifiées.

## 9.6. Versionnement

Les API doivent utiliser un système de versionnement.

Exemple :

/api/v1/

Toute évolution importante doit préserver la compatibilité lorsque cela est nécessaire.

# 10. PROTECTION CONTRE LES ATTAQUES COURANTES

ServiceFlow doit intégrer les protections recommandées contre les principales catégories d'attaques.

## 10.1. SQL Injection

Protection :

- Utilisation de l'ORM Eloquent.
- Requêtes paramétrées.
- Validation des entrées.
- Interdiction de construire des requêtes SQL à partir de données utilisateur non sécurisées.

## 10.2. Cross-Site Scripting (XSS)

Protection :

- Échappement des sorties HTML.
- Nettoyage approprié des contenus HTML autorisés.
- Validation des données.
- Politique CSP adaptée.
- Éviter l'injection de HTML non fiable.

## 10.3. Cross-Site Request Forgery (CSRF)

Protection :

- Middleware CSRF Laravel.
- Tokens CSRF.
- Cookies SameSite.
- Vérification des requêtes sensibles.

## 10.4. Broken Access Control

Protection :

- Middleware.
- Policies Laravel.
- Gates.
- Permissions granulaires.
- Contrôles côté backend.

## 10.5. Brute Force

Protection :

- Rate limiting.
- Temporisation progressive.
- Détection des tentatives anormales.
- Alertes de sécurité.
- MFA.

## 10.6. Session Hijacking

Protection :

- Cookies sécurisés.
- HTTPS obligatoire.
- Rotation des identifiants de session.
- Expiration des sessions.
- Révocation des sessions suspectes.

## 10.7. Server-Side Request Forgery (SSRF)

Protection :

- Validation des destinations externes.
- Blocage des adresses internes non autorisées.
- Restrictions sur les protocoles.
- Contrôle des redirections.
- Liste d'autorisation des destinations lorsque nécessaire.

## 10.8. Mass Assignment

Protection :

- Définition explicite des champs modifiables.
- Validation des données.
- Utilisation contrôlée de fillable et guarded dans Laravel.

Les utilisateurs ne doivent jamais pouvoir modifier directement des champs sensibles comme :

- tenant_id.
- role_id.
- is_super_admin.
- subscription_status.
- account_status.

## 10.9. Security Headers

Configurer notamment :

- Strict-Transport-Security.
- X-Content-Type-Options.
- Content-Security-Policy.
- Referrer-Policy.
- Permissions-Policy.
- Protection contre l'intégration non autorisée dans des frames.

La configuration doit tenir compte des besoins de la PWA.

# 11. PROTECTION DES DONNÉES PERSONNELLES

## 11.1. Objectif

ServiceFlow doit protéger les informations personnelles des utilisateurs, clients, employés et autres personnes enregistrées dans la plateforme.

## 11.2. Classification des données

Les données doivent être classées en plusieurs catégories.

### Données publiques

Informations explicitement destinées à être publiques.

### Données internes

Informations utilisées dans le fonctionnement normal d'une entreprise.

### Données confidentielles

Informations commerciales, financières et administratives.

### Données sensibles

Informations personnelles nécessitant des protections renforcées.

## 11.3. Minimisation

ServiceFlow ne doit collecter que les informations nécessaires au fonctionnement des services.

## 11.4. Conservation

Des politiques de conservation doivent être définies pour :

- Comptes utilisateurs.
- Documents.
- Journaux.
- Données financières.
- Informations clients.
- Données supprimées.

## 11.5. Droits des personnes

La plateforme doit prévoir les mécanismes nécessaires pour gérer les demandes applicables :

- Accès aux données.
- Rectification.
- Suppression lorsque légalement possible.
- Export.
- Opposition lorsque applicable.
- Limitation du traitement lorsque applicable.

Les obligations exactes dépendront des juridictions concernées.

## 11.6. Suppression des comptes

La suppression d'un compte doit respecter les obligations légales de conservation et les dépendances métier.

Les données financières devant être conservées légalement ne doivent pas être supprimées automatiquement.

# 12. CHIFFREMENT DES DONNÉES

## 12.1. Chiffrement en transit

Toutes les communications sensibles doivent utiliser HTTPS/TLS.

Cela concerne :

- Navigateur vers serveur.
- PWA vers API.
- Serveur vers services externes.
- Communications entre services.

## 12.2. Chiffrement au repos

Les disques et volumes de stockage doivent bénéficier d'un chiffrement approprié.

Les sauvegardes doivent également être chiffrées.

## 12.3. Chiffrement applicatif

Certaines données particulièrement confidentielles peuvent nécessiter un chiffrement applicatif supplémentaire.

Laravel Encryption peut être utilisé pour les informations nécessitant une protection de ce type.

## 12.4. Gestion des clés

Les clés doivent :

- Être protégées.
- Être stockées hors du dépôt de code.
- Être accessibles uniquement aux composants autorisés.
- Faire l'objet d'une procédure de rotation.
- Disposer d'une procédure de sauvegarde et de récupération sécurisée.

# 13. GESTION DES SECRETS ET CLÉS API

## 13.1. Secrets concernés

Exemples :

- APP_KEY.
- Identifiants de base de données.
- Clés API de paiement.
- Clés SMTP.
- Clés SMS.
- Identifiants WhatsApp.
- Clés de stockage cloud.
- Secrets OAuth.
- Clés de signature.

## 13.2. Règles obligatoires

- Aucun secret dans Git.
- Aucun secret dans le frontend.
- Aucun secret dans les fichiers publics.
- Aucun secret dans les journaux.
- Aucun partage de secrets entre environnements sans justification.

## 13.3. Environnements

Les secrets doivent être séparés entre :

- Développement.
- Test.
- Préproduction.
- Production.

## 13.4. Rotation

Une procédure doit permettre de renouveler les secrets compromis ou arrivés à échéance.

# 14. SÉCURITÉ DES FICHIERS

## 14.1. Types de fichiers

ServiceFlow peut gérer :

- PDF.
- Images.
- Documents bureautiques.
- Fichiers CSV.
- Fichiers Excel.
- Pièces jointes.
- Documents commerciaux.

## 14.2. Validation

Chaque fichier doit faire l'objet de vérifications :

- Taille maximale.
- Extension autorisée.
- Type MIME réel.
- Signature du fichier lorsque pertinent.
- Nom de fichier sécurisé.

## 14.3. Stockage

Les fichiers privés doivent être conservés dans un stockage non public.

L'accès doit être effectué par une route sécurisée ou une URL temporaire à durée limitée.

## 14.4. Antivirus

Les fichiers entrants doivent pouvoir être analysés par un système antivirus.

Les fichiers présentant un risque doivent être isolés jusqu'à validation.

## 14.5. Téléchargement

Avant chaque téléchargement, le système doit vérifier :

- L'identité.
- Le tenant.
- Les permissions.
- L'appartenance du document.

## 14.6. Protection des noms

Les noms originaux ne doivent pas être utilisés directement comme chemins de stockage.

Les noms internes doivent être générés de manière sécurisée.

# 15. JOURNALISATION DES ACTIVITÉS

## 15.1. Objectif

ServiceFlow doit conserver une trace des opérations importantes effectuées dans la plateforme.

## 15.2. Événements à journaliser

### Authentification

- Connexion réussie.
- Connexion échouée.
- Déconnexion.
- Réinitialisation du mot de passe.
- Activation MFA.
- Désactivation MFA.

### Utilisateurs

- Création.
- Modification.
- Désactivation.
- Suppression.

### Permissions

- Création d'un rôle.
- Modification d'un rôle.
- Attribution d'une permission.
- Retrait d'une permission.

### Opérations métier sensibles

- Validation d'une facture.
- Annulation d'une facture.
- Modification financière importante.
- Suppression d'un document.
- Export de données confidentielles.

### Administration

- Modification des paramètres.
- Suspension d'une entreprise.
- Changement d'abonnement.
- Intervention du Super Admin.

## 15.3. Informations enregistrées

Chaque événement doit contenir :

- Identifiant.
- Utilisateur.
- Tenant concerné.
- Type d'événement.
- Action.
- Ressource concernée.
- Date et heure.
- Adresse IP lorsque nécessaire.
- User-Agent lorsque nécessaire.
- Résultat.
- Métadonnées pertinentes.

## 15.4. Protection des journaux

Les journaux doivent être protégés contre les modifications non autorisées.

Les utilisateurs standards ne doivent pas pouvoir modifier ou supprimer les traces d'audit.

Les secrets, mots de passe et tokens ne doivent jamais être enregistrés.

# 16. AUDIT DES ACTIONS SENSIBLES

Les opérations particulièrement importantes doivent faire l'objet d'un audit renforcé.

Exemples :

- Changement du propriétaire d'une entreprise.
- Attribution de droits administratifs.
- Modification des paramètres de sécurité.
- Export massif de données.
- Suppression de données importantes.
- Modification des paramètres de facturation.
- Intervention du Super Admin.

Pour ces opérations, ServiceFlow doit pouvoir demander une confirmation supplémentaire.

Les événements d'audit doivent être conservés selon une politique définie.

# 17. GESTION DES CONNEXIONS SUSPECTES

## 17.1. Détection

ServiceFlow doit identifier les comportements inhabituels.

Exemples :

- Nombre important de tentatives échouées.
- Connexion depuis un nouvel appareil.
- Multiplication des connexions inhabituelles.
- Tentatives d'accès non autorisées.
- Activité API anormale.

## 17.2. Alertes

Le système peut déclencher :

- Notification dans ServiceFlow.
- Email de sécurité.
- Alerte administrateur.
- Événement dans le journal d'audit.

## 17.3. Mesures automatiques

Selon le niveau de risque :

- Demande de vérification supplémentaire.
- Révocation d'une session.
- Suspension temporaire des tentatives.
- Réinitialisation obligatoire du mot de passe après confirmation d'une compromission.

Les mesures doivent éviter les blocages abusifs et permettre une procédure de récupération sécurisée.

# 18. PROTECTION DES COMPTES ADMINISTRATEURS

Les administrateurs disposent de privilèges importants.

Leurs comptes doivent bénéficier de protections renforcées.

Exigences :

- MFA obligatoire pour les administrateurs centraux.
- MFA configurable ou obligatoire pour les administrateurs d'entreprise.
- Sessions protégées.
- Journalisation renforcée.
- Vérification supplémentaire des actions critiques.
- Alertes de connexion inhabituelle.
- Contrôle des modifications de permissions.

Un compte administrateur ne doit pas être partagé entre plusieurs personnes.

# 19. SÉCURITÉ DU SUPER ADMIN

## 19.1. Séparation des privilèges

Le Super Admin doit disposer d'un espace d'administration centralisé distinct des espaces entreprises.

## 19.2. Authentification renforcée

Exigences :

- MFA obligatoire.
- Sessions à durée limitée.
- Réauthentification pour les opérations critiques.
- Surveillance des connexions.
- Journalisation complète des actions sensibles.

## 19.3. Accès aux données entreprises

Le Super Admin ne doit pas disposer d'un accès libre et permanent aux données métier de toutes les entreprises.

Les interventions nécessitant un accès aux données doivent être encadrées.

## 19.4. Mode d'assistance

ServiceFlow peut prévoir un mécanisme d'assistance administrative.

Ce mécanisme doit :

- Être réservé aux personnes autorisées.
- Définir l'entreprise concernée.
- Définir la raison de l'intervention.
- Limiter les permissions accordées.
- Avoir une durée limitée.
- Enregistrer les actions effectuées.
- Permettre la révocation immédiate.

## 19.5. Protection contre les abus

Les opérations du Super Admin doivent être traçables.

Les modifications critiques doivent être auditables et, lorsque nécessaire, soumises à une validation supplémentaire.

# 20. SAUVEGARDES ET RESTAURATION

## 20.1. Objectif

Garantir la disponibilité et la récupération des données en cas d'incident.

## 20.2. Types de sauvegardes

ServiceFlow doit prévoir :

- Sauvegardes complètes de la base de données.
- Sauvegardes incrémentales lorsque disponibles.
- Sauvegardes des fichiers.
- Sauvegardes de configuration nécessaires à la restauration.

## 20.3. Fréquence

Politique initiale recommandée :

- Sauvegarde quotidienne complète.
- Sauvegardes supplémentaires selon la criticité.
- Protection des journaux nécessaires à la restauration.
- Conservation selon une politique définie.

La fréquence définitive doit être déterminée selon les objectifs RPO et RTO.

## 20.4. Protection

Les sauvegardes doivent :

- Être chiffrées.
- Être stockées dans un emplacement séparé.
- Être protégées contre les suppressions non autorisées.
- Disposer de contrôles d'intégrité.
- Être accessibles uniquement aux personnes autorisées.

## 20.5. Tests de restauration

Les sauvegardes doivent être régulièrement testées.

Une sauvegarde non testée ne doit pas être considérée comme une garantie de restauration.

## 20.6. Restauration

La procédure doit définir :

- L'identification du problème.
- Le choix du point de restauration.
- La validation de l'intégrité.
- La restauration de la base.
- La restauration des fichiers.
- Les vérifications fonctionnelles.
- La remise en service.

# 21. GESTION DES INCIDENTS DE SÉCURITÉ

## 21.1. Types d'incidents

Exemples :

- Compte compromis.
- Accès non autorisé.
- Fuite de données.
- Attaque sur les API.
- Compromission d'un serveur.
- Exposition accidentelle de fichiers.
- Perte ou compromission de clés.

## 21.2. Classification

Les incidents seront classés en quatre niveaux.

### Niveau 1 : Faible

Incident limité sans impact significatif identifié.

### Niveau 2 : Modéré

Incident nécessitant une intervention technique.

### Niveau 3 : Élevé

Incident affectant des comptes, des données ou des services importants.

### Niveau 4 : Critique

Incident susceptible de compromettre plusieurs entreprises ou l'ensemble de la plateforme.

## 21.3. Procédure

Chaque incident doit suivre un processus :

1. Détection.
2. Enregistrement.
3. Classification.
4. Investigation.
5. Containment.
6. Éradication.
7. Récupération.
8. Vérification.
9. Rapport.
10. Mesures préventives.

## 21.4. Notifications

Les responsables concernés doivent être informés selon la gravité.

En cas de violation de données personnelles, les obligations légales de notification doivent être respectées dans les juridictions applicables.

## 21.5. Rapport d'incident

Chaque incident important doit produire un rapport contenant :

- Date.
- Nature.
- Origine identifiée ou supposée.
- Systèmes concernés.
- Entreprises concernées.
- Impact.
- Mesures prises.
- Résultat.
- Actions correctives.

# 22. SÉCURITÉ SPÉCIFIQUE À LA PWA

La Progressive Web Application doit respecter des exigences spécifiques.

## 22.1. Service Worker

Le Service Worker doit :

- Utiliser HTTPS.
- Contrôler les ressources mises en cache.
- Éviter la conservation de données sensibles dans le cache.
- Supprimer les caches obsolètes.
- Gérer correctement les mises à jour.

## 22.2. Mode hors ligne

Les données sensibles ne doivent pas être conservées sans protection sur les appareils.

Les opérations hors ligne doivent être synchronisées après vérification de l'identité, des permissions et de la validité des données.

Une opération sensible ne doit pas être considérée comme autorisée uniquement parce qu'elle a été enregistrée hors ligne.

## 22.3. Notifications push

Les abonnements push doivent être associés à des utilisateurs et appareils autorisés.

Les notifications ne doivent pas exposer inutilement des informations confidentielles.

## 22.4. Protection locale

La PWA doit éviter de stocker :

- Mots de passe.
- Secrets API.
- Tokens sensibles persistants.
- Données financières confidentielles non nécessaires.

# 23. SÉCURITÉ DE LA BASE DE DONNÉES

La base de données doit être protégée contre les accès non autorisés.

Exigences :

- Identifiants dédiés.
- Privilèges minimums.
- Accès réseau limité.
- Connexions chiffrées lorsque nécessaire.
- Sauvegardes sécurisées.
- Journalisation appropriée.
- Gestion des migrations contrôlée.

Les comptes utilisés par l'application ne doivent pas disposer de privilèges administratifs complets sur le serveur de base de données.

# 24. SÉCURITÉ DU CODE SOURCE

Le développement doit respecter des pratiques sécurisées.

Exigences :

- Revue de code.
- Analyse des dépendances.
- Mises à jour de sécurité.
- Détection des secrets exposés.
- Analyse statique lorsque pertinente.
- Tests automatisés.
- Protection des branches principales.

Aucune vulnérabilité critique connue ne doit être laissée sans traitement avant une mise en production.

# 25. SÉCURITÉ DES DÉPENDANCES

Les dépendances Laravel, PHP, JavaScript et autres composants doivent être surveillées.

Outils possibles :

- Composer Audit.
- npm audit.
- Dependabot.
- GitHub Security Advisories.

Les dépendances inutilisées doivent être supprimées.

Les versions utilisées doivent être compatibles avec les exigences de sécurité du projet.

# 26. SURVEILLANCE ET MONITORING

ServiceFlow doit disposer d'une surveillance technique et sécuritaire.

Éléments à surveiller :

- Tentatives de connexion anormales.
- Erreurs API répétées.
- Activité administrateur.
- Consommation inhabituelle des ressources.
- Accès refusés.
- Échecs des sauvegardes.
- Erreurs applicatives.
- Modifications de configuration.
- Activités inhabituelles des comptes.

Les alertes doivent être dirigées vers les responsables concernés.

# 27. GESTION DES ENVIRONNEMENTS

Les environnements doivent être séparés :

- Local.
- Développement.
- Test.
- Préproduction.
- Production.

Les données réelles de production ne doivent pas être copiées dans les environnements de développement sans procédure de protection et d'anonymisation appropriée.

Les clés, bases de données et configurations doivent être distinctes.

# 28. CONTRÔLE DES ACCÈS AUX FONCTIONNALITÉS

Chaque module de ServiceFlow doit respecter les règles de permissions.

Exemples :

| Module     | Permission        | Contrôle                        |
| ---------- | ----------------- | ------------------------------- |
| Clients    | customers.view    | Consulter les clients autorisés |
| Clients    | customers.create  | Créer un client                 |
| Factures   | invoices.create   | Créer une facture               |
| Factures   | invoices.validate | Valider une facture             |
| Employés   | employees.manage  | Gérer les employés              |
| Stock      | inventory.update  | Modifier le stock               |
| Rapports   | reports.export    | Exporter les rapports           |
| Paramètres | settings.update   | Modifier les paramètres         |

La visibilité d'un menu ne constitue jamais une autorisation de sécurité.

Le backend doit systématiquement vérifier les droits.

# 29. EXIGENCES TECHNIQUES LARAVEL

Laravel devra utiliser les composants adaptés à la sécurité.

Technologies et mécanismes recommandés :

| Fonction                | Solution                                             |
| ----------------------- | ---------------------------------------------------- |
| Authentification        | Laravel Fortify ou mécanisme équivalent              |
| API Authentication      | Laravel Sanctum                                      |
| Hashage                 | Argon2id                                             |
| Autorisations           | Policies et Gates                                    |
| RBAC                    | Spatie Laravel Permission ou solution équivalente    |
| Validation              | Laravel Form Requests                                |
| Protection CSRF         | Middleware Laravel                                   |
| Sessions                | Laravel Session                                      |
| Limitation des requêtes | Laravel Rate Limiting                                |
| Chiffrement             | Laravel Encryption                                   |
| Journalisation          | Laravel Logging                                      |
| Audit                   | Système d'audit dédié                                |
| File uploads            | Validation Laravel                                   |
| Gestion des secrets     | Variables d'environnement et gestionnaire de secrets |

Le choix des packages devra tenir compte de leur maintenance, de leur compatibilité et de leur sécurité.

# 30. ARCHITECTURE LOGICIELLE DE SÉCURITÉ

Le backend devra intégrer des composants dédiés.

Structure indicative :

app/
Security/
Authentication/
Authorization/
Tenant/
Audit/
Monitoring/
IncidentManagement/
Encryption/

app/
Http/
Middleware/
Authenticate.php
EnsureTenant.php
CheckPermission.php
SecurityHeaders.php

app/
Policies/

app/
Services/
SecurityService.php
SessionSecurityService.php
AuditService.php
TenantSecurityService.php

Cette organisation est indicative et pourra être adaptée à l'architecture Laravel retenue.

# 31. STRUCTURE DES TABLES DE SÉCURITÉ

Les principales tables à prévoir sont :

## users

Gestion des utilisateurs.

## roles

Gestion des rôles.

## permissions

Gestion des permissions.

## model_has_roles

Association entre utilisateurs et rôles.

## role_has_permissions

Association entre rôles et permissions.

## user_sessions

Gestion des sessions suivies par l'application, lorsque nécessaire.

## personal_access_tokens

Gestion des tokens API Sanctum.

## audit_logs

Journalisation des actions.

## login_attempts

Suivi des tentatives de connexion.

## security_events

Enregistrement des événements de sécurité.

## user_mfa_methods

Gestion des méthodes MFA.

## user_recovery_codes

Gestion des codes de récupération.

## security_incidents

Gestion des incidents.

## api_keys

Gestion des clés API applicatives, si cette fonctionnalité est nécessaire.

## trusted_devices

Gestion des appareils reconnus, si cette fonctionnalité est activée.

Les tables concernées devront respecter les règles de séparation des tenants.

Les informations secrètes et les données d'authentification devront être protégées selon leur niveau de sensibilité.

# 32. MATRICE DES RESPONSABILITÉS

| Fonction                                 | Utilisateur       | Admin entreprise  | Super Admin             |
| ---------------------------------------- | ----------------- | ----------------- | ----------------------- |
| Modifier son profil                      | Oui               | Oui               | Oui                     |
| Changer son mot de passe                 | Oui               | Oui               | Oui                     |
| Consulter ses sessions                   | Oui               | Oui               | Oui                     |
| Gérer les utilisateurs de son entreprise | Non               | Oui               | Selon autorisation      |
| Gérer les rôles de son entreprise        | Non               | Oui               | Selon autorisation      |
| Consulter les données de son entreprise  | Selon permissions | Selon permissions | Selon autorisation      |
| Gérer les abonnements                    | Non               | Selon permissions | Oui                     |
| Gérer les entreprises                    | Non               | Non               | Oui                     |
| Gérer les paramètres globaux             | Non               | Non               | Oui                     |
| Consulter les audits globaux             | Non               | Non               | Oui, selon autorisation |

Cette matrice constitue une base. Les permissions granulaires restent prioritaires.

# 33. EXIGENCES DE TEST DE SÉCURITÉ

Avant chaque mise en production importante, les tests suivants doivent être effectués.

## 33.1. Tests d'authentification

- Connexion valide.
- Connexion invalide.
- Réinitialisation du mot de passe.
- Vérification email.
- MFA.
- Expiration de session.
- Révocation de session.

## 33.2. Tests RBAC

- Accès autorisé.
- Accès refusé.
- Modification de rôle.
- Escalade de privilèges.
- Permissions manquantes.
- Permissions révoquées.

## 33.3. Tests multi-tenant

- Accès entre entreprises.
- Modification entre entreprises.
- Suppression entre entreprises.
- Export entre entreprises.
- Téléchargement de fichiers entre entreprises.
- Relations entre ressources de tenants différents.

## 33.4. Tests API

- API sans authentification.
- Token invalide.
- Token expiré.
- Permissions insuffisantes.
- Rate limiting.
- Paramètres invalides.

## 33.5. Tests de sécurité applicative

- XSS.
- CSRF.
- SQL Injection.
- Mass Assignment.
- SSRF.
- Upload de fichiers non autorisés.
- Accès direct à des ressources privées.

## 33.6. Tests de restauration

- Restauration de la base.
- Restauration des fichiers.
- Vérification des données.
- Vérification de l'intégrité.

# 34. POLITIQUE DE GESTION DES VULNÉRABILITÉS

Chaque vulnérabilité identifiée doit être enregistrée et classée.

Classification recommandée :

| Niveau   | Priorité de traitement             |
| -------- | ---------------------------------- |
| Critique | Immédiate                          |
| Élevée   | Très urgente                       |
| Moyenne  | Planifiée rapidement               |
| Faible   | Selon le calendrier de maintenance |

Les délais exacts devront être définis dans les procédures opérationnelles.

Les vulnérabilités critiques doivent être corrigées ou faire l'objet de mesures de mitigation avant toute mise en production.

# 35. CONFORMITÉ ET RÉFÉRENTIELS

La conception de la sécurité de ServiceFlow devra s'inspirer des référentiels suivants :

- OWASP Top 10.
- OWASP Application Security Verification Standard (ASVS).
- OWASP API Security Top 10.
- ISO/IEC 27001.
- ISO/IEC 27002.
- Principes du RGPD lorsque celui-ci est applicable.

La conformité réglementaire dépendra des pays dans lesquels ServiceFlow sera exploité et des catégories de données traitées.

# 36. CRITÈRES D'ACCEPTATION

Le système de sécurité sera considéré comme suffisamment implémenté lorsque les conditions suivantes seront satisfaites :

1. Les utilisateurs peuvent s'authentifier de manière sécurisée.
2. Les mots de passe sont correctement hashés.
3. Les sessions sont protégées.
4. Les rôles et permissions sont opérationnels.
5. Les permissions sont vérifiées côté backend.
6. Les données des entreprises sont isolées.
7. Les API privées sont protégées.
8. Les attaques courantes disposent de protections adaptées.
9. Les données sensibles sont protégées.
10. Les fichiers privés sont sécurisés.
11. Les activités sensibles sont journalisées.
12. Les comptes administrateurs disposent de protections renforcées.
13. Le Super Admin est protégé.
14. Les sauvegardes sont sécurisées.
15. Les restaurations ont été testées.
16. Les incidents disposent d'une procédure de traitement.
17. Les tests de sécurité sont automatisés autant que possible.
18. Aucune vulnérabilité critique connue ne reste sans traitement avant le lancement.

# 37. RÈGLES NON NÉGOCIABLES

Les règles suivantes doivent être respectées pendant toute la durée de vie de ServiceFlow.

**RÈGLE 1 :** Aucun utilisateur ne doit accéder aux données d'une autre entreprise sans autorisation explicite et encadrée.

**RÈGLE 2 :** Aucune permission ne doit être accordée uniquement par le frontend.

**RÈGLE 3 :** Aucun mot de passe ne doit être stocké en clair.

**RÈGLE 4 :** Aucun secret ne doit être exposé dans le code frontend.

**RÈGLE 5 :** Toutes les API privées doivent être protégées.

**RÈGLE 6 :** Toutes les ressources sensibles doivent vérifier leur appartenance au tenant.

**RÈGLE 7 :** Toutes les actions administratives critiques doivent être traçables.

**RÈGLE 8 :** Les fichiers confidentiels ne doivent pas être publiquement accessibles.

**RÈGLE 9 :** Les comptes Super Admin doivent bénéficier d'une authentification renforcée.

**RÈGLE 10 :** Les sauvegardes doivent être protégées et testées.

**RÈGLE 11 :** Les opérations sensibles doivent respecter le principe du moindre privilège.

**RÈGLE 12 :** Aucune fonctionnalité ne doit contourner les contrôles de sécurité centraux.

# 38. CONCLUSION

La sécurité constitue un élément fondamental de l'architecture de ServiceFlow.

En tant que plateforme SaaS multi-tenant, ServiceFlow doit garantir la confidentialité des informations de chaque entreprise, l'intégrité des opérations et la protection des comptes utilisateurs.

Ce document établit les exigences de référence pour tous les développements liés à la sécurité.

Toute nouvelle fonctionnalité devra respecter les règles définies ici.

Toute modification importante de l'architecture de sécurité devra être documentée et validée avant son intégration.

**FIN DU DOCUMENT 20 — SECURITY_AND_ACCESS_CONTROL_SPECIFICATIONS**

**Projet : ServiceFlow**

---

# État d'avancement de ServiceFlow

Nous avons maintenant défini **20 grands documents de référence**.

Le document 20 complète un ensemble particulièrement important : l'architecture, les modules métier, les abonnements, les notifications, l'inscription des entreprises et maintenant la sécurité.

## Prochaine étape recommandée

Je recommande de préparer :
