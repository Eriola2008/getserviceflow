# 08 — TESTING AND QUALITY ASSURANCE

> **Portée :** MVP V1 (transversal, obligatoire)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Aucune correction de nommage nécessaire ; document peu affecté par les contradictions identifiées. Stack de test à utiliser : Pest (backend). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 13 — TESTING_AND_QUALITY_ASSURANCE)_

## ServiceFlow — Stratégie complète de tests et d'assurance qualité

**Version :** 1.0  
**Statut :** Spécification de référence  
**Projet :** ServiceFlow  
**Architecture :** Laravel + PWA  
**Type d'application :** SaaS multi-tenant  
**Objectif :** Garantir la fiabilité, la sécurité, les performances et la qualité de ServiceFlow avant et après sa mise en production.

---

# 1. OBJECTIFS ET PRINCIPES GÉNÉRAUX

## 1.1 Objectifs

La stratégie de tests de ServiceFlow doit permettre de :

- Détecter les erreurs avant leur mise en production.
- Vérifier le bon fonctionnement de chaque module.
- Garantir la cohérence des données.
- Empêcher les accès non autorisés.
- Garantir l'isolation des entreprises (multi-tenant).
- Vérifier les paiements et les remboursements.
- Garantir une expérience utilisateur cohérente.
- Vérifier le fonctionnement de la PWA.
- Prévenir les régressions lors des mises à jour.
- Maintenir des performances satisfaisantes.

## 1.2 Principes fondamentaux

Tous les tests doivent respecter les principes suivants :

1. Chaque fonctionnalité importante doit disposer de tests.
2. Les tests doivent être reproductibles.
3. Les tests doivent utiliser des données contrôlées.
4. Les tests doivent être indépendants les uns des autres.
5. Les tests doivent pouvoir être exécutés automatiquement.
6. Les tests de sécurité doivent être prioritaires.
7. Les fonctionnalités critiques doivent être testées avant leur validation.
8. Aucun test ne doit dépendre directement de données de production.

## 1.3 Pyramide des tests

ServiceFlow utilisera trois niveaux principaux.

| Niveau | Type                | Objectif                                    |
| ------ | ------------------- | ------------------------------------------- |
| 1      | Tests unitaires     | Vérifier les fonctions individuelles        |
| 2      | Tests d'intégration | Vérifier les interactions entre composants  |
| 3      | Tests End-to-End    | Vérifier les parcours complets utilisateurs |

Les tests unitaires seront les plus nombreux.

Les tests End-to-End seront réservés aux parcours métier importants.

---

# 2. ENVIRONNEMENTS DE TEST

Trois environnements seront utilisés.

## 2.1 Environnement local

Utilisé par les développeurs.

Caractéristiques :

- Base de données de développement.
- Données fictives.
- Services de paiement simulés.
- Emails interceptés.
- Tests exécutables localement.

## 2.2 Environnement de staging

Utilisé pour les validations avant production.

Il devra reproduire autant que possible l'environnement de production.

Caractéristiques :

- Configuration proche de la production.
- Base de données indépendante.
- Services externes en mode test.
- Tests complets des API.
- Tests PWA.
- Tests de sécurité.
- Tests de performance.

## 2.3 Environnement de production

Les tests en production seront limités aux vérifications non destructives.

Exemples :

- Vérification de disponibilité.
- Vérification des pages principales.
- Vérification des API publiques.
- Vérification du système de paiement avec des opérations contrôlées.
- Vérification des tâches programmées.

Aucune donnée réelle ne devra être supprimée ou modifiée dans le cadre d'un test automatisé.

---

# 3. STRATÉGIE DE TESTS BACKEND LARAVEL

## 3.1 Technologies recommandées

| Technologie         | Utilisation                     |
| ------------------- | ------------------------------- |
| PHPUnit             | Tests unitaires et fonctionnels |
| Laravel Testing     | Tests du framework              |
| Laravel Factories   | Génération de données           |
| Laravel Seeders     | Préparation des données         |
| Mockery             | Simulation des dépendances      |
| Laravel Pint        | Vérification du formatage       |
| PHPStan ou Larastan | Analyse statique PHP            |

## 3.2 Tests unitaires

Chaque service métier important devra être testé indépendamment.

Les éléments concernés :

- Services métier.
- Calculs financiers.
- Calculs de taxes.
- Calculs de remises.
- Gestion des disponibilités.
- Gestion des statuts.
- Génération des références.
- Vérification des permissions.
- Gestion des échéances.
- Gestion des notifications.

### Exemples de tests

**Gestion des rendez-vous**

- Un rendez-vous valide peut être créé.
- Un rendez-vous sans date est refusé.
- Un rendez-vous avec une durée invalide est refusé.
- Un rendez-vous ne peut pas être réservé dans un créneau indisponible.
- Un rendez-vous annulé conserve son historique.

**Gestion des devis**

- Un devis peut être créé avec plusieurs lignes.
- Le total est correctement calculé.
- Les remises sont correctement appliquées.
- Un devis accepté ne doit pas être modifié sans procédure autorisée.
- Un devis expiré ne doit pas être accepté.

**Gestion des factures**

- Une facture est correctement générée.
- Le montant total correspond aux lignes.
- Le solde restant est correctement calculé.
- Une facture payée ne peut pas être payée une deuxième fois.

