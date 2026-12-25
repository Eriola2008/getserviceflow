# 15 — ADMINISTRATION, SETTINGS AND CONFIGURATION

> **Portée :** V2+ (paramétrage avancé) · paramètres de base de l'organisation inclus dès le V1
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. La 6ᵉ nomenclature de rôles présente dans la version originale de ce document (Company Owner/Administrator/Manager/Supervisor/Employee/Accountant/Technician/Custom Role) est remplacée par le RBAC unifié (Owner/Manager/Employee) défini dans 04_SECURITY_AND_PERMISSIONS.md. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 24 — ADMINISTRATION_SETTINGS_AND_CONFIGURATION_SPECIFICATIONS)_

Ce document définira précisément le système de configuration et de paramétrage de ServiceFlow.

Il couvrira notamment :

1. Paramètres généraux de l'entreprise.
2. Informations de l'entreprise.
3. Paramètres du compte.
4. Gestion des utilisateurs.
5. Gestion des rôles.
6. Gestion des permissions.
7. Paramètres régionaux.
8. Langues.
9. Devises.
10. Fuseaux horaires.
11. Paramètres de facturation.
12. Paramètres de numérotation.
13. Paramètres des notifications.
14. Personnalisation de l'interface.
15. Paramètres de sécurité.
16. Gestion des préférences.
17. Configuration des modules.
18. Paramètres du Super Admin.
19. Configuration globale de la plateforme.
20. Historique des modifications.

Ce document permettra de définir comment chaque entreprise pourra configurer ServiceFlow selon ses propres besoins, sans compromettre l'architecture commune du SaaS.

Nous passons donc au **document 24 de ServiceFlow**.

Ce document est particulièrement important : il définira comment chaque entreprise pourra adapter ServiceFlow à son fonctionnement, ses règles internes et ses préférences, tout en conservant une architecture SaaS centralisée, sécurisée et évolutive.

Je vais le structurer comme une véritable spécification fonctionnelle et technique destinée aux développeurs frontend, backend et aux futurs responsables techniques du projet.

**Nom du document :** Administration, Settings and Configuration Specifications  
**Numéro :** 24  
**Projet :** ServiceFlow  
**Type :** Spécifications fonctionnelles et techniques  
**Architecture :** SaaS Multi-Tenant  
**Frontend :** Progressive Web Application (PWA)  
**Backend :** Laravel  
**Base de données :** PostgreSQL  
**Interface :** Responsive Desktop, Tablet and Mobile  
**Statut :** Document de référence officiel  
**Version :** 1.0

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'ensemble des fonctionnalités, règles métier, mécanismes techniques et interfaces permettant de configurer et administrer ServiceFlow.

L'objectif est de permettre à chaque entreprise cliente de personnaliser son environnement de travail sans modifier le fonctionnement global de la plateforme.

Le système doit permettre de configurer :

- Les informations de l'entreprise.
- Les utilisateurs.
- Les rôles.
- Les permissions.
- Les préférences générales.
- Les paramètres régionaux.
- Les langues.
- Les devises.
- Les fuseaux horaires.
- La facturation.
- La numérotation des documents.
- Les notifications.
- L'apparence de l'interface.
- Les paramètres de sécurité.
- Les modules fonctionnels.
- Les préférences individuelles.
- Les paramètres globaux de la plateforme.

Le système doit être évolutif et permettre l'ajout de nouvelles options sans nécessiter une refonte de l'architecture.

# 2. PRINCIPES FONDAMENTAUX

L'architecture de configuration de ServiceFlow repose sur les principes suivants.

## 2.1 Architecture multi-tenant

Chaque entreprise dispose de son propre environnement de configuration.

Une entreprise ne peut jamais consulter ou modifier les paramètres d'une autre entreprise.

Chaque configuration liée à une entreprise doit être associée à son identifiant tenant.

## 2.2 Séparation des configurations

ServiceFlow doit distinguer quatre niveaux de configuration :

**Niveau 1 — Configuration globale**

Paramètres applicables à toute la plateforme.

Ils sont administrés exclusivement par le Super Admin.

**Niveau 2 — Configuration de l'entreprise**

Paramètres propres à une entreprise cliente.

Ils sont administrés par les utilisateurs disposant des permissions appropriées.

**Niveau 3 — Configuration des utilisateurs**

Préférences individuelles de chaque utilisateur.

**Niveau 4 — Configuration des modules**

Paramètres spécifiques aux différents modules fonctionnels de ServiceFlow.

## 2.3 Hiérarchie des configurations

Lorsqu'un paramètre peut être défini à plusieurs niveaux, l'ordre de priorité est :

1. Préférence individuelle, lorsqu'elle est autorisée.
2. Configuration du module ou de l'entreprise, selon le paramètre.
3. Configuration globale de la plateforme.
4. Valeur par défaut définie par ServiceFlow.

Certaines configurations sensibles ne peuvent pas être remplacées par les préférences individuelles.

Exemple : un administrateur peut imposer une politique de sécurité à tous les utilisateurs de son entreprise.

## 2.4 Configuration centralisée

Toutes les configurations doivent être accessibles depuis un espace centralisé.

Les différents modules doivent utiliser les mêmes services de configuration afin d'éviter les incohérences.

