# 23 — FRONTEND_ARCHITECTURE_AND_UI_UX_SPECIFICATIONS

Ce document définira précisément la construction de l'interface utilisateur de ServiceFlow.

Il couvrira notamment :

1. Architecture frontend PWA.
2. Organisation des composants.
3. Structure des pages.
4. Système de navigation.
5. Dashboard principal.
6. Sidebar et menus.
7. Design System.
8. Couleurs et typographies.
9. Boutons et formulaires.
10. Tableaux et listes.
11. Modales et fenêtres.
12. Responsive Design.
13. Version mobile.
14. Version tablette.
15. Version ordinateur.
16. Gestion des états de chargement.
17. Gestion des erreurs frontend.
18. Connexion aux API Laravel.
19. Gestion des états et du cache.
20. Fonctionnement hors ligne.
21. Expérience utilisateur (UX).
22. Accessibilité.
23. Notifications visuelles.
24. Performance frontend.

**Une précision importante :** avant le développement, les endpoints du document 22 devront être confrontés aux tables et relations exactes du document 21 pour garantir leur cohérence.

L'objectif est de disposer d'une documentation suffisamment précise pour que les développeurs puissent construire ServiceFlow sans devoir improviser l'architecture au fur et à mesure.

Nous passons donc au **document 23 de référence de ServiceFlow**.

Ce document est particulièrement important : il définira la manière dont les utilisateurs interagiront quotidiennement avec ServiceFlow, sur ordinateur, tablette et smartphone.

Je vais le rédiger comme une véritable spécification technique et fonctionnelle destinée aux développeurs frontend, backend, UI/UX designers et architectes logiciels.

L'objectif est de garantir une interface moderne, professionnelle, cohérente, évolutive et facile à utiliser.

---

# 23 — FRONTEND_ARCHITECTURE_AND_UI_UX_SPECIFICATIONS

**Projet :** ServiceFlow  
**Document :** 23  
**Nom technique :** FRONTEND_ARCHITECTURE_AND_UI_UX_SPECIFICATIONS  
**Catégorie :** Architecture technique / Frontend / UI/UX  
**Version :** 1.0  
**Statut :** Spécification de référence  
**Architecture :** Progressive Web Application (PWA)  
**Backend :** Laravel REST API  
**Frontend :** Application web moderne  
**Type de plateforme :** SaaS multi-tenant  
**Support :** Mobile, tablette et ordinateur

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'architecture complète du frontend et les règles d'expérience utilisateur de ServiceFlow.

Il constitue la référence officielle pour la conception, le développement, l'organisation et la maintenance de toutes les interfaces de la plateforme.

Il doit permettre aux développeurs de construire une interface :

- Moderne.
- Professionnelle.
- Intuitive.
- Responsive.
- Rapide.
- Accessible.
- Sécurisée.
- Évolutive.
- Compatible avec les appareils mobiles.
- Adaptée à une utilisation professionnelle quotidienne.

Aucun développeur ne doit improviser une nouvelle structure d'interface sans respecter les conventions définies dans ce document.

# 2. PRINCIPES GÉNÉRAUX DU FRONTEND

Le frontend ServiceFlow devra respecter les principes suivants :

### 2.1 Simplicité

Les utilisateurs doivent pouvoir accéder rapidement aux fonctionnalités dont ils ont besoin.

### 2.2 Cohérence

Toutes les pages doivent utiliser les mêmes conventions visuelles et comportementales.

### 2.3 Modularité

Les composants doivent être réutilisables dans plusieurs modules.

### 2.4 Responsive Design

L'interface doit s'adapter automatiquement aux différentes tailles d'écran.

### 2.5 Performance

Les pages doivent charger rapidement, même avec une connexion Internet limitée.

### 2.6 Sécurité

Aucune information sensible ne doit être exposée inutilement dans le navigateur.

### 2.7 Extensibilité

L'architecture doit permettre l'ajout de nouveaux modules sans reconstruire le frontend.

# 3. ARCHITECTURE TECHNIQUE DU FRONTEND

## 3.1 Architecture générale

ServiceFlow utilisera une architecture séparant clairement :

1. Frontend PWA.
2. Backend Laravel.
3. API REST versionnée.
4. Base de données.
5. Services externes.
6. Système de cache.
7. Service Worker.

Le frontend communiquera avec Laravel exclusivement à travers les API autorisées.

## 3.2 Technologies frontend

Stack technique recommandée :

| Technologie             | Utilisation                                  |
| ----------------------- | -------------------------------------------- |
| Vue.js 3                | Framework frontend                           |
| TypeScript              | Typage et fiabilité                          |
| Vite                    | Build et développement                       |
| Vue Router              | Navigation                                   |
| Pinia                   | Gestion des états globaux                    |
| TanStack Query pour Vue | Cache et synchronisation des données serveur |
| Tailwind CSS            | Styles                                       |
| PrimeVue                | Composants d'interface                       |
| Axios                   | Communication HTTP                           |
| VeeValidate             | Gestion des formulaires                      |
| Zod                     | Validation des données                       |
| Chart.js                | Graphiques et statistiques                   |
| Lucide Icons            | Icônes                                       |
| Workbox                 | Gestion du Service Worker                    |

Les versions exactes des dépendances devront être fixées dans le fichier de verrouillage du projet.