## 3.3 Tests des modèles Eloquent

Chaque modèle important devra faire l'objet de tests concernant :

- Ses relations.
- Ses attributs.
- Ses casts.
- Ses règles de validation.
- Ses contraintes.
- Ses comportements spécifiques.

Exemple :

Pour le modèle Appointment :

- Relation avec Customer.
- Relation avec Service.
- Relation avec Employee.
- Relation avec Company.
- Relation avec Invoice, si applicable.

## 3.4 Tests des événements et listeners

Vérifier :

- L'émission des événements.
- L'exécution des listeners.
- La bonne transmission des données.
- L'absence de déclenchements multiples non désirés.

Exemple :

Lorsqu'un rendez-vous est confirmé :

1. Le statut est mis à jour.
2. L'événement correspondant est déclenché.
3. La notification est programmée.
4. L'historique est enregistré.

---

# 4. TESTS DES API

Les API constituent une partie essentielle de ServiceFlow.

Chaque route définie dans le document 05 — API_SPECIFICATIONS devra être testée.

## 4.1 Tests des méthodes HTTP

Les méthodes suivantes seront couvertes :

- GET
- POST
- PUT
- PATCH
- DELETE

Pour chaque route, vérifier :

- La méthode HTTP autorisée.
- Le code HTTP retourné.
- La structure de la réponse.
- Les données retournées.
- Les validations.
- Les erreurs.
- Les permissions.
- Les effets sur la base de données.

## 4.2 Tests des codes HTTP

| Code HTTP | Situation                             |
| --------- | ------------------------------------- |
| 200       | Requête réussie                       |
| 201       | Ressource créée                       |
| 204       | Suppression ou opération sans contenu |
| 400       | Requête incorrecte                    |
| 401       | Non authentifié                       |
| 403       | Accès interdit                        |
| 404       | Ressource inexistante ou inaccessible |
| 409       | Conflit métier                        |
| 422       | Erreur de validation                  |
| 429       | Limite de requêtes dépassée           |
| 500       | Erreur serveur                        |

Les réponses devront respecter une structure cohérente.

## 4.3 Tests de validation

Exemples :

Pour la création d'un client :

- Nom obligatoire.
- Email au format valide.
- Téléphone conforme aux règles définies.
- Entreprise obligatoire lorsque le contexte l'exige.
- Vérification des doublons selon les règles métier.

Pour la création d'un rendez-vous :

- Client valide.
- Service existant.
- Employé autorisé.
- Date valide.
- Créneau disponible.
- Durée conforme au service.

Pour la création d'un service (Phase 6) :

- Nom obligatoire.
- Prix par défaut et taux de TVA numériques, ≥ 0.
- Devise au format ISO 4217 (code à 3 lettres), pré-remplie depuis `organizations.currency`.
- Durée estimée en minutes, entier > 0.
- Aucune colonne catégorie/habilitation acceptée en V1 (reportées V2, `06_BUSINESS_LOGIC.md` §6.1).

Pour la création d'un contrat (Phase 6) :

- Client valide, appartenant à l'organisation active.
- Service **actif** existant (un service désactivé doit être rejeté, `06_BUSINESS_LOGIC.md` §6.4).
- Prix contractuel et taux de TVA numériques, ≥ 0, indépendants du catalogue au moment de l'enregistrement.
- Devise au format ISO 4217, pré-remplie depuis la devise du service ; aucune conversion automatique si l'utilisateur la modifie (`06_BUSINESS_LOGIC.md` §6.5).
- `recurrence_rule` strictement conforme à la structure attendue pour la `frequency` choisie — aucune clé additionnelle acceptée, rejet sinon (`06_BUSINESS_LOGIC.md` §6.7).
- `days_of_week` (hebdomadaire) : valeurs comprises entre 1 et 7, non vide, sans doublon.
- `day_of_month` (mensuel) : valeur comprise entre 1 et 31 ; vérifier la génération au dernier jour du mois pour un mois ne comportant pas ce jour.
- Cohérence des dates : `contract_schedules.start_date` ≥ `contracts.start_date` ; `contract_schedules.end_date` (si définie) ≤ `contracts.end_date` (si définie) et ≥ `start_date`.
- Transition de statut refusée si l'utilisateur est `employee`, ou si le statut courant est terminal (`ended`/`cancelled`).

## 4.4 Tests de pagination et filtrage

Vérifier :

- Pagination correcte.
- Nombre total de résultats.
- Filtrage par statut.
- Recherche par mot-clé.
- Tri ascendant et descendant.
- Combinaison de plusieurs filtres.
- Absence de fuite de données entre entreprises.

---

# 5. TESTS D'INTÉGRATION

Les tests d'intégration vérifieront les interactions entre plusieurs composants.

## 5.1 Modules concernés