---

# 3. ARCHITECTURE DU MODULE SETTINGS

Le module Settings constitue le centre de configuration de ServiceFlow.

Il comprend les sections suivantes :

1. General Settings.
2. Company Information.
3. Account Settings.
4. User Management.
5. Roles and Permissions.
6. Regional Settings.
7. Language Settings.
8. Currency Settings.
9. Timezone Settings.
10. Billing Settings.
11. Numbering Settings.
12. Notification Settings.
13. Appearance Settings.
14. Security Settings.
15. Preferences.
16. Module Configuration.
17. Integration Settings.
18. Data Management.
19. Audit History.
20. Platform Settings.

Chaque section doit disposer de sa propre interface et de ses propres règles d'autorisation.

---

# 4. GENERAL SETTINGS

Cette section permet de gérer les paramètres généraux de l'entreprise.

## 4.1 Informations générales

Les champs disponibles sont :

- Nom de l'entreprise.
- Nom commercial.
- Description.
- Logo.
- Adresse principale.
- Adresse complémentaire.
- Ville.
- Région.
- Pays.
- Code postal.
- Adresse email professionnelle.
- Téléphone principal.
- Téléphone secondaire.
- Site web.
- Secteur d'activité.
- Taille de l'entreprise.
- Numéro d'immatriculation.
- Identifiant fiscal.

## 4.2 Paramètres opérationnels

L'entreprise peut définir :

- Ses jours ouvrables.
- Ses horaires de fonctionnement.
- Son heure d'ouverture.
- Son heure de fermeture.
- Ses jours de fermeture.
- Ses périodes de congés.
- Ses paramètres de disponibilité.
- Ses préférences opérationnelles.

Ces informations peuvent être utilisées par les modules de gestion des tâches, interventions, rendez-vous et ressources.

## 4.3 Gestion du logo

Le système doit permettre :

- L'importation d'un logo.
- Le remplacement du logo.
- La suppression du logo.
- L'affichage d'un aperçu.
- La vérification du format.
- La vérification de la taille du fichier.

Formats acceptés :

- PNG.
- JPG.
- JPEG.
- SVG, après validation et assainissement.

Le logo doit être utilisé dans les documents et interfaces autorisés.

---

# 5. ACCOUNT SETTINGS

Cette section permet de configurer le compte de l'entreprise et les informations relatives à son administration.

Fonctionnalités :

- Consultation des informations du compte.
- Modification des informations administratives.
- Consultation de l'identifiant de l'entreprise.
- Consultation du statut du compte.
- Consultation de la date de création.
- Consultation du plan d'abonnement.
- Consultation des limites du compte.
- Gestion des administrateurs.
- Gestion des sessions administratives.
- Demande de fermeture du compte.

Les opérations sensibles doivent nécessiter une confirmation supplémentaire.

La suppression définitive d'un compte ne doit jamais être exécutée sans vérification des autorisations et application des règles de conservation des données.

---

# 6. USER MANAGEMENT

Cette section permet de gérer les utilisateurs de chaque entreprise.

## 6.1 Liste des utilisateurs

Afficher :

- Nom complet.
- Adresse email.
- Téléphone.
- Rôle.
- Statut.
- Date d'inscription.
- Dernière connexion.
- Date de création.
- Statut d'invitation.

## 6.2 Actions disponibles

Selon les permissions :

- Ajouter un utilisateur.
- Modifier un utilisateur.
- Consulter un profil.
- Désactiver un utilisateur.
- Réactiver un utilisateur.
- Envoyer une invitation.
- Renvoyer une invitation.
- Révoquer une invitation.
- Modifier le rôle.
- Réinitialiser les accès selon les procédures autorisées.

## 6.3 Statuts des utilisateurs

Les statuts possibles sont :

- Active.
- Inactive.
- Pending Invitation.
- Suspended.
- Locked.

Chaque changement de statut doit être enregistré dans l'historique d'audit.

## 6.4 Limites d'utilisateurs

Le système doit vérifier les limites définies par le plan d'abonnement.

Lorsqu'une entreprise atteint sa limite :

- L'ajout d'un utilisateur supplémentaire est bloqué.
- Un message explicatif est affiché.
- Une invitation non activée ne doit pas être considérée comme un utilisateur actif, sauf règle commerciale contraire.
- Une possibilité de changement de formule peut être proposée.

---

# 7. ROLES AND PERMISSIONS

Cette section définit le système de contrôle des accès.

## 7.1 Rôles standards

ServiceFlow doit proposer les rôles suivants :

**1. Company Owner**

Propriétaire de l'entreprise.

**2. Company Administrator**

Administrateur général de l'entreprise.

**3. Manager**

Responsable d'équipe ou de département.

**4. Supervisor**

Superviseur opérationnel.

**5. Employee**

Employé disposant de permissions limitées.

**6. Accountant**

Responsable des opérations comptables autorisées.

**7. Technician**

Technicien intervenant dans les opérations de terrain.

**8. Custom Role**

Rôle personnalisé créé par un administrateur autorisé.

## 7.2 Gestion des rôles

Fonctionnalités :