Les bibliothèques ne devront pas être multipliées inutilement.

## 3.3 Séparation des responsabilités

Le frontend sera organisé en différentes couches :

- Présentation.
- Composants.
- Pages.
- Navigation.
- Gestion des états.
- Services API.
- Validation.
- Gestion des permissions.
- Gestion hors ligne.

Les composants visuels ne devront pas contenir directement les règles métier complexes.

# 4. ORGANISATION DES DOSSIERS

La structure recommandée sera :

```text
serviceflow-frontend/
│
├── public/
│   ├── icons/
│   ├── images/
│   ├── manifest.json
│   └── favicon.ico
│
├── src/
│   │
│   ├── assets/
│   │   ├── images/
│   │   ├── fonts/
│   │   └── styles/
│   │
│   ├── components/
│   │   ├── common/
│   │   ├── forms/
│   │   ├── tables/
│   │   ├── charts/
│   │   ├── modals/
│   │   ├── navigation/
│   │   └── feedback/
│   │
│   ├── layouts/
│   │   ├── AuthLayout.vue
│   │   ├── DashboardLayout.vue
│   │   ├── SuperAdminLayout.vue
│   │   └── PublicLayout.vue
│   │
│   ├── modules/
│   │   ├── dashboard/
│   │   ├── customers/
│   │   ├── services/
│   │   ├── appointments/
│   │   ├── employees/
│   │   ├── tasks/
│   │   ├── projects/
│   │   ├── invoices/
│   │   ├── payments/
│   │   ├── inventory/
│   │   ├── reports/
│   │   ├── notifications/
│   │   ├── settings/
│   │   └── subscriptions/
│   │
│   ├── router/
│   │
│   ├── stores/
│   │
│   ├── services/
│   │   ├── api/
│   │   ├── auth/
│   │   ├── notifications/
│   │   └── storage/
│   │
│   ├── composables/
│   │
│   ├── directives/
│   │
│   ├── validators/
│   │
│   ├── types/
│   │
│   ├── utils/
│   │
│   ├── workers/
│   │
│   ├── App.vue
│   └── main.ts
│
├── tests/
│
├── package.json
├── tsconfig.json
└── vite.config.ts
```

Chaque module devra posséder ses propres composants, pages, services, types et règles de validation lorsque cela est pertinent.

# 5. ARCHITECTURE DES COMPOSANTS

Les composants seront répartis en plusieurs catégories.

## 5.1 Composants communs

Exemples :

- AppButton.
- AppInput.
- AppSelect.
- AppCheckbox.
- AppRadio.
- AppBadge.
- AppAvatar.
- AppTooltip.
- AppDropdown.
- AppPagination.
- AppBreadcrumb.
- AppLoader.
- AppEmptyState.
- AppAlert.

Ces composants devront être réutilisables dans toute l'application.

## 5.2 Composants métier

Exemples :

- CustomerCard.
- EmployeeCard.
- AppointmentCard.
- InvoiceCard.
- PaymentCard.
- ProjectCard.
- TaskCard.
- SubscriptionCard.

Ils seront spécifiques aux modules concernés.

## 5.3 Composants de navigation

- Sidebar.
- Topbar.
- MobileNavigation.
- BreadcrumbNavigation.
- NotificationDropdown.
- UserDropdown.
- WorkspaceSwitcher.

## 5.4 Règles

Un composant doit :

- Avoir une responsabilité clairement définie.
- Être réutilisable lorsque cela est pertinent.
- Accepter des propriétés typées.
- Émettre des événements documentés.
- Gérer correctement ses états.
- Respecter le Design System.

# 6. STRUCTURE DES PAGES

ServiceFlow sera organisé en espaces fonctionnels.

## 6.1 Pages publiques

- Page d'accueil.
- Présentation des fonctionnalités.
- Tarifs.
- Contact.
- Connexion.
- Inscription.
- Mot de passe oublié.
- Réinitialisation du mot de passe.
- Conditions générales.
- Politique de confidentialité.

## 6.2 Pages d'authentification

- Login.
- Register.
- ForgotPassword.
- ResetPassword.
- EmailVerification.
- TwoFactorAuthentication.

## 6.3 Pages principales de l'entreprise

- Dashboard.
- Customers.
- CustomerDetails.
- Services.
- Appointments.
- Employees.
- Tasks.
- Projects.
- Invoices.
- Payments.
- Expenses.
- Inventory.
- Reports.
- Notifications.
- Settings.

## 6.4 Pages Super Admin

- SuperAdminDashboard.
- CompaniesManagement.
- UsersManagement.
- SubscriptionsManagement.
- PlansManagement.
- PaymentsManagement.
- PlatformAnalytics.
- SystemSettings.
- AuditLogs.

L'interface Super Admin devra être distincte de l'interface classique des entreprises.

# 7. SYSTÈME DE NAVIGATION

## 7.1 Navigation principale

L'application utilisera :

- Une sidebar sur ordinateur.
- Une sidebar rétractable sur tablette.
- Une navigation mobile adaptée aux petits écrans.
- Une barre supérieure commune.

## 7.2 Navigation hiérarchique

Les menus pourront contenir des sous-menus.

Exemple :

Gestion commerciale

- Clients.
- Services.
- Devis.
- Factures.
- Paiements.