| Module           | Intégrations à tester                                        |
| ---------------- | ------------------------------------------------------------ |
| Authentification | Utilisateurs, sessions, permissions                          |
| Entreprises      | Utilisateurs, abonnements, paramètres                        |
| Clients          | Contrats, rendez-vous (Phase 7), factures                    |
| Services         | Contrats                                                     |
| Contrats         | Clients, services, planning (génération différée en Phase 7) |
| Rendez-vous      | Clients, employés, notifications                             |
| Devis `[V2]`     | Clients, services, factures                                  |
| Factures         | Paiements, remboursements                                    |
| Paiements        | Factures, transactions                                       |
| Notifications    | Rendez-vous, factures                                        |
| Abonnements      | Entreprises, paiements                                       |
| Rapports         | Factures, paiements, rendez-vous                             |

## 5.2 Scénario d'intégration principal (périmètre V1 — correction Phase 6, point C)

> Ce scénario reprend exactement le parcours de bout en bout défini en `01_MVP_SPECIFICATIONS.md` §1. Il **ne comporte aucune étape devis** (V2, hors périmètre, `01_MVP_SPECIFICATIONS.md` §3) et aucun paiement en ligne (exclu du V1) — seul le suivi manuel du statut de paiement d'une facture existe. Chaque étape est annotée de la phase `IMPLEMENTATION_ROADMAP.md` dont elle dépend ; les étapes des phases non encore livrées ne sont pas testables avant leur implémentation.

Le scénario suivant devra être entièrement validé, phase par phase, au fur et à mesure de leur implémentation :

1. Une entreprise crée son compte et configure son organisation (Phase 3).
2. Elle ajoute un collaborateur (Phase 5).
3. Elle enregistre un client (Phase 4).
4. Elle crée un service dans son catalogue (Phase 6).
5. Elle crée un contrat pour ce client : tarification contractuelle éventuellement différente du prix catalogue (`06_BUSINESS_LOGIC.md` §6.5), règle de récurrence (Phase 6).
6. Une intervention est générée depuis la règle de récurrence et programmée ; un ou plusieurs employés y sont affectés (Phase 7).
7. L'intervention est réalisée ; son statut passe à `completed` (Phase 7).
8. Une checklist est remplie et un rapport est soumis avec photos (Phase 8).
9. Une facture est enregistrée pour l'intervention, avec suivi manuel de son statut de paiement — aucun encaissement en ligne (Phase 9, `03_DATABASE_SCHEMA.md` §8).
10. Les statistiques du tableau de bord sont actualisées.

Résultat attendu : toutes les données doivent être cohérentes entre les modules.

## 5.3 Scénarios Phase 8 (Checklists et rapports — décisions explicites du 2026-12-15, absents de la documentation source)

- Une checklist est créée par owner/manager, rejetée pour un employee.
- Un rapport ne peut pas être soumis tant que l'intervention n'est pas `completed`.
- Un employee ne peut soumettre un rapport que pour une intervention qui lui est assignée ; un owner/manager peut le faire pour toute intervention `completed` de l'organisation.
- `checklist_answers` est rejeté si : un élément est manquant, un élément est en trop, un élément appartient à une autre checklist ou à une autre organisation, un doublon existe, une valeur n'est pas strictement booléenne.
- Un rapport soumis ne peut être modifié ni supprimé par aucune route (y compris owner) — toute tentative doit échouer avant même d'atteindre une quelconque Action de mutation.
- Une correction crée un second rapport distinct, relié au premier via `corrects_report_id` ; le premier reste inchangé et consultable.
- La désactivation d'une checklist après soumission d'un rapport ne rend pas ce rapport illisible (relecture via `checklist_snapshot`, jamais `checklist_items` en direct).
- Une photo déposée en Phase 7.1 (sans rapport) reste valide et consultable après l'implémentation de la Phase 8.
- Isolation multi-tenant : échec en absence de contexte, identifiant direct d'une autre organisation introuvable, Policy refusant l'accès croisé, FK composite rejetant un `checklist_id`/`appointment_report_id` d'une autre organisation même en contournant la validation applicative.

---

# 6. TESTS DES PERMISSIONS ET DU MULTI-TENANT

**Cette catégorie constitue une priorité absolue pour ServiceFlow.**

ServiceFlow étant un SaaS multi-tenant, aucune entreprise ne doit pouvoir accéder aux données d'une autre entreprise sans autorisation explicite prévue par le système.

## 6.1 Tests d'isolation des entreprises

Créer deux entreprises fictives :

- Company A.
- Company B.

Créer des utilisateurs et des ressources propres à chacune.

Vérifier les situations suivantes :

| Test                                  | Résultat attendu          |
| ------------------------------------- | ------------------------- |
| A consulte ses clients                | Autorisé                  |
| A consulte les clients de B           | Refusé                    |
| A modifie un rendez-vous de B         | Refusé                    |
| A supprime une facture de B           | Refusé                    |
| A consulte les paiements de B         | Refusé                    |
| A exporte les données de B            | Refusé                    |
| A recherche un client appartenant à B | Aucun résultat accessible |

Ces contrôles devront être effectués au niveau backend, indépendamment de l'interface frontend.

## 6.2 Tests des rôles

Les rôles définis dans le document 04 — SECURITY_AND_PERMISSIONS devront être testés.

Pour chaque rôle :

- Accès aux pages.
- Accès aux API.
- Consultation des données.
- Création des ressources.
- Modification des ressources.
- Suppression des ressources.
- Accès aux paramètres.
- Accès aux données financières.

## 6.3 Tests d'élévation de privilèges