- Créer un rôle.
- Modifier un rôle.
- Dupliquer un rôle.
- Désactiver un rôle.
- Attribuer des permissions.
- Affecter des utilisateurs.
- Consulter les utilisateurs associés.

## 7.3 Système de permissions

Les permissions doivent être organisées par module.

Exemples :

| Module        | Permissions                |
| ------------- | -------------------------- |
| Dashboard     | View                       |
| Users         | View, Create, Edit, Delete |
| Roles         | View, Create, Edit, Delete |
| Clients       | View, Create, Edit, Delete |
| Projects      | View, Create, Edit, Delete |
| Tasks         | View, Create, Edit, Delete |
| Invoices      | View, Create, Edit, Delete |
| Reports       | View, Export               |
| Settings      | View, Edit                 |
| Notifications | View, Manage               |
| Integrations  | View, Configure            |
| Audit Logs    | View, Export               |

Les permissions peuvent être affinées avec des restrictions supplémentaires :

- Accès à ses propres données.
- Accès aux données de son équipe.
- Accès à toutes les données de l'entreprise.
- Accès limité à certains départements.

## 7.4 Protection des rôles sensibles

Le système doit empêcher :

- La suppression du dernier administrateur actif.
- La modification non autorisée des permissions.
- L'attribution d'un rôle supérieur sans permission.
- La modification des rôles système protégés.

---

# 8. REGIONAL SETTINGS

Cette section permet d'adapter ServiceFlow aux particularités régionales de chaque entreprise.

Paramètres disponibles :

- Pays.
- Région.
- Langue par défaut.
- Format de date.
- Format d'heure.
- Premier jour de la semaine.
- Fuseau horaire.
- Format numérique.
- Séparateur décimal.
- Séparateur des milliers.
- Format d'adresse.
- Format du numéro de téléphone.

Exemples de formats de date :

- DD/MM/YYYY.
- MM/DD/YYYY.
- YYYY-MM-DD.

Le système doit stocker les dates et heures de manière cohérente en UTC lorsque cela est applicable, puis effectuer leur conversion à l'affichage.

---

# 9. LANGUAGE SETTINGS

ServiceFlow doit intégrer un système multilingue.

## 9.1 Langues initiales

Les langues initialement prévues sont :

- Français.
- Anglais.

L'architecture doit permettre d'ajouter ultérieurement :

- Espagnol.
- Portugais.
- Allemand.
- Arabe.
- Autres langues.

## 9.2 Configuration linguistique

L'entreprise peut définir :

- La langue par défaut.
- La langue préférée des utilisateurs.
- La langue des notifications.
- La langue des documents générés.

Chaque utilisateur peut sélectionner sa langue personnelle lorsque cette possibilité est autorisée.

## 9.3 Architecture technique

Le frontend doit utiliser des fichiers de traduction organisés par langue et par domaine fonctionnel.

Exemple :

resources/locales/fr/
resources/locales/en/

Les textes de l'interface ne doivent pas être codés directement dans les composants.

Les contenus métier personnalisables doivent être gérés séparément des traductions système.

---

# 10. CURRENCY SETTINGS

Cette section permet de configurer les devises utilisées dans l'entreprise.

## 10.1 Devise principale

Chaque entreprise doit disposer d'une devise de référence.

Exemples :

- EUR.
- USD.
- XOF.
- XAF.
- GBP.

## 10.2 Paramètres disponibles

- Devise principale.
- Code ISO 4217.
- Symbole monétaire.
- Position du symbole.
- Nombre de décimales.
- Format d'affichage.
- Gestion des devises secondaires.

## 10.3 Multi-devises

L'architecture doit permettre la gestion de transactions dans plusieurs devises.

Chaque transaction doit conserver :

- Sa devise d'origine.
- Son montant d'origine.
- Son taux de conversion applicable, si nécessaire.
- Sa date de conversion.
- Son montant converti.

Une modification de la devise principale ne doit pas modifier rétroactivement les transactions historiques.

---

# 11. TIMEZONE SETTINGS

Le système doit permettre à chaque entreprise de choisir son fuseau horaire.

Exemples :

- Africa/Porto-Novo.
- Africa/Dakar.
- Europe/Paris.
- Europe/London.
- America/New_York.

Le système doit utiliser les identifiants IANA des fuseaux horaires.

Règles :

1. Les événements doivent être stockés dans un format temporel cohérent.
2. L'affichage doit respecter le fuseau horaire sélectionné.
3. Les changements de fuseau horaire ne doivent pas modifier les événements historiques.
4. Les utilisateurs peuvent disposer d'un fuseau horaire individuel.
5. Les notifications doivent respecter le contexte temporel applicable.

---

# 12. BILLING SETTINGS

Cette section concerne la configuration de facturation de l'entreprise cliente.

Elle doit être reliée au module Subscription and SaaS Billing.

## 12.1 Informations de facturation

- Nom légal.
- Adresse de facturation.
- Pays.
- Identifiant fiscal.
- Email de facturation.
- Téléphone.
- Informations complémentaires.

## 12.2 Gestion des abonnements

Afficher :

- Formule actuelle.
- Statut de l'abonnement.
- Date de début.
- Date de renouvellement.
- Périodicité.
- Prix.
- Nombre d'utilisateurs autorisés.
- Limites fonctionnelles.
- Historique des paiements.