Gestion opérationnelle

- Rendez-vous.
- Tâches.
- Projets.
- Employés.

Administration

- Utilisateurs.
- Rôles.
- Permissions.
- Paramètres.

## 7.3 Navigation selon les permissions

Les menus devront être générés dynamiquement selon les permissions de l'utilisateur.

Un utilisateur ne doit pas voir les fonctionnalités auxquelles il n'a pas accès.

Important : le masquage des menus ne constitue pas une protection de sécurité. Laravel devra toujours vérifier les permissions côté serveur.

## 7.4 Navigation par URL

Chaque page devra disposer d'une route identifiable.

Exemples :

```text
/dashboard
/customers
/customers/:id
/appointments
/employees
/tasks
/projects
/invoices
/payments
/reports
/settings
```

Les routes devront respecter le versionnement et les conventions de navigation définis dans les autres documents.

# 8. DASHBOARD PRINCIPAL

Le dashboard sera la première interface affichée après authentification.

Il devra présenter une vision synthétique de l'activité de l'entreprise.

## 8.1 Structure

Le dashboard contiendra :

### A. En-tête

- Message de bienvenue.
- Nom de l'entreprise.
- Date.
- Sélecteur de période.
- Bouton d'actualisation.
- Notifications.
- Profil utilisateur.

### B. Cartes statistiques

Selon les permissions et les modules activés :

- Nombre de clients.
- Nombre de rendez-vous.
- Chiffre d'affaires.
- Factures en attente.
- Paiements reçus.
- Tâches en cours.
- Projets actifs.
- Dépenses.

### C. Graphiques

- Évolution du chiffre d'affaires.
- Évolution des paiements.
- Nombre de nouveaux clients.
- Activité des rendez-vous.
- Répartition des dépenses.

### D. Activités récentes

- Nouveaux clients.
- Nouvelles factures.
- Paiements.
- Modifications importantes.
- Activités des collaborateurs.

### E. Actions rapides

- Ajouter un client.
- Créer une facture.
- Créer un rendez-vous.
- Ajouter une tâche.
- Ajouter un projet.

## 8.2 Personnalisation

Le dashboard pourra être personnalisé selon :

- Le rôle de l'utilisateur.
- Les permissions.
- Les modules activés.
- Le secteur d'activité.
- Les préférences d'affichage.

## 8.3 Performance

Les statistiques devront être récupérées depuis les endpoints dédiés du backend.

Le frontend ne devra pas télécharger toutes les données de l'entreprise pour calculer lui-même les indicateurs.

# 9. SIDEBAR ET BARRE SUPÉRIEURE

## 9.1 Sidebar

La sidebar devra comprendre :

- Logo ServiceFlow ou logo de l'entreprise.
- Tableau de bord.
- Navigation principale.
- Modules disponibles.
- Accès aux paramètres.
- Profil utilisateur.

## 9.2 Comportement

Sur ordinateur :

- Sidebar visible par défaut.
- Possibilité de la réduire.
- Possibilité de mémoriser la préférence.

Sur tablette :

- Sidebar rétractable.

Sur mobile :

- Navigation adaptée à l'écran.
- Menu accessible par bouton.
- Fermeture après sélection d'une destination.

## 9.3 Topbar

La barre supérieure contiendra :

- Menu mobile.
- Fil d'Ariane.
- Recherche globale.
- Notifications.
- Profil.
- Sélecteur d'espace de travail si nécessaire.

# 10. DESIGN SYSTEM

Le Design System constituera la référence visuelle de ServiceFlow.

Aucun module ne devra définir indépendamment son propre système graphique.

## 10.1 Identité visuelle

ServiceFlow devra adopter une identité :

- Professionnelle.
- Moderne.
- Épurée.
- Élégante.
- Accessible.
- Adaptée aux logiciels SaaS.

## 10.2 Palette de couleurs

Palette initiale recommandée :

| Élément            | Couleur |
| ------------------ | ------- |
| Couleur primaire   | #2563EB |
| Couleur secondaire | #0F172A |
| Succès             | #16A34A |
| Avertissement      | #F59E0B |
| Erreur             | #DC2626 |
| Information        | #0891B2 |
| Fond principal     | #F8FAFC |
| Fond secondaire    | #F1F5F9 |
| Texte principal    | #0F172A |
| Texte secondaire   | #64748B |
| Bordures           | #E2E8F0 |

Les couleurs devront être centralisées dans les variables du système graphique.

## 10.3 Typographie

Police principale recommandée :

Inter.

Hiérarchie :

- H1 : titres principaux.
- H2 : titres de sections.
- H3 : sous-sections.
- Body : contenu courant.
- Small : informations secondaires.
- Caption : légendes et annotations.

## 10.4 Espacements

Le système utilisera une échelle cohérente basée sur des multiples de 4 pixels.

Exemples :

- 4 px.
- 8 px.
- 12 px.
- 16 px.
- 24 px.
- 32 px.
- 48 px.

## 10.5 Bordures et ombres

Les composants devront utiliser :

- Des bordures discrètes.
- Des coins arrondis cohérents.
- Des ombres légères.
- Des séparateurs visuels sobres.

## 10.6 Mode sombre

Le frontend devra prévoir un mode sombre.

L'utilisateur pourra choisir :