Vérifier qu'un utilisateur ne peut pas :

- Modifier son propre rôle sans autorisation.
- S'attribuer des permissions supplémentaires.
- Modifier l'identifiant de son entreprise.
- Accéder aux fonctions réservées aux administrateurs.
- Contourner les contrôles en modifiant les requêtes API.

## 6.4 Tests des accès indirects

Une attention particulière sera accordée aux relations entre ressources.

Exemple :

Un utilisateur de Company A ne doit pas pouvoir accéder à une facture de Company B en passant par :

- L'identifiant du client.
- L'identifiant du rendez-vous.
- L'identifiant du devis.
- L'identifiant de la facture.
- L'identifiant du paiement.

Tous les chemins d'accès devront respecter l'isolation multi-tenant.

---

# 7. TESTS DES PAIEMENTS ET REMBOURSEMENTS

Les opérations financières nécessitent des tests particulièrement rigoureux.

## 7.1 Tests de paiement

Vérifier :

- Paiement réussi.
- Paiement refusé.
- Paiement en attente.
- Paiement partiel.
- Paiement complet.
- Paiement en double.
- Paiement avec montant incorrect.
- Paiement associé à une mauvaise facture.
- Paiement interrompu.

## 7.2 Tests des remboursements

Vérifier :

- Remboursement total.
- Remboursement partiel.
- Remboursement supérieur au montant payé.
- Remboursement répété.
- Remboursement d'une transaction inexistante.
- Remboursement non autorisé.
- Remboursement en attente.
- Échec du remboursement.

## 7.3 Tests des webhooks

Les webhooks des prestataires de paiement devront être testés.

Vérifier :

1. Signature du webhook.
2. Authenticité de la notification.
3. Correspondance de la transaction.
4. Correspondance du montant.
5. Correspondance de la devise.
6. Traitement des événements répétés.
7. Gestion des événements reçus dans le désordre.
8. Enregistrement de l'historique.

## 7.4 Idempotence

Une même notification de paiement reçue plusieurs fois ne doit jamais créer plusieurs paiements.

Chaque événement financier devra être traité de manière idempotente.

## 7.5 Tests de cohérence financière

Exemple :

Une facture de 100 000 FCFA reçoit :

- Premier paiement : 40 000 FCFA.
- Deuxième paiement : 30 000 FCFA.

Résultat attendu :

| Élément       |             Montant |
| ------------- | ------------------: |
| Total facture |        100 000 FCFA |
| Total payé    |         70 000 FCFA |
| Solde restant |         30 000 FCFA |
| Statut        | Partiellement payée |

Après un troisième paiement de 30 000 FCFA :

- Total payé : 100 000 FCFA.
- Solde restant : 0 FCFA.
- Statut : Payée.

Les calculs devront utiliser des valeurs décimales adaptées aux montants financiers, jamais des calculs en virgule flottante imprécis.

---

# 8. TESTS DE SÉCURITÉ

## 8.1 Authentification

Vérifier :

- Connexion avec identifiants valides.
- Refus des identifiants incorrects.
- Déconnexion.
- Expiration des sessions.
- Réinitialisation du mot de passe.
- Vérification de l'adresse email.
- Protection contre les tentatives répétées.
- Gestion des comptes désactivés.

## 8.2 Protection contre les vulnérabilités

Les tests devront couvrir les risques suivants :

| Vulnérabilité         | Vérification                         |
| --------------------- | ------------------------------------ |
| SQL Injection         | Protection des requêtes              |
| XSS                   | Échappement des contenus             |
| CSRF                  | Protection des formulaires concernés |
| IDOR                  | Contrôle des accès aux ressources    |
| Broken Access Control | Respect des permissions              |
| Mass Assignment       | Protection des champs sensibles      |
| Session Hijacking     | Sécurité des sessions                |
| Brute Force           | Limitation des tentatives            |
| SSRF                  | Contrôle des requêtes externes       |
| File Upload           | Validation des fichiers              |

## 8.3 Tests des fichiers

Vérifier :

- Types de fichiers autorisés.
- Taille maximale.
- Nom des fichiers.
- Contrôle du contenu réel.
- Stockage sécurisé.
- Contrôle des accès.
- Protection contre les fichiers malveillants.
- Suppression sécurisée.

## 8.4 Tests de confidentialité

Vérifier :

- Protection des informations personnelles.
- Protection des informations financières.
- Absence de données sensibles dans les logs.
- Contrôle des exports.
- Contrôle des téléchargements.
- Respect des permissions de consultation.

## 8.5 Audit de sécurité

Avant la production :

- Vérification des dépendances PHP.
- Vérification des dépendances JavaScript.
- Analyse statique du code.
- Vérification des configurations serveur.
- Vérification des variables d'environnement.
- Contrôle des permissions de stockage.
- Vérification HTTPS.
- Vérification des sauvegardes.

---

# 9. TESTS FRONTEND

## 9.1 Technologies recommandées

Pour le frontend, les outils suivants sont recommandés :

| Technologie     | Utilisation                           |
| --------------- | ------------------------------------- |
| Vitest          | Tests unitaires JavaScript/TypeScript |
| Testing Library | Tests des composants                  |
| Playwright      | Tests End-to-End                      |
| ESLint          | Analyse du code                       |
| TypeScript      | Contrôle des types                    |