## 12.3 Gestion des moyens de paiement

Selon les prestataires intégrés :

- Consulter les moyens de paiement enregistrés.
- Ajouter un moyen de paiement.
- Remplacer un moyen de paiement.
- Supprimer un moyen de paiement lorsque cela est autorisé.

Les données sensibles des cartes bancaires ne doivent pas être stockées directement dans ServiceFlow.

## 12.4 Factures SaaS

L'entreprise doit pouvoir :

- Consulter ses factures d'abonnement.
- Télécharger ses factures.
- Consulter leur statut.
- Consulter les paiements associés.

La configuration de facturation ne doit pas être confondue avec la facturation commerciale des clients de l'entreprise.

---

# 13. NUMBERING SETTINGS

Cette section permet de personnaliser la numérotation automatique des documents.

Documents concernés :

- Devis.
- Factures.
- Avoirs.
- Bons de commande.
- Contrats.
- Tickets.
- Interventions.
- Réclamations.
- Projets.
- Autres documents générés.

## 13.1 Format de numérotation

Exemple :

INV-{YEAR}-{NUMBER}

Résultat :

INV-2026-00001.

Autres formats possibles :

- DEV-2026-00001.
- CMD-2026-00001.
- INT-2026-00001.

## 13.2 Paramètres configurables

- Préfixe.
- Suffixe.
- Nombre de chiffres.
- Année.
- Mois, si applicable.
- Compteur initial.
- Réinitialisation annuelle.
- Réinitialisation mensuelle.

## 13.3 Règles de sécurité

La génération des numéros doit être réalisée côté backend.

Les compteurs doivent être protégés contre les conflits de concurrence.

Un numéro déjà attribué à un document ne doit jamais être réutilisé.

Les modifications de configuration ne doivent pas modifier les numéros des documents existants.

---

# 14. NOTIFICATION SETTINGS

Cette section permet de gérer les préférences de communication.

## 14.1 Canaux disponibles

- Notifications internes.
- Email.
- SMS.
- WhatsApp.
- Notifications push PWA.

La disponibilité dépend des intégrations et du plan d'abonnement.

## 14.2 Types de notifications

Exemples :

- Nouvelle tâche.
- Nouvelle intervention.
- Nouveau client.
- Nouvelle facture.
- Paiement reçu.
- Paiement en retard.
- Échéance proche.
- Invitation utilisateur.
- Modification importante.
- Alerte de sécurité.
- Renouvellement d'abonnement.

## 14.3 Préférences

L'entreprise peut configurer :

- Les événements déclencheurs.
- Les destinataires.
- Les canaux.
- Les modèles de messages.
- Les notifications activées.
- Les notifications désactivées.
- Les règles de fréquence.

## 14.4 Préférences individuelles

Chaque utilisateur peut configurer ses préférences lorsque les règles de l'entreprise le permettent.

Les alertes critiques et de sécurité doivent respecter les règles obligatoires définies par la plateforme.

---

# 15. APPEARANCE SETTINGS

Cette section permet de personnaliser l'apparence de ServiceFlow.

## 15.1 Thèmes

Thèmes disponibles :

- Light Mode.
- Dark Mode.
- System Mode.

## 15.2 Personnalisation

Paramètres possibles :

- Couleur principale.
- Couleur secondaire.
- Logo.
- Icône de l'entreprise.
- Préférences d'affichage.
- Densité de l'interface.
- Taille d'affichage.
- Préférences du tableau de bord.

## 15.3 Personnalisation avancée

Les futures versions pourront proposer :

- Des thèmes personnalisés.
- Des tableaux de bord configurables.
- Des dispositions personnalisées.
- Des options de branding supplémentaires.

## 15.4 Protection visuelle

La personnalisation ne doit pas compromettre :

- La lisibilité.
- L'accessibilité.
- Le contraste.
- La cohérence visuelle.
- La compatibilité mobile.

---

# 16. SECURITY SETTINGS

Cette section permet à l'entreprise de gérer les paramètres de sécurité autorisés.

## 16.1 Authentification

Paramètres :

- Politique de mot de passe.
- Authentification multifacteur.
- Durée des sessions.
- Déconnexion automatique.
- Gestion des sessions actives.
- Notifications de connexion.

## 16.2 Politique de mot de passe

Possibilités :

- Longueur minimale.
- Exigences de complexité.
- Blocage des mots de passe compromis lorsque le service est disponible.
- Réinitialisation sécurisée.

Les mots de passe doivent être stockés sous forme de hachages sécurisés.

## 16.3 Sessions

Les administrateurs autorisés peuvent :

- Consulter les sessions actives.
- Révoquer une session.
- Révoquer les sessions d'un utilisateur.
- Consulter les connexions récentes.

## 16.4 Protection contre les accès non autorisés

Le système doit prévoir :

- Limitation des tentatives de connexion.
- Protection contre les attaques automatisées.
- Vérification des autorisations côté backend.
- Protection CSRF.
- Protection contre les injections.
- Validation des entrées.
- Journalisation des événements sensibles.

## 16.5 Paramètres non modifiables