- Mode clair.
- Mode sombre.
- Mode automatique selon le système.

Le choix devra être mémorisé dans ses préférences.

# 11. BOUTONS ET FORMULAIRES

## 11.1 Boutons

Types de boutons :

- Primary.
- Secondary.
- Outline.
- Ghost.
- Danger.
- Success.
- Icon Button.

États :

- Normal.
- Hover.
- Focus.
- Active.
- Disabled.
- Loading.

## 11.2 Formulaires

Tous les formulaires devront respecter une structure commune.

Ils devront inclure :

- Label.
- Champ de saisie.
- Indication obligatoire si nécessaire.
- Texte d'aide.
- Message d'erreur.
- État de validation.

## 11.3 Validation

La validation sera effectuée à deux niveaux :

1. Validation frontend pour améliorer l'expérience utilisateur.
2. Validation backend Laravel pour garantir l'intégrité des données.

La validation frontend ne remplacera jamais la validation serveur.

## 11.4 Prévention des doubles soumissions

Lorsqu'un formulaire est soumis :

- Le bouton sera temporairement désactivé.
- Un indicateur de chargement sera affiché.
- Les soumissions répétées seront bloquées.
- Le résultat de l'opération sera communiqué à l'utilisateur.

# 12. TABLEAUX ET LISTES

Les tableaux constitueront un élément central de ServiceFlow.

Ils devront proposer :

- Pagination.
- Recherche.
- Tri.
- Filtres.
- Sélection multiple.
- Actions individuelles.
- Actions groupées selon permissions.
- Export lorsque autorisé.
- Affichage personnalisable des colonnes.

## 12.1 Colonnes

Les colonnes devront être adaptées au module concerné.

Exemple pour les clients :

| Colonne          | Description               |
| ---------------- | ------------------------- |
| Client           | Nom du client             |
| Contact          | Email ou téléphone        |
| Entreprise       | Organisation éventuelle   |
| Date de création | Date d'inscription        |
| Statut           | État du client            |
| Actions          | Voir, modifier, supprimer |

## 12.2 Recherche

La recherche devra être exécutée par le backend pour les grandes collections.

## 12.3 Pagination

La pagination devra utiliser les informations retournées par l'API Laravel.

Le frontend devra éviter de charger des milliers d'enregistrements inutilement.

## 12.4 Mobile

Sur mobile, les tableaux pourront être transformés en cartes pour conserver une bonne lisibilité.

# 13. MODALES ET FENÊTRES

ServiceFlow utilisera plusieurs types de fenêtres :

- Modal de création.
- Modal de modification.
- Modal de confirmation.
- Modal d'information.
- Modal d'avertissement.
- Drawer latéral.

Les fenêtres devront :

- Être accessibles au clavier.
- Gérer correctement le focus.
- Pouvoir être fermées selon les règles de l'opération.
- Empêcher les actions accidentelles.
- Être adaptées aux écrans mobiles.

Les suppressions importantes devront toujours demander une confirmation.

# 14. RESPONSIVE DESIGN

Le frontend devra utiliser une approche Mobile First.

## 14.1 Breakpoints

| Appareil       | Largeur indicative |
| -------------- | ------------------ |
| Mobile compact | < 480 px           |
| Mobile large   | 480–767 px         |
| Tablette       | 768–1023 px        |
| Ordinateur     | 1024–1439 px       |
| Grand écran    | ≥ 1440 px          |

Ces valeurs seront centralisées dans la configuration CSS.

## 14.2 Version mobile

L'interface mobile devra privilégier :

- Une navigation simplifiée.
- Des boutons facilement accessibles.
- Des formulaires adaptés.
- Des cartes plutôt que des tableaux complexes.
- Une hiérarchie visuelle claire.
- Des actions rapides.
- Une réduction des informations secondaires.

## 14.3 Version tablette

L'interface tablette devra proposer :

- Une sidebar rétractable.
- Des tableaux adaptés.
- Des formulaires optimisés.
- Une disposition flexible des cartes.

## 14.4 Version ordinateur

L'interface ordinateur devra exploiter l'espace disponible pour afficher :

- Sidebar.
- Topbar.
- Tableaux complets.
- Graphiques.
- Plusieurs colonnes de contenu.

Aucune fonctionnalité essentielle ne devra être exclusivement accessible sur ordinateur.

# 15. GESTION DES ÉTATS DE CHARGEMENT

Chaque composant récupérant des données devra gérer plusieurs états.

### 15.1 Loading

Affichage d'un indicateur de chargement.

### 15.2 Skeleton

Utilisation de placeholders lorsque le chargement concerne des structures complexes.

### 15.3 Success

Affichage des données récupérées.

### 15.4 Empty

Affichage d'un message lorsque aucune donnée n'existe.

### 15.5 Error

Affichage d'une erreur compréhensible avec une possibilité de réessayer lorsque cela est pertinent.

L'interface ne devra jamais rester bloquée silencieusement pendant une requête.

# 16. GESTION DES ERREURS FRONTEND

Les erreurs devront être centralisées.

Types d'erreurs :

- Erreur réseau.
- Erreur serveur.
- Erreur de validation.
- Erreur d'authentification.
- Erreur de permission.
- Ressource introuvable.
- Session expirée.
- Erreur inattendue.

## 16.1 Comportement