Le choix définitif des outils devra rester cohérent avec le framework frontend retenu dans le document 07.

## 9.2 Tests des composants

Les composants réutilisables devront être testés :

- Boutons.
- Modales.
- Formulaires.
- Tableaux.
- Menus.
- Notifications.
- Sélecteurs de dates.
- Filtres.
- Pagination.
- Cartes statistiques.
- Composants de chargement.

## 9.3 Tests des formulaires

Vérifier :

- Champs obligatoires.
- Formats incorrects.
- Messages d'erreur.
- Soumission valide.
- Désactivation pendant le chargement.
- Prévention des doubles soumissions.
- Gestion des erreurs API.

## 9.4 Tests de navigation

Vérifier :

- Accès aux pages.
- Redirections.
- Protection des pages privées.
- Menus.
- Navigation mobile.
- Navigation desktop.
- Gestion des sessions expirées.
- Pages inexistantes.

## 9.5 Tests des tableaux de bord

Vérifier :

- Chargement des statistiques.
- Exactitude des chiffres.
- Actualisation des données.
- Filtres.
- Graphiques.
- États vides.
- États d'erreur.
- États de chargement.

---

# 10. TESTS PWA ET MODE HORS CONNEXION

La PWA constitue une caractéristique importante de ServiceFlow.

Elle doit être testée dans différents scénarios de connexion.

## 10.1 Installation

Vérifier :

- Disponibilité du manifeste.
- Icônes.
- Nom de l'application.
- Écran de lancement.
- Installation sur Android.
- Installation sur les navigateurs compatibles.
- Ouverture en mode application.

## 10.2 Service Worker

Vérifier :

- Installation.
- Activation.
- Mise à jour.
- Mise en cache.
- Suppression des anciennes versions.
- Gestion des erreurs.
- Fonctionnement après redémarrage.

## 10.3 Fonctionnement hors connexion

Fonctionnalités pouvant être disponibles hors connexion selon les règles de synchronisation :

- Consultation des pages déjà mises en cache.
- Consultation de certaines données préalablement synchronisées.
- Consultation des informations essentielles enregistrées localement.
- Préparation de certaines opérations.

Les opérations financières et les actions sensibles ne devront pas être considérées comme confirmées tant que le serveur n'a pas validé leur exécution.

## 10.4 Synchronisation

Scénarios à tester :

**Scénario A :**

1. L'utilisateur ouvre ServiceFlow.
2. Il perd sa connexion.
3. Il consulte les informations disponibles localement.
4. Il retrouve sa connexion.
5. Les données se synchronisent.

**Scénario B :**

1. L'utilisateur prépare une modification hors connexion.
2. Il ferme l'application.
3. Il revient en ligne.
4. La synchronisation reprend selon les règles prévues.

**Scénario C :**

Deux utilisateurs modifient une même ressource.

Résultat attendu :

- Détection du conflit.
- Conservation de l'intégrité des données.
- Application de la règle de résolution définie.
- Information de l'utilisateur si une intervention est nécessaire.

## 10.5 Tests de mise à jour

Vérifier qu'une nouvelle version de ServiceFlow :

- Est correctement détectée.
- Ne détruit pas les données locales nécessaires.
- Met à jour les ressources.
- Ne laisse pas coexister des versions incompatibles.
- Informe correctement l'utilisateur.

---

# 11. TESTS RESPONSIVE ET COMPATIBILITÉ

ServiceFlow doit fonctionner sur plusieurs formats d'écran.

## 11.1 Résolutions à tester

| Appareil            | Résolution indicative |
| ------------------- | --------------------- |
| Petit smartphone    | 320 × 568             |
| Smartphone          | 375 × 812             |
| Smartphone large    | 430 × 932             |
| Petite tablette     | 768 × 1024            |
| Tablette            | 1024 × 1366           |
| Ordinateur portable | 1366 × 768            |
| Écran desktop       | 1920 × 1080           |

## 11.2 Vérifications

- Absence de débordement horizontal.
- Lisibilité des textes.
- Adaptation des tableaux.
- Adaptation des formulaires.
- Adaptation des menus.
- Accessibilité des boutons.
- Affichage correct des modales.
- Navigation tactile.
- Utilisation au clavier.

## 11.3 Navigateurs

Tester au minimum :

- Google Chrome.
- Mozilla Firefox.
- Microsoft Edge.
- Safari.

Les fonctionnalités PWA devront également être vérifiées en tenant compte des différences de prise en charge entre navigateurs.

---

# 12. TESTS DE PERFORMANCE

## 12.1 Objectifs

ServiceFlow doit rester fluide même lorsque le nombre d'entreprises et d'utilisateurs augmente.

## 12.2 Tests backend

Vérifier :

- Temps de réponse API.
- Temps d'exécution des requêtes SQL.
- Nombre de requêtes SQL.
- Utilisation de la mémoire.
- Traitement des tâches en arrière-plan.
- Gestion des files d'attente.
- Temps de génération des rapports.

## 12.3 Objectifs de performance initiaux

Ces valeurs constituent des objectifs de conception à confirmer par les tests sur l'infrastructure retenue.