Les paramètres de sécurité imposés par la plateforme ne peuvent pas être désactivés par une entreprise.

Le Super Admin conserve la maîtrise des politiques globales.

---

# 17. PREFERENCES SETTINGS

Cette section centralise les préférences de fonctionnement.

## 17.1 Préférences de l'entreprise

- Affichage des tableaux.
- Affichage des listes.
- Format des documents.
- Préférences de recherche.
- Préférences d'exportation.
- Préférences des rapports.
- Préférences des tableaux de bord.

## 17.2 Préférences individuelles

- Langue.
- Fuseau horaire.
- Thème.
- Notifications.
- Format d'affichage.
- Préférences du tableau de bord.
- Préférences de navigation.

Chaque préférence doit être enregistrée dans le profil utilisateur.

---

# 18. MODULE CONFIGURATION

Cette section permet de gérer les modules disponibles dans l'environnement de l'entreprise.

## 18.1 Activation des modules

Exemples :

- CRM.
- Client Management.
- Project Management.
- Task Management.
- Finance.
- Invoicing.
- Inventory.
- Human Resources.
- Reporting.
- Document Management.
- Maintenance.
- Intervention Management.

## 18.2 Règles d'activation

L'activation d'un module doit respecter :

1. La disponibilité du module sur la plateforme.
2. Les droits de l'entreprise.
3. Les limites du plan d'abonnement.
4. Les dépendances fonctionnelles.
5. Les permissions de l'utilisateur.

## 18.3 Dépendances

Un module peut nécessiter un autre module.

Exemple :

Le module de facturation peut dépendre du module de gestion des clients.

Le système doit vérifier ces dépendances avant toute activation ou désactivation.

## 18.4 Désactivation

La désactivation d'un module ne doit pas supprimer automatiquement ses données.

Les données historiques doivent rester protégées et accessibles selon les règles applicables.

---

# 19. INTEGRATION SETTINGS

Cette section permet de gérer les services externes connectés à ServiceFlow.

Intégrations envisagées :

- Services email.
- Passerelles SMS.
- WhatsApp Business.
- Prestataires de paiement.
- Stockage externe.
- Services de cartographie.
- Services de signature électronique.
- Outils comptables.
- Services d'authentification externes.

Fonctionnalités :

- Consulter les intégrations disponibles.
- Connecter un service.
- Modifier sa configuration.
- Tester la connexion.
- Désactiver une intégration.
- Consulter son statut.
- Consulter les erreurs.

Les clés API et secrets doivent être chiffrés et ne doivent jamais être exposés au frontend.

---

# 20. DATA MANAGEMENT

Cette section permet de gérer les données de l'entreprise.

Fonctionnalités :

- Exportation des données.
- Consultation des demandes d'exportation.
- Gestion des archives.
- Gestion des fichiers.
- Consultation des volumes de stockage.
- Consultation des limites de stockage.
- Gestion des politiques de conservation.

## 20.1 Exportation

Formats prévus :

- CSV.
- XLSX.
- PDF.
- JSON, lorsque nécessaire.

Les exportations doivent respecter les permissions de l'utilisateur.

## 20.2 Suppression

Toute suppression de données doit respecter :

- Les permissions.
- Les obligations légales.
- Les politiques de conservation.
- Les dépendances entre données.
- Les éventuelles obligations de facturation et d'audit.

Les suppressions sensibles doivent être tracées.

---

# 21. AUDIT HISTORY

Cette section constitue le journal des modifications de configuration.

## 21.1 Événements enregistrés

- Modification des informations de l'entreprise.
- Création d'un utilisateur.
- Désactivation d'un utilisateur.
- Modification d'un rôle.
- Modification d'une permission.
- Modification des paramètres de sécurité.
- Changement de devise.
- Changement de langue.
- Changement de fuseau horaire.
- Modification de la numérotation.
- Modification des notifications.
- Activation d'un module.
- Désactivation d'un module.
- Modification des intégrations.

## 21.2 Informations enregistrées

Chaque événement doit contenir :

- Identifiant.
- Tenant ID.
- Utilisateur responsable.
- Action.
- Type de configuration.
- Valeur précédente, lorsque cela est approprié.
- Nouvelle valeur, lorsque cela est approprié.
- Date et heure.
- Adresse IP, selon les règles de confidentialité applicables.
- User Agent, lorsque nécessaire.

## 21.3 Consultation

Les utilisateurs autorisés peuvent :

- Consulter l'historique.
- Filtrer par utilisateur.
- Filtrer par action.
- Filtrer par période.
- Consulter le détail d'une modification.
- Exporter les journaux selon leurs permissions.

Les journaux d'audit doivent être protégés contre les modifications non autorisées.

---

# 22. SUPER ADMIN SETTINGS

Le Super Admin dispose d'un espace de configuration global distinct des paramètres des entreprises.

## 22.1 Paramètres globaux

- Nom de la plateforme.
- Logo principal.
- Langues disponibles.
- Devises disponibles.
- Fuseaux horaires disponibles.
- Formats par défaut.
- Paramètres globaux de sécurité.
- Paramètres de maintenance.
- Paramètres de stockage.
- Paramètres de notifications.

## 22.2 Gestion des fonctionnalités

Le Super Admin peut :