| Code HTTP | Comportement                                   |
| --------- | ---------------------------------------------- |
| 400       | Afficher une erreur de requête                 |
| 401       | Gérer l'authentification ou la session expirée |
| 403       | Afficher un accès interdit                     |
| 404       | Afficher une ressource introuvable             |
| 422       | Afficher les erreurs de validation             |
| 429       | Informer de la limitation des requêtes         |
| 500       | Afficher une erreur serveur générique          |
| 503       | Informer de l'indisponibilité temporaire       |

Les détails techniques sensibles ne devront jamais être exposés aux utilisateurs.

# 17. CONNEXION AUX API LARAVEL

## 17.1 Architecture

Le frontend communiquera avec les API Laravel par une couche de services centralisée.

Exemple :

```text
src/services/api/
    client.ts
    interceptors.ts
    auth.api.ts
    customers.api.ts
    invoices.api.ts
    payments.api.ts
    appointments.api.ts
```

## 17.2 Configuration

L'URL de l'API devra être définie dans les variables d'environnement.

Exemple :

```env
VITE_API_BASE_URL=https://api.example.com/api/v1
```

Aucun secret privé ne devra être stocké dans les variables exposées au navigateur.

## 17.3 Intercepteurs HTTP

Les intercepteurs devront gérer :

- Les en-têtes HTTP.
- Les erreurs.
- Les réponses.
- Les délais d'attente.
- Les identifiants de corrélation lorsqu'ils sont fournis.

## 17.4 Format des réponses

Le frontend devra respecter le format JSON officiellement défini dans le document 22.

Exemple conceptuel :

```json
{
    "success": true,
    "message": "Operation successful",
    "data": {},
    "meta": {}
}
```

Ce format devra être harmonisé avec le contrat API réellement retenu.

## 17.5 Authentification

Le frontend devra utiliser le mécanisme d'authentification défini dans les documents 20 et 22.

Si Laravel Sanctum est retenu avec authentification par cookie :

- Utilisation des cookies sécurisés.
- Protection CSRF.
- Configuration correcte des domaines.
- Configuration des attributs SameSite et Secure.
- Vérification de la session.

Si un mécanisme par tokens est retenu, les règles de stockage et de renouvellement devront suivre les spécifications de sécurité.

Le frontend ne devra jamais inventer son propre système d'authentification.

# 18. GESTION DES ÉTATS ET DU CACHE

ServiceFlow utilisera Pinia pour les états globaux et TanStack Query pour les données provenant du serveur.

## 18.1 Pinia

Pinia pourra gérer :

- Utilisateur connecté.
- Informations de l'entreprise active.
- Permissions disponibles.
- Préférences utilisateur.
- État de l'interface.
- Navigation.

## 18.2 TanStack Query

TanStack Query gérera :

- Récupération des données.
- Mise en cache.
- Actualisation.
- Invalidation.
- Synchronisation.
- États de chargement.
- Gestion des erreurs.

## 18.3 Invalidation

Après une modification réussie, les données concernées devront être actualisées ou invalidées.

Exemple :

Après création d'un client :

- Actualiser la liste des clients.
- Actualiser les indicateurs concernés.
- Mettre à jour les vues dépendantes lorsque nécessaire.

## 18.4 Isolation des données

Les clés de cache devront intégrer le contexte de l'entreprise et, si nécessaire, celui de l'utilisateur.

Lors d'une déconnexion ou d'un changement d'entreprise, les données sensibles en cache devront être supprimées ou invalidées.

# 19. FONCTIONNEMENT HORS LIGNE

Le fonctionnement hors ligne constituera un élément important de l'expérience PWA.

## 19.1 Service Worker

Le Service Worker sera responsable :

- Du cache des ressources statiques.
- Du chargement de l'application.
- De certaines ressources publiques.
- De la gestion des événements hors ligne.
- Des notifications push lorsque prises en charge.

## 19.2 Données hors ligne

Certaines fonctionnalités pourront fonctionner sans connexion.

Exemples :

- Consultation de certaines données préalablement mises en cache.
- Consultation de pages déjà chargées.
- Consultation de ressources statiques.
- Conservation temporaire de certaines opérations autorisées.

## 19.3 Restrictions

Les opérations sensibles ne devront pas être considérées comme validées tant que le serveur ne les a pas confirmées.

Exemples :

- Paiement.
- Facturation.
- Suppression.
- Modification des permissions.
- Opérations financières.
- Gestion des abonnements.

## 19.4 Synchronisation

Une file d'attente locale pourra être utilisée pour les opérations hors ligne explicitement autorisées.

Chaque opération devra disposer :

- D'un identifiant unique.
- D'une date de création.
- D'un type d'opération.
- D'un état de synchronisation.
- D'un mécanisme de prévention des doublons.

Le backend devra prendre en charge l'idempotence lorsque nécessaire.

## 19.5 Gestion des conflits

En cas de modification concurrente :

- Détecter le conflit.
- Ne pas écraser silencieusement les données.
- Informer l'utilisateur.
- Proposer une résolution adaptée.

## 19.6 Stockage local

Les données sensibles devront être exclues du cache persistant non protégé.

Le stockage IndexedDB sera réservé aux données dont la conservation locale est explicitement autorisée.