| Indicateur                          |     Objectif |
| ----------------------------------- | -----------: |
| API standard, P95                   |     ≤ 500 ms |
| API complexe, P95                   |   ≤ 1 500 ms |
| Chargement initial, réseau standard | ≤ 3 secondes |
| Interaction principale              |     ≤ 200 ms |
| Erreurs serveur inattendues         |      < 0,1 % |
| Disponibilité mensuelle cible       |       99,9 % |

Les temps de réponse devront être mesurés sur des jeux de données représentatifs.

## 12.4 Tests de charge

Tester plusieurs niveaux de charge :

- 50 utilisateurs simultanés.
- 100 utilisateurs simultanés.
- 250 utilisateurs simultanés.
- 500 utilisateurs simultanés.
- 1 000 utilisateurs simultanés.

Ces valeurs sont des paliers de validation et non des capacités garanties.

## 12.5 Tests de montée en charge

Vérifier :

- Augmentation progressive du nombre de requêtes.
- Comportement des API.
- Saturation des connexions SQL.
- Gestion des files d'attente.
- Comportement du cache.
- Stabilité du système.

## 12.6 Tests d'endurance

Faire fonctionner ServiceFlow sous une charge représentative pendant plusieurs heures.

Objectifs :

- Détecter les fuites mémoire.
- Détecter les ralentissements progressifs.
- Vérifier la stabilité des workers.
- Détecter les accumulations de tâches.

---

# 13. TESTS DES NOTIFICATIONS

Les notifications devront être testées individuellement.

## 13.1 Types de notifications

- Confirmation de rendez-vous.
- Annulation de rendez-vous.
- Modification de rendez-vous.
- Rappel de rendez-vous.
- Envoi de devis.
- Acceptation de devis.
- Création de facture.
- Paiement reçu.
- Échec de paiement.
- Remboursement.
- Expiration d'abonnement.

## 13.2 Vérifications

- Déclenchement correct.
- Destinataire correct.
- Contenu correct.
- Absence de doublons.
- Gestion des échecs.
- Relance éventuelle.
- Respect des préférences de notification.

Les notifications ne doivent jamais divulguer des données d'une autre entreprise.

---

# 14. TESTS DES RAPPORTS ET EXPORTATIONS

Les modules de reporting devront être testés.

## 14.1 Rapports

Vérifier :

- Chiffre d'affaires.
- Paiements.
- Factures.
- Rendez-vous.
- Clients.
- Services.
- Performances des employés.

## 14.2 Exportations

Tester :

- Export PDF.
- Export Excel.
- Export CSV.

Vérifier :

- Exactitude des données.
- Cohérence des totaux.
- Respect des filtres.
- Respect des permissions.
- Encodage des caractères.
- Formatage des dates.
- Formatage des montants.
- Isolation multi-tenant.

---

# 15. TESTS DE RÉGRESSION

Chaque nouvelle fonctionnalité ou correction devra être accompagnée de tests de non-régression adaptés.

## 15.1 Fonctionnement

Lorsqu'un développeur modifie une fonctionnalité :

1. Les tests associés sont exécutés.
2. Les tests des modules dépendants sont exécutés.
3. Les tests critiques sont exécutés.
4. Les résultats sont analysés.
5. Les régressions sont corrigées.

## 15.2 Tests critiques permanents

Les tests suivants devront être systématiquement conservés :

- Authentification.
- Autorisations.
- Isolation multi-tenant.
- Création de rendez-vous.
- Gestion des devis.
- Création de factures.
- Paiements.
- Remboursements.
- Notifications.
- Synchronisation PWA.

---

# 16. CRITÈRES D'ACCEPTATION

Une fonctionnalité ne pourra être considérée comme terminée que si elle respecte les conditions suivantes.

| Critère        | Exigence                                 |
| -------------- | ---------------------------------------- |
| Fonctionnement | Comportement conforme aux spécifications |
| Backend        | Tests réussis                            |
| API            | Réponses conformes                       |
| Frontend       | Interface fonctionnelle                  |
| Permissions    | Contrôles validés                        |
| Multi-tenant   | Isolation vérifiée                       |
| Sécurité       | Aucune vulnérabilité critique connue     |
| Performance    | Objectifs respectés                      |
| Responsive     | Affichage correct                        |
| Documentation  | Documentation actualisée                 |

## 16.1 Conditions de validation

Une fonctionnalité devra être refusée si :

- Elle présente une erreur bloquante.
- Elle expose des données non autorisées.
- Elle produit des calculs financiers incorrects.
- Elle ne respecte pas les permissions.
- Elle entraîne une corruption des données.
- Elle ne respecte pas les règles métier.

---

# 17. PIPELINE CI/CD ET AUTOMATISATION

ServiceFlow utilisera un pipeline automatisé pour contrôler la qualité du code.

## 17.1 Outils recommandés

- GitHub.
- GitHub Actions.
- PHPUnit.
- Laravel Pint.
- PHPStan/Larastan.
- Vitest.
- Playwright.
- Lighthouse.

## 17.2 Étapes du pipeline

À chaque Pull Request :

**Étape 1 — Vérification du code**

- Vérification du formatage.
- Analyse statique.
- Vérification des dépendances.

**Étape 2 — Tests backend**

- Tests unitaires.
- Tests API.
- Tests d'intégration.