- Activer un module globalement.
- Désactiver un module globalement.
- Définir les modules disponibles.
- Configurer les fonctionnalités expérimentales.
- Gérer les options réservées à certaines formules.

## 22.3 Gestion des entreprises

Le Super Admin peut consulter :

- Les configurations générales des entreprises.
- Les paramètres autorisés.
- Les abonnements.
- Les limites.
- Les statuts.
- Les informations opérationnelles nécessaires à l'administration.

Il ne doit pas pouvoir contourner arbitrairement les mécanismes de sécurité et de confidentialité des entreprises.

Toute intervention administrative sensible doit être autorisée et auditée.

---

# 23. INTERFACE UTILISATEUR — FRONTEND

Le module Settings doit être intégré dans l'interface principale de ServiceFlow.

## 23.1 Navigation

Menu principal :

Settings

Sous-menus :

1. General.
2. Company Information.
3. Account.
4. Users.
5. Roles & Permissions.
6. Regional Settings.
7. Languages.
8. Currencies.
9. Timezone.
10. Billing.
11. Numbering.
12. Notifications.
13. Appearance.
14. Security.
15. Preferences.
16. Modules.
17. Integrations.
18. Data Management.
19. Audit History.

Les paramètres du Super Admin disposent d'une navigation indépendante.

## 23.2 Structure des pages

Chaque page doit comprendre :

- Un titre.
- Une description.
- Une navigation secondaire si nécessaire.
- Des sections organisées.
- Des formulaires.
- Des boutons d'action.
- Des messages de confirmation.
- Des messages d'erreur.

## 23.3 Formulaires

Tous les formulaires doivent intégrer :

- Validation frontend.
- Validation backend.
- Messages d'erreur.
- Indication des champs obligatoires.
- Confirmation des opérations sensibles.
- Indication des modifications non enregistrées.

## 23.4 Responsive Design

L'interface doit être compatible avec :

- Ordinateurs.
- Tablettes.
- Smartphones.

Sur mobile, la navigation doit être simplifiée sans supprimer les fonctionnalités essentielles.

## 23.5 Expérience utilisateur

Le système doit prévoir :

- Sauvegarde explicite des modifications.
- Indicateur de chargement.
- Confirmation de réussite.
- Gestion des erreurs réseau.
- Protection contre les doubles soumissions.
- Affichage des valeurs actuelles.

---

# 24. ARCHITECTURE BACKEND — LARAVEL

Le backend doit être organisé de manière modulaire.

Structure indicative :

app/
Modules/
Settings/
Controllers/
Services/
Models/
Requests/
Resources/
Policies/
Actions/
Enums/
Events/
Listeners/

Les composants doivent respecter les responsabilités suivantes.

**Controllers**

Réception des requêtes HTTP.

**Services**

Gestion de la logique métier.

**Models**

Représentation des données.

**Requests**

Validation des entrées.

**Resources**

Transformation des réponses API.

**Policies**

Contrôle des autorisations.

**Actions**

Opérations métier spécialisées.

**Events**

Déclenchement des événements de configuration.

**Listeners**

Traitement des événements.

Les opérations importantes doivent être exécutées dans des transactions de base de données lorsque nécessaire.

---

# 25. STRUCTURE DE BASE DE DONNÉES

Les tables suivantes sont prévues pour le module.

Les conventions définitives doivent être harmonisées avec le document 21 consacré au modèle de données.

## 25.1 company_settings

Paramètres généraux des entreprises.

Champs :

- id.
- organization_id.
- setting_key.
- setting_value.
- setting_group.
- created_at.
- updated_at.

Contrainte :

UNIQUE(organization_id, setting_key).

## 25.2 company_profiles

Informations administratives des entreprises.

Champs :

- id.
- organization_id.
- legal_name.
- trade_name.
- description.
- logo_path.
- email.
- phone.
- website.
- address.
- city.
- region.
- country.
- postal_code.
- tax_identifier.
- registration_number.
- created_at.
- updated_at.

## 25.3 user_preferences

Préférences individuelles.

Champs :

- id.
- organization_id.
- user_id.
- preference_key.
- preference_value.
- created_at.
- updated_at.

Contrainte :

UNIQUE(user_id, preference_key).

## 25.4 company_roles

Rôles personnalisés des entreprises.

Champs :

- id.
- organization_id.
- name.
- slug.
- description.
- is_system.
- is_active.
- created_at.
- updated_at.

## 25.5 permissions

Référentiel des permissions.

Champs :

- id.
- name.
- slug.
- module.
- description.
- created_at.
- updated_at.

## 25.6 role_permissions

Association des rôles et permissions.

Champs :

- id.
- role_id.
- permission_id.
- created_at.

Contrainte d'unicité sur role_id et permission_id.

## 25.7 notification_preferences

Préférences de notification.

Champs :

- id.
- organization_id.
- user_id, nullable.
- event_type.
- channel.
- is_enabled.
- configuration.
- created_at.
- updated_at.

## 25.8 company_numbering_settings

Paramètres de numérotation.

Champs :

- id.
- organization_id.
- document_type.
- prefix.
- suffix.
- number_length.
- current_counter.
- reset_frequency.
- created_at.
- updated_at.