# 20. EXPÉRIENCE UTILISATEUR (UX)

## 20.1 Objectifs

L'expérience utilisateur devra permettre :

- Une prise en main rapide.
- Une navigation intuitive.
- Une réduction du nombre de clics.
- Une compréhension immédiate des informations.
- Une diminution des erreurs de manipulation.

## 20.2 Actions rapides

Les actions fréquentes devront être facilement accessibles.

Exemples :

- Ajouter un client.
- Créer une facture.
- Enregistrer un paiement.
- Programmer un rendez-vous.
- Assigner une tâche.

## 20.3 Feedback utilisateur

Chaque action importante devra produire un retour visuel.

Exemples :

- Succès.
- Échec.
- Chargement.
- Confirmation.
- Avertissement.

## 20.4 Prévention des erreurs

Les actions irréversibles devront demander une confirmation.

Les formulaires devront conserver les informations saisies lorsqu'une erreur de validation survient.

## 20.5 Recherche globale

Une recherche globale pourra permettre de retrouver rapidement :

- Clients.
- Factures.
- Rendez-vous.
- Employés.
- Projets.
- Tâches.

Les résultats devront respecter les permissions de l'utilisateur et l'isolation des entreprises.

# 21. ACCESSIBILITÉ

ServiceFlow devra respecter les bonnes pratiques WCAG 2.2 niveau AA comme objectif de conformité.

Exigences :

- Navigation au clavier.
- Contraste suffisant.
- Labels explicites.
- Textes alternatifs pour les images pertinentes.
- Compatibilité avec les lecteurs d'écran.
- Focus visible.
- Structure HTML sémantique.
- Messages d'erreur accessibles.
- Zones interactives suffisamment grandes.
- Alternatives aux informations transmises uniquement par la couleur.

Les composants complexes devront être testés avec les technologies d'assistance pertinentes.

# 22. NOTIFICATIONS VISUELLES

Le frontend intégrera plusieurs types de notifications.

## 22.1 Toast

Pour les événements courts :

- Création réussie.
- Modification réussie.
- Suppression réussie.
- Erreur de traitement.

## 22.2 Centre de notifications

Il permettra de consulter :

- Les nouvelles notifications.
- Les notifications non lues.
- Les notifications lues.
- L'historique.
- Les actions associées.

## 22.3 Notifications temps réel

Lorsque le backend fournit les événements nécessaires, le frontend pourra utiliser Laravel Echo et une solution compatible avec Laravel Broadcasting.

## 22.4 Notifications push

La PWA pourra recevoir des notifications push avec l'autorisation explicite de l'utilisateur.

Les préférences définies dans le document 19 devront être respectées.

# 23. PERFORMANCE FRONTEND

La performance devra être prise en compte dès le développement.

## 23.1 Optimisation du chargement

- Lazy loading des pages.
- Découpage du code.
- Chargement différé des composants.
- Optimisation des images.
- Compression des ressources.
- Réduction des dépendances inutiles.

## 23.2 Optimisation des API

- Pagination serveur.
- Cache intelligent.
- Éviter les requêtes répétitives.
- Annuler les requêtes devenues inutiles.
- Limiter les données téléchargées.

## 23.3 Objectifs de performance

Objectifs indicatifs sur les pages principales :

| Indicateur         | Objectif                 |
| ------------------ | ------------------------ |
| LCP                | ≤ 2,5 secondes           |
| INP                | ≤ 200 ms                 |
| CLS                | ≤ 0,1                    |
| Chargement initial | Optimisé selon le réseau |
| Navigation interne | Rapide et fluide         |

Les Core Web Vitals devront être mesurés sur des appareils et connexions représentatifs.

## 23.4 Gestion mémoire

Les développeurs devront éviter :

- Les fuites mémoire.
- Les abonnements non nettoyés.
- Les composants inutilement volumineux.
- Les états dupliqués.
- Les événements non supprimés.

# 24. INTERNATIONALISATION

ServiceFlow devra être conçu pour prendre en charge plusieurs langues.

Langues initiales recommandées :

- Français.
- Anglais.

Architecture prévue pour ajouter d'autres langues.

Le système devra gérer :

- Traduction des interfaces.
- Formats de dates.
- Formats horaires.
- Devises.
- Formats numériques.
- Fuseaux horaires.

Les données métier devront respecter les paramètres régionaux de l'entreprise et les préférences applicables à l'utilisateur.

Aucun texte visible important ne devra être codé en dur dans les composants sans passer par le système de traduction.

# 25. PERSONNALISATION DE L'INTERFACE

ServiceFlow pourra proposer :

- Mode clair.
- Mode sombre.
- Logo de l'entreprise.
- Nom de l'espace de travail.
- Préférences de navigation.
- Préférences de langue.
- Préférences de format.
- Personnalisation du dashboard.

La personnalisation devra respecter les limites définies par les offres d'abonnement et les permissions.

# 26. PWA ET INSTALLATION

ServiceFlow devra être installable comme une Progressive Web App.

## 26.1 Manifest

Le manifest devra définir :

- Nom de l'application.
- Nom court.
- Icônes.
- Couleur du thème.
- Couleur de fond.
- Mode d'affichage.
- URL de démarrage.

## 26.2 Installation

L'utilisateur devra pouvoir installer ServiceFlow lorsque son navigateur et son appareil le permettent.