**Étape 3 — Tests frontend**

- Tests unitaires.
- Tests des composants.
- Vérification des types.

**Étape 4 — Tests de sécurité**

- Analyse des dépendances.
- Vérification des configurations.
- Tests de permissions critiques.

**Étape 5 — Tests End-to-End**

- Authentification.
- Navigation.
- Rendez-vous.
- Devis.
- Factures.

**Étape 6 — Validation**

Si une étape critique échoue, la Pull Request ne pourra pas être considérée comme validée.

## 17.3 Déploiement

Le déploiement devra suivre ce processus :

1. Validation automatique.
2. Déploiement sur staging.
3. Tests de validation.
4. Approbation.
5. Sauvegarde préalable.
6. Déploiement en production.
7. Vérification après déploiement.
8. Surveillance des erreurs.

Une procédure de retour à la version précédente devra être disponible.

---

# 18. GESTION DES BUGS ET ANOMALIES

## 18.1 Classification

| Priorité      | Description                              | Exemple                            |
| ------------- | ---------------------------------------- | ---------------------------------- |
| P0 — Critique | Sécurité ou corruption majeure           | Fuite de données entre entreprises |
| P1 — Haute    | Fonctionnalité essentielle inutilisable  | Paiements incorrects               |
| P2 — Moyenne  | Fonctionnalité partiellement défaillante | Filtre incorrect                   |
| P3 — Faible   | Problème visuel mineur                   | Espacement incorrect               |

## 18.2 Cycle de traitement

Chaque anomalie devra suivre ce processus :

1. Identification.
2. Création d'un ticket.
3. Attribution d'une priorité.
4. Reproduction.
5. Analyse de la cause.
6. Correction.
7. Tests de validation.
8. Tests de non-régression.
9. Fermeture du ticket.

## 18.3 Informations obligatoires d'un ticket

- Identifiant.
- Titre.
- Description.
- Module concerné.
- Environnement.
- Étapes de reproduction.
- Résultat attendu.
- Résultat obtenu.
- Captures d'écran si nécessaires.
- Niveau de priorité.
- Statut.

Aucune donnée personnelle réelle ou information sensible ne devra être intégrée inutilement dans les tickets.

---

# 19. PLAN DE VALIDATION AVANT PRODUCTION

La mise en production de ServiceFlow nécessitera une validation globale.

## 19.1 Checklist technique

- [ ] Tests unitaires réussis.
- [ ] Tests API réussis.
- [ ] Tests d'intégration réussis.
- [ ] Tests frontend réussis.
- [ ] Tests End-to-End réussis.
- [ ] Tests multi-tenant réussis.
- [ ] Tests des permissions réussis.
- [ ] Tests de sécurité réussis.
- [ ] Tests des paiements réussis.
- [ ] Tests des remboursements réussis.
- [ ] Tests PWA réussis.
- [ ] Tests hors connexion réussis.
- [ ] Tests responsive réussis.
- [ ] Tests de performance réussis.
- [ ] Tests des notifications réussis.
- [ ] Tests des exportations réussis.

## 19.2 Checklist opérationnelle

- [ ] Variables d'environnement configurées.
- [ ] HTTPS activé.
- [ ] Base de données configurée.
- [ ] Sauvegardes automatisées.
- [ ] Restauration des sauvegardes testée.
- [ ] Logs opérationnels.
- [ ] Surveillance des erreurs.
- [ ] Files d'attente opérationnelles.
- [ ] Tâches programmées opérationnelles.
- [ ] Procédure de rollback disponible.
- [ ] Services externes configurés.
- [ ] Prestataires de paiement validés.

## 19.3 Critères de Go / No-Go

La production est autorisée uniquement si :

**GO :**

- Aucun bug P0 ou P1 non résolu.
- Tests critiques réussis.
- Sécurité validée.
- Isolation multi-tenant validée.
- Paiements validés en environnement de test.
- Sauvegardes vérifiées.
- Staging validé.

**NO-GO :**

- Présence d'une vulnérabilité critique.
- Fuite de données entre entreprises.
- Erreur dans les calculs financiers.
- Échec des paiements ou remboursements.
- Corruption de données.
- Échec des tests critiques.

---

# 20. INDICATEURS DE QUALITÉ

ServiceFlow suivra plusieurs indicateurs techniques.

| Indicateur                               | Objectif initial |
| ---------------------------------------- | ---------------: |
| Couverture des tests backend             |           ≥ 80 % |
| Couverture des services métier critiques |           ≥ 95 % |
| Tests critiques réussis                  |            100 % |
| Vulnérabilités critiques ouvertes        |                0 |
| Bugs P0 ouverts                          |                0 |
| Bugs P1 ouverts avant production         |                0 |
| Régressions critiques                    |                0 |
| Disponibilité cible                      |           99,9 % |

La couverture des tests ne garantit pas à elle seule la qualité. Elle doit être accompagnée de tests pertinents et de scénarios métier réalistes.

---

# 21. MATRICE GLOBALE DE COUVERTURE DES TESTS

Voici la matrice de référence qui devra guider la validation de chaque module.