## 25.9 company_modules

Modules activés pour chaque entreprise.

Champs :

- id.
- organization_id.
- module_key.
- is_enabled.
- configuration.
- activated_at.
- deactivated_at.
- created_at.
- updated_at.

## 25.10 company_integrations

Intégrations externes.

Champs :

- id.
- organization_id.
- integration_key.
- provider.
- status.
- encrypted_configuration.
- connected_at.
- last_tested_at.
- created_at.
- updated_at.

## 25.11 settings_audit_logs

Historique des modifications.

Champs :

- id.
- organization_id.
- actor_id.
- action.
- setting_group.
- setting_key.
- old_value.
- new_value.
- ip_address.
- user_agent.
- created_at.

## 25.12 platform_settings

Paramètres globaux de la plateforme.

Champs :

- id.
- setting_key.
- setting_value.
- setting_group.
- is_public.
- created_at.
- updated_at.

Les tables doivent utiliser des contraintes d'intégrité appropriées, des index et des politiques de suppression cohérentes avec le modèle de données global.

Les types JSON doivent être réservés aux configurations réellement flexibles. Les données nécessitant des relations, des contraintes ou des recherches fréquentes doivent utiliser des colonnes structurées.

---

# 26. API ENDPOINTS

Les API doivent respecter les conventions définies dans le document 22.

Préfixe :

/api/v1/

## 26.1 General Settings

GET /api/v1/settings

GET /api/v1/settings/general

PUT /api/v1/settings/general

## 26.2 Company Information

GET /api/v1/settings/company

PUT /api/v1/settings/company

POST /api/v1/settings/company/logo

DELETE /api/v1/settings/company/logo

## 26.3 Users

GET /api/v1/settings/users

POST /api/v1/settings/users

GET /api/v1/settings/users/{id}

PUT /api/v1/settings/users/{id}

PATCH /api/v1/settings/users/{id}/status

## 26.4 Roles

GET /api/v1/settings/roles

POST /api/v1/settings/roles

GET /api/v1/settings/roles/{id}

PUT /api/v1/settings/roles/{id}

DELETE /api/v1/settings/roles/{id}

## 26.5 Permissions

GET /api/v1/settings/permissions

PUT /api/v1/settings/roles/{id}/permissions

## 26.6 Regional Settings

GET /api/v1/settings/regional

PUT /api/v1/settings/regional

## 26.7 Languages

GET /api/v1/settings/languages

PUT /api/v1/settings/languages

## 26.8 Currencies

GET /api/v1/settings/currencies

PUT /api/v1/settings/currencies

## 26.9 Timezones

GET /api/v1/settings/timezones

PUT /api/v1/settings/timezones

## 26.10 Billing

GET /api/v1/settings/billing

GET /api/v1/settings/billing/invoices

GET /api/v1/settings/billing/subscription

## 26.11 Numbering

GET /api/v1/settings/numbering

PUT /api/v1/settings/numbering/{type}

## 26.12 Notifications

GET /api/v1/settings/notifications

PUT /api/v1/settings/notifications

## 26.13 Appearance

GET /api/v1/settings/appearance

PUT /api/v1/settings/appearance

## 26.14 Security

GET /api/v1/settings/security

PUT /api/v1/settings/security

GET /api/v1/settings/security/sessions

DELETE /api/v1/settings/security/sessions/{id}

## 26.15 Modules

GET /api/v1/settings/modules

PUT /api/v1/settings/modules/{module}

## 26.16 Integrations

GET /api/v1/settings/integrations

POST /api/v1/settings/integrations

POST /api/v1/settings/integrations/{id}/test

DELETE /api/v1/settings/integrations/{id}

## 26.17 Audit History

GET /api/v1/settings/audit-logs

GET /api/v1/settings/audit-logs/{id}

## 26.18 Super Admin

GET /api/v1/platform/settings

PUT /api/v1/platform/settings

GET /api/v1/platform/modules

PUT /api/v1/platform/modules/{module}

Ces endpoints sont une nomenclature de référence. Les routes définitives devront être harmonisées avec les contrats du document 22.

---

# 27. SÉCURITÉ ET CONTRÔLE D'ACCÈS

Le module Settings doit respecter les règles du document 20.

Principes obligatoires :

1. Vérification du tenant sur chaque opération.
2. Vérification des permissions côté backend.
3. Validation stricte des données entrantes.
4. Protection contre les modifications non autorisées.
5. Chiffrement des secrets.
6. Protection des fichiers importés.
7. Journalisation des opérations sensibles.
8. Protection contre les accès inter-entreprises.
9. Gestion sécurisée des sessions.
10. Limitation des requêtes sensibles.

Le frontend ne doit jamais constituer l'unique mécanisme de sécurité.

Toute autorisation doit être vérifiée côté serveur.

---

# 28. PERFORMANCE ET CACHE

Les paramètres fréquemment utilisés doivent pouvoir être mis en cache.

Exemples :

- Informations de l'entreprise.
- Devise principale.
- Fuseau horaire.
- Langue.
- Thème.
- Modules activés.
- Permissions.

Le cache doit être isolé par tenant et invalidé après chaque modification pertinente.