## 26.3 Mise à jour

La PWA devra gérer les nouvelles versions.

En cas de nouvelle version :

- Détecter la disponibilité.
- Informer l'utilisateur.
- Permettre le rechargement.
- Éviter les mélanges entre anciens et nouveaux fichiers.

## 26.4 Compatibilité

Les fonctionnalités PWA devront être adaptées aux capacités réelles des navigateurs.

Une solution alternative devra être prévue lorsque certaines fonctionnalités ne sont pas prises en charge.

# 27. TESTS FRONTEND

Le frontend devra disposer d'une stratégie de tests structurée.

## 27.1 Tests unitaires

Technologies recommandées :

- Vitest.
- Vue Test Utils.

Objectifs :

- Tester les composants.
- Tester les composables.
- Tester les fonctions utilitaires.
- Tester les validations.

## 27.2 Tests d'intégration

Tester :

- Formulaires.
- Navigation.
- Services API.
- Gestion des permissions.
- Gestion des erreurs.
- États de chargement.

## 27.3 Tests end-to-end

Technologie recommandée :

- Playwright.

Scénarios :

- Connexion.
- Déconnexion.
- Création d'un client.
- Création d'une facture.
- Enregistrement d'un paiement.
- Gestion des rendez-vous.
- Gestion des utilisateurs.
- Gestion des permissions.

## 27.4 Tests responsive

Les interfaces devront être testées sur :

- Mobile.
- Tablette.
- Ordinateur.

## 27.5 Tests PWA

Tester :

- Installation.
- Cache.
- Fonctionnement hors ligne.
- Synchronisation.
- Mise à jour.
- Notifications push lorsque prises en charge.

# 28. SÉCURITÉ FRONTEND

Le frontend devra appliquer les exigences du document 20.

Principales règles :

1. Ne jamais stocker de mots de passe.
2. Ne jamais exposer de clés secrètes.
3. Éviter le stockage persistant de tokens sensibles.
4. Respecter les protections CSRF applicables.
5. Échapper les contenus non fiables.
6. Éviter l'utilisation dangereuse de HTML dynamique.
7. Respecter les politiques CSP.
8. Contrôler les permissions côté interface.
9. Nettoyer les données sensibles lors de la déconnexion.
10. Ne jamais considérer le frontend comme une autorité de sécurité.

La sécurité réelle devra toujours être appliquée côté Laravel.

# 29. GESTION DES RÔLES ET PERMISSIONS

Le frontend devra exploiter les informations de permissions retournées par l'API.

Exemples :

- dashboard.view
- customers.view
- customers.create
- customers.update
- customers.delete
- invoices.view
- invoices.create
- invoices.update
- payments.view
- payments.create
- employees.manage
- reports.view
- settings.manage

Les permissions devront correspondre au système RBAC défini dans le document 20.

Le frontend devra pouvoir :

- Masquer les menus non autorisés.
- Désactiver certaines actions.
- Bloquer les navigations interdites.
- Afficher un message d'accès refusé.

Toute autorisation devra néanmoins être revérifiée par le backend.

# 30. GESTION MULTI-TENANT

ServiceFlow étant un SaaS multi-tenant, le frontend devra respecter le contexte de l'entreprise active.

Exigences :

- Afficher les informations de l'entreprise active.
- Séparer les espaces de travail.
- Isoler les caches.
- Réinitialiser les données lors d'un changement de contexte.
- Empêcher l'affichage accidentel des données d'une autre entreprise.
- Respecter les permissions de l'utilisateur dans chaque contexte.

Le frontend ne devra jamais considérer un identifiant d'entreprise fourni par le navigateur comme une preuve d'autorisation.

Le backend restera responsable de l'isolation effective.

# 31. LOGGING ET SURVEILLANCE FRONTEND

Le frontend devra prévoir un système de remontée des erreurs.

Les événements pourront inclure :

- Erreurs JavaScript.
- Erreurs réseau.
- Échecs de chargement.
- Erreurs de navigation.
- Problèmes de performance.

Les outils pourront être ajoutés selon les besoins du projet.

Les données personnelles et informations sensibles devront être exclues des journaux.

# 32. ENVIRONNEMENTS FRONTEND

Trois environnements seront utilisés :

### Développement

Pour le travail des développeurs.

### Staging

Pour les tests et validations avant publication.

### Production

Pour les utilisateurs réels.

Les configurations devront être séparées.

Les variables sensibles ne devront jamais être intégrées dans les fichiers distribués au navigateur.

# 33. CONVENTIONS DE DÉVELOPPEMENT

Les développeurs devront respecter les conventions suivantes :

- TypeScript obligatoire pour le code applicatif.
- Noms de composants explicites.
- Composants réutilisables.
- Fonctions courtes et spécialisées.
- Typage des réponses API.
- Gestion centralisée des erreurs.
- Séparation logique métier et présentation.
- Validation des formulaires.
- Tests des fonctionnalités critiques.
- Documentation des composants complexes.

Les composants devront privilégier une responsabilité unique.

# 34. CRITÈRES DE VALIDATION DU FRONTEND

Une fonctionnalité frontend sera considérée comme terminée lorsque :