| Module               | Unitaires | API | Intégration | E2E | Sécurité |
| -------------------- | --------- | --- | ----------- | --- | -------- |
| Authentification     | ✓         | ✓   | ✓           | ✓   | ✓        |
| Entreprises          | ✓         | ✓   | ✓           | ✓   | ✓        |
| Utilisateurs         | ✓         | ✓   | ✓           | ✓   | ✓        |
| Rôles et permissions | ✓         | ✓   | ✓           | ✓   | ✓        |
| Clients              | ✓         | ✓   | ✓           | ✓   | ✓        |
| Services             | ✓         | ✓   | ✓           | ✓   | ✓        |
| Employés             | ✓         | ✓   | ✓           | ✓   | ✓        |
| Rendez-vous          | ✓         | ✓   | ✓           | ✓   | ✓        |
| Devis                | ✓         | ✓   | ✓           | ✓   | ✓        |
| Factures             | ✓         | ✓   | ✓           | ✓   | ✓        |
| Paiements            | ✓         | ✓   | ✓           | ✓   | ✓        |
| Remboursements       | ✓         | ✓   | ✓           | ✓   | ✓        |
| Notifications        | ✓         | ✓   | ✓           | ✓   | ✓        |
| Abonnements          | ✓         | ✓   | ✓           | ✓   | ✓        |
| Rapports             | ✓         | ✓   | ✓           | ✓   | ✓        |
| PWA                  | ✓         | —   | ✓           | ✓   | ✓        |

---

# 22. ORGANISATION DES TESTS DANS LE PROJET

Pour maintenir une organisation propre, les tests Laravel devront suivre une structure cohérente.

Exemple :

```text
tests/
│
├── Unit/
│   ├── Services/
│   ├── Actions/
│   ├── Calculations/
│   ├── Permissions/
│   └── Validators/
│
├── Feature/
│   ├── Authentication/
│   ├── Companies/
│   ├── Users/
│   ├── Customers/
│   ├── Services/
│   ├── Employees/
│   ├── Appointments/
│   ├── Quotes/
│   ├── Invoices/
│   ├── Payments/
│   ├── Refunds/
│   ├── Notifications/
│   ├── Subscriptions/
│   ├── Reports/
│   └── MultiTenant/
│
└── Integration/
    ├── AppointmentWorkflowTest.php
    ├── QuoteWorkflowTest.php
    ├── InvoiceWorkflowTest.php
    ├── PaymentWorkflowTest.php
    └── RefundWorkflowTest.php
```

Les tests frontend seront organisés séparément selon les conventions du framework choisi.

---

# 23. RÈGLES FONDAMENTALES DE QUALITÉ

Les règles suivantes sont obligatoires pour tous les développements futurs de ServiceFlow.

1. Aucun module critique ne doit être livré sans tests.
2. Aucun accès multi-tenant ne doit être validé uniquement par le frontend.
3. Aucun paiement ne doit être considéré comme réussi sans confirmation vérifiée du prestataire.
4. Aucun remboursement ne doit dépasser le montant remboursable.
5. Aucun changement métier ne doit être livré sans tests de régression adaptés.
6. Aucune fonctionnalité ne doit être déclarée terminée sans validation de ses critères d'acceptation.
7. Aucun déploiement ne doit être réalisé sans validation du pipeline.
8. Toute anomalie critique doit être corrigée avant la mise en production.
9. Toute modification de la base de données doit être testée sur un environnement de staging.
10. Les sauvegardes doivent être régulièrement restaurées à titre de vérification.

---

# 24. CONCLUSION ET VALIDATION DU DOCUMENT

Le document **08 — TESTING_AND_QUALITY_ASSURANCE** définit le cadre de qualité technique de ServiceFlow.

Il complète les documents précédents en établissant les méthodes permettant de vérifier que les fonctionnalités développées respectent les exigences métier, techniques, fonctionnelles et de sécurité.

Il constitue une référence obligatoire pour :

- Les développeurs backend Laravel.
- Les développeurs frontend PWA.
- Les responsables techniques.
- Les responsables QA.
- Les personnes chargées des déploiements.

**Statut recommandé : DOCUMENT DE RÉFÉRENCE À VALIDER.**

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant 13 documents de référence.

Je recommande de préparer le document suivant :

## 09 — DEPLOYMENT_AND_DEVOPS_SPECIFICATIONS

Ce document définira précisément :

1. L'architecture des serveurs.
2. L'hébergement de ServiceFlow.
3. La configuration du serveur Laravel.
4. La configuration de la base de données.
5. La configuration du frontend PWA.
6. Le serveur web (Nginx).
7. La gestion des domaines et sous-domaines.
8. Les certificats SSL.
9. Le stockage des fichiers.
10. Les sauvegardes automatiques.
11. La gestion des files d'attente Laravel.
12. Les tâches programmées (Scheduler).
13. Le système CI/CD.
14. Les environnements Development, Staging et Production.
15. La surveillance et les logs.
16. La gestion des incidents.
17. Les stratégies de mise à l'échelle.
18. La procédure de déploiement.
19. La procédure de rollback.
20. La maintenance et les mises à jour.

**Mon conseil :** terminons également les spécifications d'infrastructure et d'exploitation avant de commencer le développement. Cela permettra d'avoir une vision complète de la construction, du déploiement et de la maintenance de ServiceFlow.