Les données sensibles ne doivent pas être mises en cache sans protection appropriée.

Les paramètres doivent être chargés progressivement afin de ne pas ralentir le démarrage de la PWA.

---

# 29. GESTION DES ERREURS

Le système doit gérer les situations suivantes :

- Configuration invalide.
- Permission insuffisante.
- Paramètre inexistant.
- Conflit de modification.
- Entreprise introuvable.
- Module indisponible.
- Limite d'abonnement atteinte.
- Erreur de connexion externe.
- Échec de sauvegarde.
- Erreur réseau.
- Session expirée.

Les erreurs API doivent respecter le format de réponse défini dans le document 22.

Les messages destinés aux utilisateurs doivent être compréhensibles et ne doivent pas exposer les informations techniques sensibles.

---

# 30. TESTS ET VALIDATION

Le module doit faire l'objet de plusieurs catégories de tests.

## 30.1 Tests unitaires

- Modification des paramètres.
- Validation des configurations.
- Gestion des préférences.
- Gestion des rôles.
- Gestion des permissions.
- Gestion des numérotations.

## 30.2 Tests d'intégration

- Communication frontend/backend.
- Enregistrement des paramètres.
- Application des configurations.
- Gestion des modules.
- Synchronisation des préférences.
- Historisation des modifications.

## 30.3 Tests de sécurité

- Isolation multi-tenant.
- Contrôle des permissions.
- Protection des configurations sensibles.
- Accès aux sessions.
- Protection des intégrations.
- Tentatives de modification non autorisées.

## 30.4 Tests frontend

- Responsive design.
- Validation des formulaires.
- Gestion des erreurs.
- Navigation.
- Chargement des paramètres.
- Sauvegarde des préférences.

---

# 31. CRITÈRES D'ACCEPTATION

Le module Administration Settings and Configuration sera considéré comme fonctionnel lorsque :

1. Une entreprise peut modifier ses informations générales.
2. Une entreprise peut gérer ses utilisateurs.
3. Les administrateurs autorisés peuvent créer et gérer des rôles.
4. Les permissions sont correctement appliquées.
5. Les préférences linguistiques fonctionnent.
6. Les devises sont correctement configurées.
7. Les fuseaux horaires sont correctement appliqués.
8. Les paramètres de facturation sont accessibles.
9. La numérotation automatique fonctionne.
10. Les notifications peuvent être configurées.
11. L'apparence de l'interface peut être personnalisée.
12. Les paramètres de sécurité sont correctement appliqués.
13. Les modules peuvent être activés ou désactivés selon les autorisations.
14. Les intégrations peuvent être configurées.
15. Les modifications sont enregistrées dans l'historique.
16. Les paramètres globaux sont administrables par le Super Admin.
17. L'isolation multi-tenant est garantie.
18. L'interface fonctionne sur mobile, tablette et ordinateur.
19. Les API respectent les règles de sécurité.
20. Les tests automatisés essentiels sont validés.

---

# 32. ÉVOLUTIONS FUTURES

Les versions futures de ServiceFlow pourront intégrer :

- White Label avancé.
- Domaines personnalisés.
- Personnalisation avancée des emails.
- Constructeur de workflows.
- Automatisation des paramètres.
- Configuration avancée par département.
- Modèles de configuration prédéfinis.
- Importation et exportation des configurations.
- Gestion des politiques de conformité.
- Configuration avancée des tableaux de bord.
- Centre de gestion des fonctionnalités expérimentales.
- Gestion centralisée des environnements d'entreprise.

Ces fonctionnalités devront être ajoutées sans compromettre la compatibilité avec les configurations existantes.

---

# 33. CONCLUSION

Le module Administration Settings and Configuration constitue le centre de contrôle de l'environnement de chaque entreprise utilisant ServiceFlow.

Il doit permettre une personnalisation suffisamment flexible pour répondre aux besoins de différentes organisations, tout en garantissant :

- Une architecture multi-tenant sécurisée.
- Une configuration centralisée.
- Une gestion précise des permissions.
- Une expérience utilisateur cohérente.
- Une compatibilité avec les différents modules.
- Une évolutivité technique.
- Une administration globale maîtrisée.

La conception doit privilégier la modularité, la sécurité, la maintenabilité et la cohérence des données.

**Ce document constitue la référence fonctionnelle et technique officielle pour le développement du module Administration Settings and Configuration de ServiceFlow.**

FIN DU DOCUMENT 24.

---

# VALIDATION DU DOCUMENT 24

Nous avons maintenant défini les 33 sections du document 24.

Les éléments les plus importants sont :

- La séparation entre paramètres globaux, paramètres entreprise et préférences individuelles.
- La gestion centralisée des rôles et permissions.
- La personnalisation régionale et linguistique.
- La gestion des devises et fuseaux horaires.
- La numérotation automatique.
- La configuration des modules.
- L'administration du Super Admin.
- L'historique des modifications.
- La sécurité multi-tenant.

**Point technique important :** les tables et endpoints proposés devront être harmonisés avec les documents 21 et 22 pendant l'implémentation afin d'éviter les doublons dans la base de données et les API.

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant **24 grands documents de référence pour ServiceFlow**.

Je recommande de préparer le document suivant :