1. Son interface respecte le Design System.
2. Elle fonctionne sur mobile.
3. Elle fonctionne sur tablette.
4. Elle fonctionne sur ordinateur.
5. Elle communique correctement avec les API.
6. Elle respecte les permissions.
7. Elle gère les états de chargement.
8. Elle gère les erreurs.
9. Elle gère les états vides.
10. Elle est suffisamment accessible.
11. Elle respecte les règles de sécurité.
12. Elle dispose des tests nécessaires.
13. Elle ne provoque pas de régression sur les autres modules.

# 35. COHÉRENCE AVEC LES AUTRES DOCUMENTS

Ce document dépend directement des spécifications précédentes.

| Document                    | Relation avec le document 23     |
| --------------------------- | -------------------------------- |
| 07 — Technical Architecture | Architecture technique générale  |
| 15 — Integrations           | Services externes                |
| 16 — Subscription & Billing | Fonctionnalités selon abonnement |
| 17 — Super Admin            | Interfaces d'administration      |
| 18 — Onboarding             | Parcours d'inscription           |
| 19 — Notifications          | Notifications frontend           |
| 20 — Security               | Sécurité et permissions          |
| 21 — Database & Data Model  | Structure des données            |
| 22 — API Architecture       | Communication frontend/backend   |

## 35.1 Dépendance avec le document 21

Les structures affichées dans les pages devront correspondre aux données réellement disponibles dans la base.

Les relations entre les entités devront être respectées.

## 35.2 Dépendance avec le document 22

Chaque fonctionnalité frontend devra être associée à un endpoint existant ou officiellement prévu.

Aucun développeur ne devra inventer un endpoint sans validation de l'architecture API.

## 35.3 Contrôle de cohérence obligatoire

Avant le développement :

- Vérifier les ressources API.
- Vérifier les méthodes HTTP.
- Vérifier les formats JSON.
- Vérifier les règles de pagination.
- Vérifier les permissions.
- Vérifier les relations entre les données.
- Vérifier les réponses d'erreur.
- Vérifier les opérations hors ligne autorisées.

# 36. LIVRABLES ATTENDUS

L'équipe frontend devra produire :

1. Architecture complète du projet.
2. Configuration Vue.js et TypeScript.
3. Système de navigation.
4. Design System.
5. Bibliothèque de composants.
6. Layout principal.
7. Interface d'authentification.
8. Dashboard principal.
9. Interface Super Admin.
10. Interfaces des modules métier.
11. Système de formulaires.
12. Système de tableaux.
13. Gestion des états.
14. Couche de communication API.
15. Gestion des permissions.
16. Gestion des erreurs.
17. Fonctionnalités PWA.
18. Gestion du mode hors ligne.
19. Tests frontend.
20. Documentation technique.

# 37. PRINCIPES NON NÉGOCIABLES

Les règles suivantes sont obligatoires :

- Toutes les interfaces doivent respecter le Design System.
- Tous les modules doivent utiliser les composants communs lorsque cela est pertinent.
- Toutes les données métier doivent provenir des API autorisées.
- Aucune règle de sécurité ne doit reposer uniquement sur le frontend.
- Toutes les pages principales doivent être responsive.
- Toutes les opérations importantes doivent gérer les erreurs.
- Les données multi-tenant doivent rester isolées.
- Les fonctionnalités hors ligne doivent être explicitement contrôlées.
- Les performances doivent être mesurées.
- Les composants doivent rester maintenables et évolutifs.
- Toute nouvelle fonctionnalité doit respecter les documents de référence.

# 38. CONCLUSION

Le frontend de ServiceFlow doit être conçu comme une véritable application SaaS professionnelle et non comme une simple collection de pages web.

Son architecture devra permettre d'intégrer progressivement de nouveaux modules, de nouveaux utilisateurs, de nouvelles entreprises et de nouvelles fonctionnalités sans remettre en question les fondations techniques.

L'expérience utilisateur devra rester cohérente sur tous les appareils.

La séparation entre frontend, backend, API et base de données devra être rigoureusement respectée.

Ce document constitue la référence officielle pour la conception et le développement de l'interface utilisateur de ServiceFlow.

**FIN DU DOCUMENT 23 — FRONTEND_ARCHITECTURE_AND_UI_UX_SPECIFICATIONS**

---

# VALIDATION DU DOCUMENT 23

Nous avons maintenant défini les grandes orientations de l'architecture frontend de ServiceFlow.

Quelques décisions techniques importantes sont fixées :

| Élément                   | Choix retenu         |
| ------------------------- | -------------------- |
| Architecture              | PWA                  |
| Framework                 | Vue.js 3             |
| Langage                   | TypeScript           |
| Build                     | Vite                 |
| CSS                       | Tailwind CSS         |
| Composants UI             | PrimeVue             |
| Navigation                | Vue Router           |
| États globaux             | Pinia                |
| Cache API                 | TanStack Query       |
| Requêtes HTTP             | Axios                |
| Backend                   | Laravel              |
| Communication             | API REST             |
| Fonctionnement hors ligne | Service Worker       |
| Tests                     | Vitest et Playwright |

**Une précision technique :** ces choix constituent la stack frontend proposée. Ils devront être confrontés au document 07 pour éviter toute contradiction avec les décisions architecturales déjà prises.

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant **23 grands documents de référence pour ServiceFlow**.

Je recommande de préparer :
