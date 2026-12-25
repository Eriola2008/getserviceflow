# 07 — UI/UX SPECIFICATIONS

> **Portée :** MVP V1 (cœur)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Le framework frontend retenu est React + Inertia.js (voir 02_TECHNICAL_ARCHITECTURE.md) ; toute mention de routing/état spécifique à un autre framework doit être adaptée en conséquence au moment de l'implémentation. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 12 — UI_UX_SPECIFICATIONS)_

Ce document définira précisément l'interface et l'expérience utilisateur de ServiceFlow.

Il couvrira :

1. L'organisation générale de l'application PWA.
2. La structure du tableau de bord.
3. Les menus et la navigation.
4. Toutes les pages de chaque module.
5. Les composants réutilisables.
6. Les formulaires et leurs validations.
7. Les tableaux, filtres et recherches.
8. Les fenêtres modales et confirmations.
9. Les états de chargement, erreurs et pages vides.
10. L'expérience mobile, tablette et ordinateur.
11. Les notifications visuelles.
12. Les règles d'accessibilité.
13. Le design system : couleurs, typographies, espacements, boutons et icônes.

**Pourquoi cette étape est importante :** nous avons maintenant défini les fondations techniques, les données, la sécurité, les API et le comportement métier. Il faut désormais définir exactement ce que l'utilisateur verra et comment il interagira avec chaque fonctionnalité avant de commencer à construire l'interface.

**Objectif :** obtenir une documentation suffisamment précise pour développer ServiceFlow sans improviser les écrans, les comportements ou la navigation en cours de programmation.

Nous passons maintenant au **document 07 — UI_UX_SPECIFICATIONS** de ServiceFlow.

Ce document sera la référence officielle pour concevoir et développer toutes les interfaces de notre application PWA.

Je vais le structurer comme un véritable cahier des charges professionnel destiné aux développeurs frontend, aux designers UI/UX et aux futurs intervenants du projet.

L'objectif est de définir les écrans, les composants, les interactions et les comportements avec suffisamment de précision pour éviter les décisions improvisées pendant le développement.

_(Contenu source — ancien identifiant de document : 12 — UI_UX_SPECIFICATIONS)_

**Nom du projet :** ServiceFlow  
**Type de produit :** SaaS de gestion d'activités de services  
**Architecture frontend :** Progressive Web Application (PWA)  
**Backend :** Laravel  
**Type d'interface :** Application web responsive  
**Document :** 07 — UI_UX_SPECIFICATIONS  
**Version :** 1.0  
**Statut :** Spécification de référence  
**Public cible :** Product Owner, UI/UX Designer, développeurs frontend et backend, équipe QA.

---

# 1. OBJECTIF DU DOCUMENT

## 1.1. Objectif principal

Ce document définit précisément l'interface utilisateur et l'expérience utilisateur de ServiceFlow.

Il constitue la référence pour la conception, le développement et les tests de toutes les interfaces de l'application.

Il doit permettre de répondre aux questions suivantes :

- Comment l'utilisateur accède-t-il aux différentes fonctionnalités ?
- Comment les informations sont-elles organisées ?
- Comment les utilisateurs interagissent-ils avec les différents modules ?
- Comment les formulaires sont-ils structurés ?
- Comment les données sont-elles présentées ?
- Comment l'application réagit-elle aux différentes actions ?
- Comment l'interface s'adapte-t-elle aux appareils mobiles ?
- Comment garantir une expérience cohérente dans toute l'application ?

## 1.2. Principes fondamentaux

ServiceFlow doit respecter les principes suivants :

1. Simplicité : chaque fonctionnalité doit être compréhensible.
2. Cohérence : les mêmes composants doivent avoir les mêmes comportements.
3. Rapidité : les opérations courantes doivent nécessiter le minimum d'interactions.
4. Lisibilité : les informations importantes doivent être immédiatement identifiables.
5. Responsivité : l'application doit fonctionner sur mobile, tablette et ordinateur.
6. Accessibilité : les interfaces doivent être utilisables par le plus grand nombre.
7. Sécurité : les données sensibles ne doivent jamais être exposées inutilement.
8. Prévisibilité : chaque action doit produire un résultat compréhensible.
9. Efficacité : les utilisateurs doivent pouvoir gérer leur activité sans navigation excessive.

---

# 2. ORGANISATION GÉNÉRALE DE L'APPLICATION

## 2.1. Structure générale

ServiceFlow est organisé autour de trois espaces principaux :

### A. Espace public

Accessible sans authentification.

Il comprend :

- Page de connexion.
- Page d'inscription, si l'inscription publique est activée.
- Récupération du mot de passe.
- Réinitialisation du mot de passe.
- Vérification de l'adresse e-mail.
- Pages légales.
- Page d'erreur d'accès.

### B. Espace professionnel

Accessible aux utilisateurs authentifiés disposant des permissions nécessaires.

Il comprend :

- Tableau de bord.
- Clients.
- Services.
- Rendez-vous.
- Calendrier.
- Devis.
- Factures.
- Paiements.
- Dépenses.
- Équipe et collaborateurs.
- Rapports et statistiques.
- Notifications.
- Paramètres.

### C. Espace client

Accessible aux clients disposant d'un accès client activé.

Il permet notamment de consulter :

- Les informations de leur compte.
- Leurs rendez-vous.
- Leurs réservations.
- Leurs devis.
- Leurs factures.
- Leurs paiements.
- Les documents mis à leur disposition.

L'espace client doit rester indépendant de l'espace professionnel.

Les clients ne doivent jamais accéder aux interfaces internes de gestion.

---

# 3. STRUCTURE GLOBALE DE L'INTERFACE

## 3.1. Layout principal

L'application professionnelle utilise une structure composée de :

1. Barre latérale de navigation.
2. Barre supérieure.
3. Zone principale de contenu.
4. Notifications temporaires.
5. Panneaux et fenêtres modales.
6. Navigation mobile adaptée.

## 3.2. Barre latérale

> **Implémenté partiellement :** logo, organisation active (nom + rôle) et navigation conditionnée par rôle sont en place (`app-sidebar.tsx`), rétractable sur desktop et en menu coulissant sur mobile (composant `Sidebar` shadcn/ui existant, non réécrit). Seules les entrées correspondant à des modules réellement implémentés sont affichées (Tableau de bord, Collaborateurs) — Calendrier/Rendez-vous/Clients/Services/Devis/Factures/Paiements/Dépenses/Rapports listés ci-dessous appartiennent aux Phases 4/6/7/9 non commencées (`DEVELOPMENT_RULES.md` §14 : pas de code anticipant un module non confirmé) ; à ajouter au fil de leur implémentation réelle, pas par anticipation. Pas de sélecteur multi-entreprise dans l'UI : l'architecture le permet (`organization_members` multiple par `user_id`) mais aucune interface de bascule n'existe encore.

La barre latérale constitue le principal moyen de navigation sur ordinateur.

Elle contient :

**Zone supérieure :**

- Logo ServiceFlow.
- Nom de l'entreprise active.
- Sélecteur d'entreprise si l'utilisateur possède plusieurs espaces autorisés.

**Navigation principale :**

1. Tableau de bord.
2. Calendrier.
3. Rendez-vous.
4. Clients.
5. Services.
6. Devis.
7. Factures.
8. Paiements.
9. Dépenses.
10. Équipe.
11. Rapports.

**Navigation secondaire :**

- Notifications.
- Paramètres.
- Aide et assistance.
- Déconnexion.

### Comportement

- La navigation active doit être visuellement identifiable.
- Les éléments non autorisés ne doivent pas être affichés.
- Les sous-menus doivent pouvoir être développés et réduits.
- La barre latérale doit pouvoir être réduite sur ordinateur.
- Sur mobile, elle devient un menu latéral coulissant.

La visibilité d'un menu ne constitue jamais une protection d'accès. Les permissions doivent également être contrôlées par le backend Laravel.

## 3.3. Barre supérieure

> **Implémenté partiellement :** fil d'Ariane, menu mobile et menu de compte existants (`app-sidebar-header.tsx`, `nav-user.tsx`). **Recherche globale non implémentée** — conformément à la consigne de cette refonte (« Recherche uniquement si elle est fonctionnelle ») et à `DEVELOPMENT_RULES.md` §14 : les modules qu'elle devrait interroger (clients, rendez-vous, devis, factures, services) n'existent pas encore, et `16_SEARCH_AND_FILTERING.md` est explicitement scoré V2+ dans `PROJECT_MASTER_CONTEXT.md` §4. Centre de notifications non implémenté pour la même raison (aucune notification interne, en base, n'est encore émise par un module métier).

Elle contient :

- Bouton d'ouverture du menu mobile.
- Fil d'Ariane.
- Recherche globale.
- Centre de notifications.
- Profil utilisateur.
- Menu de compte.

### Recherche globale

La recherche permet de retrouver rapidement les éléments accessibles :

- Clients.
- Rendez-vous.
- Devis.
- Factures.
- Services.

Les résultats doivent respecter les permissions et le périmètre de l'entreprise.

La recherche doit proposer :

- Une saisie progressive.
- Un indicateur de chargement.
- Des résultats regroupés par catégorie.
- Un message lorsqu'aucun résultat n'est disponible.

## 3.4. Fil d'Ariane

Exemple :

Tableau de bord > Clients > Jean Dupont

Chaque élément intermédiaire doit être cliquable lorsqu'il correspond à une page accessible.

---

# 4. DESIGN SYSTEM

Le design system définit les règles graphiques communes à toutes les interfaces.

> **Implémenté** (refonte visuelle du frontend) : la palette §4.2 est reportée fidèlement en tokens OKLCH dans `resources/css/app.css` (`:root`/`.dark`, un seul endroit, jamais de hex dispersé dans les composants — conversion vérifiée couleur par couleur depuis les codes hexadécimaux ci-dessous). Les boutons/champs/badges/cartes/tableaux/modales/tooltips/toasts/skeletons listés en §4.6 et dans ce chapitre réutilisent les composants shadcn/ui déjà présents dans `resources/js/components/ui/` (aucune deuxième implémentation créée) ; seuls `table.tsx` (absent du projet) et les variantes `success`/`warning`/`info` de `badge.tsx` ont été ajoutés. Mode sombre : au même système de tokens (pas de feuille de style séparée), basculé par la classe `.dark` déjà gérée par `use-appearance.tsx`.

## 4.1. Identité visuelle

ServiceFlow doit adopter une identité :

- Moderne.
- Professionnelle.
- Sobre.
- Accessible.
- Rassurante.
- Fonctionnelle.

L'interface ne doit pas être surchargée.

Les informations doivent rester prioritaires sur les effets décoratifs.

## 4.2. Palette de couleurs

Palette initiale recommandée :

| Élément            | Couleur            | Code    |
| ------------------ | ------------------ | ------- |
| Couleur primaire   | Bleu professionnel | #2563EB |
| Primaire foncé     | Bleu profond       | #1D4ED8 |
| Couleur secondaire | Ardoise            | #475569 |
| Succès             | Vert               | #16A34A |
| Avertissement      | Orange             | #D97706 |
| Erreur             | Rouge              | #DC2626 |
| Information        | Bleu clair         | #0284C7 |
| Fond principal     | Gris très clair    | #F8FAFC |
| Fond secondaire    | Gris clair         | #F1F5F9 |
| Texte principal    | Gris foncé         | #0F172A |
| Texte secondaire   | Gris               | #64748B |
| Bordures           | Gris clair         | #E2E8F0 |
| Surface            | Blanc              | #FFFFFF |

Les couleurs de statut doivent toujours être accompagnées d'un libellé textuel ou d'un autre indicateur compréhensible.

## 4.3. Typographie

Police recommandée :

**Inter**

Hiérarchie :

| Élément            |     Taille |
| ------------------ | ---------: |
| Titre principal H1 | 28 à 32 px |
| Titre H2           | 22 à 24 px |
| Titre H3           | 18 à 20 px |
| Texte normal       | 14 à 16 px |
| Texte secondaire   | 13 à 14 px |
| Légende            |      12 px |
| Boutons            | 14 à 15 px |

Les titres doivent respecter une hiérarchie cohérente.

## 4.4. Espacements

Utiliser une échelle basée sur 4 px.

| Token    | Valeur |
| -------- | -----: |
| space-1  |   4 px |
| space-2  |   8 px |
| space-3  |  12 px |
| space-4  |  16 px |
| space-5  |  20 px |
| space-6  |  24 px |
| space-8  |  32 px |
| space-10 |  40 px |
| space-12 |  48 px |
| space-16 |  64 px |

## 4.5. Bordures et arrondis

| Élément          |  Rayon |
| ---------------- | -----: |
| Petits éléments  |   4 px |
| Champs           |   6 px |
| Boutons          |   8 px |
| Cartes           |  12 px |
| Fenêtres modales |  12 px |
| Badges           | 999 px |

## 4.6. Boutons

Quatre styles principaux :

**Primary :**
Action principale.

Exemple : Créer un rendez-vous.

**Secondary :**
Action secondaire.

Exemple : Annuler.

**Outline :**
Action alternative.

Exemple : Exporter.

**Danger :**
Action destructive.

Exemple : Supprimer.

Chaque bouton doit disposer des états suivants :

- Normal.
- Survol.
- Focus.
- Pressé.
- Désactivé.
- Chargement.

Un bouton en chargement doit empêcher les soumissions répétées.

## 4.7. Icônes

Utiliser une bibliothèque d'icônes cohérente.

Bibliothèque recommandée : Lucide Icons.

Les icônes doivent :

- Être simples.
- Respecter une taille cohérente.
- Posséder un libellé accessible.
- Ne pas remplacer seules les libellés des actions importantes.

## 4.8. Mode sombre

Le système doit être conçu pour permettre l'ajout d'un mode sombre.

Le mode sombre n'est pas obligatoire pour la première version.

L'architecture des couleurs doit cependant utiliser des variables afin de faciliter son intégration ultérieure.

---

# 5. TABLEAU DE BORD

## 5.1. Objectif

Le tableau de bord constitue la page d'accueil de l'espace professionnel.

Il doit donner une vision synthétique de l'activité.

## 5.2. Organisation

### Zone supérieure

Afficher :

- Bonjour, [Prénom].
- Date actuelle.
- Nom de l'entreprise.
- Sélecteur de période.
- Bouton d'action rapide.

### Indicateurs principaux

Présenter les cartes suivantes :

1. Rendez-vous du jour.
2. Rendez-vous à venir.
3. Nombre de clients.
4. Devis en attente.
5. Factures impayées.
6. Chiffre d'affaires encaissé.

Chaque carte contient :

- Un titre.
- Une valeur.
- Une icône.
- Une éventuelle comparaison avec la période précédente.
- Un lien vers le module concerné.

Les indicateurs financiers doivent utiliser des données cohérentes avec les règles de calcul définies dans BUSINESS_LOGIC_AND_WORKFLOWS.

### Graphiques

Graphique 1 : évolution des revenus.

Graphique 2 : évolution du nombre de rendez-vous.

Graphique 3 : répartition des rendez-vous par statut.

Graphique 4 : répartition des revenus par service.

Les graphiques doivent proposer des périodes adaptées :

- 7 derniers jours.
- 30 derniers jours.
- 3 derniers mois.
- 12 derniers mois.

### Activité récente

Afficher les événements récents :

- Nouveau client.
- Rendez-vous créé.
- Rendez-vous modifié.
- Devis envoyé.
- Facture payée.
- Paiement enregistré.

Chaque élément doit afficher :

- Type d'événement.
- Description.
- Date et heure.
- Utilisateur responsable lorsque disponible.

### Rendez-vous à venir

Présenter une liste des prochains rendez-vous :

- Heure.
- Client.
- Service.
- Collaborateur.
- Statut.

### Actions rapides

Prévoir les raccourcis :

- Nouveau rendez-vous.
- Nouveau client.
- Nouveau devis.
- Nouvelle facture.
- Enregistrer un paiement.

Ces raccourcis doivent respecter les permissions.

---

# 6. MODULE AUTHENTIFICATION

## 6.1. Page de connexion

Éléments :

- Logo ServiceFlow.
- Titre de bienvenue.
- Champ e-mail.
- Champ mot de passe.
- Bouton afficher/masquer le mot de passe.
- Option de maintien de session si prise en charge.
- Lien mot de passe oublié.
- Bouton Se connecter.

### Validation

E-mail :

- Obligatoire.
- Format valide.

Mot de passe :

- Obligatoire.

### États

- Chargement.
- Identifiants incorrects.
- Compte non autorisé.
- Session expirée.
- Erreur serveur.
- Connexion réussie.

Les messages ne doivent pas révéler inutilement l'existence d'un compte.

## 6.2. Mot de passe oublié

Champs :

- Adresse e-mail.

Comportement :

1. L'utilisateur saisit son adresse.
2. Le système demande une réinitialisation.
3. Un message générique confirme la prise en compte.
4. L'utilisateur reçoit un lien sécurisé lorsque le compte est éligible.

## 6.3. Réinitialisation

Champs :

- Nouveau mot de passe.
- Confirmation du mot de passe.

Afficher les règles de sécurité du mot de passe.

---

# 7. MODULE CLIENTS

## 7.1. Page liste des clients

Titre : Clients.

Actions :

- Ajouter un client.
- Exporter si autorisé.

### Tableau

Colonnes :

| Colonne           | Description                     |
| ----------------- | ------------------------------- |
| Client            | Nom complet                     |
| Téléphone         | Numéro principal                |
| E-mail            | Adresse e-mail                  |
| Rendez-vous       | Nombre de rendez-vous           |
| Dernière activité | Dernière interaction pertinente |
| Statut            | État du client                  |
| Actions           | Voir, modifier, autres actions  |

### Filtres

- Recherche par nom.
- Téléphone.
- E-mail.
- Statut.
- Date de création.

### Pagination

Prévoir :

- Nombre de résultats.
- Page actuelle.
- Nombre d'éléments par page.
- Navigation entre pages.

## 7.2. Formulaire de création

Champs :

**Informations générales :**

- Prénom.
- Nom.
- Téléphone.
- E-mail.

**Informations complémentaires :**

- Adresse.
- Ville.
- Pays.
- Notes internes.

**Informations professionnelles :**

- Entreprise, si applicable.
- Identifiant fiscal, si nécessaire au contexte métier.

Les champs réellement obligatoires doivent être définis par les règles métier.

### Actions

- Enregistrer.
- Enregistrer et créer un rendez-vous.
- Annuler.

## 7.3. Fiche client

Organisation en onglets :

1. Vue générale.
2. Rendez-vous.
3. Devis.
4. Factures.
5. Paiements.
6. Historique.

### Vue générale

Afficher :

- Identité.
- Coordonnées.
- Informations complémentaires.
- Notes autorisées.
- Date de création.
- Dernière activité.

### Historique

Présenter les événements dans une chronologie.

Les notes internes ne doivent jamais être visibles dans l'espace client.

## 7.4. Modification et suppression

La modification doit utiliser un formulaire prérempli.

La suppression doit être soumise aux règles de conservation des données et aux contraintes relationnelles.

Si des documents ou transactions sont associés au client, le système doit appliquer les règles métier de conservation et ne pas supprimer les données historiques nécessaires.

---

# 8. MODULE SERVICES ET CONTRATS

## 8.1. Liste des services

Colonnes :

- Nom.
- Description.
- Durée.
- Prix.
- Devise.
- TVA.
- Statut.
- Actions.

Filtres :

- Nom.
- Statut.
- Fourchette de prix.

> Catégorie et habilitation par collaborateur sont reportées en V2 (décision Phase 6, point 3) — ni colonnes, ni filtres correspondants en V1.

## 8.2. Création d'un service

Champs :

- Nom.
- Description.
- Prix par défaut.
- Durée estimée.
- Taux de TVA.
- Devise.
- Statut actif/inactif.

## 8.3. Fiche service

Afficher :

- Informations principales.
- Prix par défaut.
- Durée estimée.
- Taux de TVA.
- Statut.
- Historique d'utilisation (contrats l'utilisant).

Un service n'est jamais supprimé physiquement depuis l'interface (seule la désactivation est possible, `06_BUSINESS_LOGIC.md` §6.3) — ses contrats existants conservent toutes leurs informations même après désactivation.

## 8.4. Liste des contrats

Colonnes :

- Client.
- Service.
- Titre.
- Prix contractuel.
- Fréquence.
- Statut.
- Date de début.
- Date de fin.
- Actions.

Filtres :

- Client.
- Service.
- Statut.
- Fréquence.

## 8.5. Création d'un contrat

Formulaire organisé en sections.

### Section 1 : Client et service

- Sélectionner un client existant.
- Sélectionner un service **actif** existant (un service désactivé n'apparaît pas dans la liste).

### Section 2 : Tarification contractuelle

- Prix proposé par défaut = prix catalogue du service sélectionné, modifiable (devient le prix contractuel, indépendant du catalogue dès l'enregistrement — `06_BUSINESS_LOGIC.md` §6.5).
- Taux de TVA proposé par défaut = taux catalogue, modifiable de la même façon.
- Devise proposée par défaut = devise du service sélectionné, modifiable. Si l'utilisateur change la devise, le prix affiché n'est **jamais converti automatiquement** — un message doit rappeler que le montant doit être ajusté manuellement (`06_BUSINESS_LOGIC.md` §6.5).

### Section 3 : Récurrence

- Fréquence (une fois / quotidien / hebdomadaire / mensuel).
- Champs dépendants de la fréquence : jours de la semaine (hebdomadaire) ou jour du mois (mensuel).
- Heure de début.
- Date de début de la règle, date de fin de la règle (optionnelle).

### Section 4 : Dates et informations complémentaires

- Date de début du contrat.
- Date de fin du contrat (optionnelle).
- Notes.

## 8.6. Fiche contrat

Afficher :

- Client et service (lien vers la fiche service, même si désactivé depuis).
- Prix contractuel et TVA convenus (jamais recalculés depuis le catalogue).
- Statut courant.
- Règle de récurrence en langage lisible.
- Dates de début et de fin.
- Historique des transitions de statut.
- Notes.

## 8.7. Transitions de statut d'un contrat

Actions disponibles selon le statut courant, réservées à Owner et Manager (`04_SECURITY_AND_PERMISSIONS.md` §3.1) :

- Statut `Actif` : mettre en pause, terminer, annuler.
- Statut `En pause` : réactiver, terminer, annuler.
- Statuts `Terminé` / `Annulé` : aucune action de transition (statuts terminaux).

---

# 9. MODULE RENDEZ-VOUS

## 9.1. Liste des rendez-vous

Colonnes :

- Date.
- Heure.
- Client.
- Service.
- Collaborateur.
- Durée.
- Statut.
- Actions.

Filtres :

- Date.
- Période.
- Client.
- Collaborateur.
- Service.
- Statut.

## 9.2. Création d'un rendez-vous

Formulaire organisé en sections.

### Section 1 : Client

- Sélectionner un client existant.
- Ajouter un nouveau client si autorisé.

### Section 2 : Service

- Sélection du service.
- Affichage du prix.
- Affichage de la durée.

### Section 3 : Planification

- Date.
- Heure de début.
- Heure de fin calculée.
- Collaborateur.
- Disponibilité.

### Section 4 : Informations complémentaires

- Notes internes.
- Instructions éventuelles.

### Validation

Le système doit contrôler :

- La validité de la date.
- La disponibilité du collaborateur.
- Les horaires autorisés.
- Les chevauchements.
- Les règles de réservation.
- Les contraintes liées au service.

L'interface doit afficher les erreurs retournées par l'API.

## 9.3. Calendrier

Trois vues :

- Jour.
- Semaine.
- Mois.

### Vue jour

Afficher les rendez-vous selon leurs heures.

### Vue semaine

Afficher les jours et les rendez-vous correspondants.

### Vue mois

Afficher une synthèse quotidienne.

### Interactions

- Navigation temporelle.
- Retour à aujourd'hui.
- Filtrage par collaborateur.
- Filtrage par statut.
- Ouverture d'un rendez-vous.
- Création depuis une plage horaire si autorisée.

Toute modification de date ou d'heure doit être validée par le backend.

## 9.4. Détail d'un rendez-vous

Afficher :

- Client.
- Service.
- Collaborateur.
- Date.
- Heure.
- Durée.
- Statut.
- Notes.
- Historique des changements.

Actions selon permissions et statut :

- Modifier.
- Confirmer.
- Annuler.
- Marquer comme terminé.
- Marquer comme absent.

Les actions doivent respecter le cycle de vie défini dans BUSINESS_LOGIC_AND_WORKFLOWS.

## 9.5. Module Checklists et rapports d'intervention (Phase 8, section absente de la documentation source — ajoutée lors de l'implémentation)

> Ne pas confondre avec le « MODULE RAPPORTS » (§15) : celui-ci couvre les rapports analytiques/financiers (Phase 9+), un concept entièrement distinct des rapports d'intervention définis ici (`06_BUSINESS_LOGIC.md` §7.10).

### 9.5.1. Liste des checklists

Réservée à owner/manager (employee : lecture seule du catalogue, même pattern que le module Services).

Colonnes : nom, service associé (ou générique), nombre d'éléments, statut (active/inactive), actions.

### 9.5.2. Création et modification d'une checklist

- Nom.
- Service associé (optionnel).
- Éléments : libellé + ordre, ajout/suppression/réorganisation dans le formulaire avant enregistrement.
- Pas de suppression de checklist depuis l'interface — uniquement activation/désactivation.

### 9.5.3. Soumission d'un rapport d'intervention

Accessible depuis la fiche d'une intervention `completed` uniquement (bouton absent/désactivé sinon, avec message explicite).

Formulaire organisé en sections :

- **Checklist** (optionnelle) : sélection parmi les checklists actives de l'organisation (filtrées par service de l'intervention en priorité, les checklists génériques restant disponibles) ; une fois choisie, chaque élément s'affiche avec un contrôle conforme/non conforme et un commentaire optionnel.
- **Notes** : champ libre.
- **Photos** : prise/sélection depuis le téléphone (réutilise le composant de photos déjà existant sur la fiche intervention), association automatique au rapport en cours de soumission.

Aucun champ d'auteur ou de date : déterminés côté serveur.

### 9.5.4. Historique des rapports d'une intervention

Affiché sur la fiche intervention : liste chronologique de tous les rapports soumis (initial et corrections), chacun affichant auteur, date, statut des éléments de checklist (au moment de la soumission, jamais recalculé), notes et photos rattachées.

Chaque rapport est en lecture seule après soumission. Une action « Corriger » (si autorisé) ouvre le même formulaire que 9.5.3, pré-rempli à partir du rapport corrigé, et crée un nouveau rapport distinct relié à l'ancien — jamais une modification en place.

---

# 10. MODULE DEVIS

## 10.1. Liste des devis

Colonnes :

- Numéro.
- Client.
- Date de création.
- Date d'expiration.
- Montant.
- Statut.
- Actions.

Filtres :

- Numéro.
- Client.
- Date.
- Statut.
- Montant.

## 10.2. Création d'un devis

### Informations générales

- Client.
- Date.
- Date d'expiration.
- Devise.

### Lignes du devis

Chaque ligne contient :

- Description.
- Quantité.
- Prix unitaire.
- Remise éventuelle.
- Total de ligne.

### Totaux

Afficher :

- Sous-total.
- Remises.
- Taxes.
- Total TTC.

Les calculs doivent provenir des règles métier du backend.

### Informations supplémentaires

- Conditions.
- Notes.
- Mentions légales applicables.

## 10.3. Aperçu du devis

Présenter une prévisualisation fidèle au document PDF.

Actions :

- Enregistrer comme brouillon.
- Prévisualiser.
- Télécharger.
- Envoyer.
- Modifier.

Les actions disponibles dépendent du statut du devis.

## 10.4. Détail du devis

Afficher :

- Informations client.
- Lignes.
- Totaux.
- Dates.
- Statut.
- Historique.

---

# 11. MODULE FACTURES

## 11.1. Liste des factures

Colonnes :

- Numéro.
- Client.
- Date d'émission.
- Date d'échéance.
- Montant total.
- Montant payé.
- Reste à payer.
- Statut.
- Actions.

Filtres :

- Client.
- Date.
- Statut.
- Numéro.
- Montant.

## 11.2. Création d'une facture

Informations :

- Client.
- Date d'émission.
- Date d'échéance.
- Référence éventuelle au devis.
- Lignes de facturation.
- Quantités.
- Prix unitaires.
- Remises.
- Taxes.
- Notes.

## 11.3. Aperçu de la facture

Afficher :

- Identité de l'entreprise.
- Coordonnées.
- Identité du client.
- Numéro de facture.
- Dates.
- Lignes.
- Totaux.
- Taxes.
- Informations de paiement.
- Mentions légales.

## 11.4. Détail de facture

Afficher :

- Informations générales.
- Total.
- Montant encaissé.
- Solde restant.
- Échéance.
- Historique des paiements.
- Historique des modifications autorisées.

Actions :

- Télécharger PDF.
- Envoyer.
- Enregistrer un paiement.
- Consulter les paiements.

Les modifications et annulations doivent respecter les règles légales et métier applicables.

---

# 12. MODULE PAIEMENTS

## 12.1. Liste des paiements

Colonnes :

- Référence.
- Client.
- Facture associée.
- Date.
- Montant.
- Moyen de paiement.
- Statut.

Filtres :

- Période.
- Client.
- Facture.
- Moyen de paiement.
- Statut.

## 12.2. Enregistrement d'un paiement

Champs :

- Facture.
- Montant.
- Date.
- Moyen de paiement.
- Référence de transaction.
- Note éventuelle.

Le montant ne doit pas dépasser le solde autorisé selon les règles métier.

## 12.3. Détail du paiement

Afficher :

- Référence.
- Facture.
- Client.
- Montant.
- Moyen de paiement.
- Date.
- Statut.
- Informations de remboursement si disponibles.

## 12.4. Remboursements

Les remboursements doivent être présentés dans un espace dédié du détail du paiement.

L'interface doit :

- Afficher les montants déjà remboursés.
- Afficher le montant remboursable.
- Demander confirmation.
- Présenter le statut du remboursement.

Les règles de remboursement sont exclusivement déterminées par le backend.

---

# 13. MODULE DÉPENSES

## 13.1. Liste des dépenses

Colonnes :

- Description.
- Catégorie.
- Date.
- Fournisseur.
- Montant.
- Statut.
- Actions.

Filtres :

- Période.
- Catégorie.
- Fournisseur.
- Montant.

## 13.2. Création d'une dépense

Champs :

- Description.
- Catégorie.
- Fournisseur.
- Date.
- Montant.
- Devise.
- Mode de paiement.
- Référence.
- Justificatif éventuel.
- Notes.

## 13.3. Détail

Afficher :

- Informations de la dépense.
- Justificatif.
- Historique.
- Utilisateur ayant enregistré la dépense.

Les documents justificatifs doivent être accessibles uniquement aux personnes autorisées.

---

# 14. MODULE ÉQUIPE

## 14.1. Liste des collaborateurs

> **Implémenté** (`organization/collaborators.tsx`) : nom, e-mail, rôle, statut, date d'ajout, actions — avec données réelles (`OrganizationMemberController::index`), jamais de valeurs simulées. **Écart assumé :** pas de colonne téléphone — absente du schéma `organization_members`/`users` (`03_DATABASE_SCHEMA.md` §2-3) ; à ajouter au schéma avant de l'afficher, pas l'inverse. Actions disponibles selon permissions réelles calculées côté serveur (`member.can.update_role/deactivate/reactivate`, jamais déduites côté client) : changement de rôle (manager/employé uniquement), désactivation, réactivation.

Colonnes :

- Nom.
- E-mail.
- Téléphone.
- Rôle.
- Statut.
- Date d'ajout.
- Actions.

## 14.2. Invitation d'un collaborateur

> **Correction Phase 8 :** le champ « Permissions complémentaires si autorisées » ci-dessous est retiré — il contredisait le RBAC à 3 rôles fixes sans permissions personnalisées (`02_TECHNICAL_ARCHITECTURE.md` §6, `04_SECURITY_AND_PERMISSIONS.md` §3). Rôle limité à `manager`/`employee` ; `owner` ne peut jamais être attribué par invitation.
>
> **Implémenté** : `invite-collaborator-dialog.tsx` (fenêtre modale), liste des invitations en attente/historique avec actions renvoyer/annuler (`invitation-row-actions.tsx`), page publique d'acceptation (`auth/accept-invitation.tsx`) couvrant invitation invalide, création de compte, et acceptation par un utilisateur déjà connecté — avec détection explicite d'une adresse e-mail non correspondante.

Champs :

- Adresse e-mail.
- Rôle (Manager ou Employee).

Actions :

- Envoyer invitation.
- Annuler.

## 14.3. Profil collaborateur

Afficher :

- Identité.
- Coordonnées.
- Rôle.
- Permissions.
- Disponibilités.
- Activité autorisée.

## 14.4. Gestion des rôles

L'interface doit permettre de visualiser les permissions attribuées.

Les permissions sont organisées par module.

Exemples :

| Module      | Permissions possibles            |
| ----------- | -------------------------------- |
| Clients     | Voir, créer, modifier, supprimer |
| Rendez-vous | Voir, créer, modifier, annuler   |
| Devis       | Voir, créer, modifier, envoyer   |
| Factures    | Voir, créer, envoyer             |
| Paiements   | Voir, enregistrer                |
| Dépenses    | Voir, créer, modifier            |
| Rapports    | Consulter, exporter              |
| Équipe      | Voir, gérer                      |

Les permissions sensibles ne doivent être modifiables que par les utilisateurs autorisés.

---

# 15. MODULE RAPPORTS

## 15.1. Tableau de rapports

Prévoir les rapports suivants :

### Rapport financier

- Chiffre d'affaires.
- Paiements encaissés.
- Factures impayées.
- Dépenses.
- Solde des paiements.

### Rapport des rendez-vous

- Nombre total.
- Rendez-vous terminés.
- Rendez-vous annulés.
- Rendez-vous en attente.
- Répartition par période.

### Rapport clients

- Nombre de nouveaux clients.
- Clients actifs.
- Évolution de la clientèle.

### Rapport services

- Services les plus utilisés.
- Revenus par service.
- Nombre de prestations.

## 15.2. Filtres

- Date de début.
- Date de fin.
- Collaborateur.
- Service.
- Catégorie.

## 15.3. Exportation

Formats prévus :

- PDF.
- CSV.
- Excel, si pris en charge.

L'exportation doit respecter les permissions.

---

# 16. MODULE NOTIFICATIONS

## 16.1. Centre de notifications

Afficher :

- Notifications non lues.
- Notifications lues.
- Date.
- Type.
- Description.

## 16.2. Types de notifications

- Nouveau rendez-vous.
- Rendez-vous modifié.
- Rendez-vous annulé.
- Nouveau devis.
- Devis accepté ou refusé.
- Nouvelle facture.
- Paiement reçu.
- Remboursement effectué.
- Invitation collaborateur.

## 16.3. Interactions

- Marquer comme lu.
- Marquer toutes comme lues.
- Ouvrir l'élément concerné.
- Consulter l'historique.

Les notifications doivent respecter les préférences et permissions de chaque utilisateur.

---

# 17. PARAMÈTRES

## 17.1. Paramètres de l'entreprise

- Nom commercial.
- Logo.
- Adresse.
- Téléphone.
- E-mail.
- Site internet.
- Informations fiscales.
- Devise principale.

## 17.2. Paramètres de facturation

- Préfixe des factures.
- Préfixe des devis.
- Conditions de paiement.
- Informations bancaires.
- Mentions légales.
- Taxes applicables.

Les modifications de paramètres ne doivent pas modifier rétroactivement les documents déjà émis.

## 17.3. Paramètres de réservation

- Horaires d'ouverture.
- Jours travaillés.
- Durées.
- Disponibilités.
- Délais de réservation.
- Règles d'annulation.

## 17.4. Paramètres du compte

- Nom.
- E-mail.
- Téléphone.
- Mot de passe.
- Préférences de notification.
- Préférences d'affichage.

---

# 18. ESPACE CLIENT

## 18.1. Tableau de bord client

Afficher :

- Bienvenue.
- Prochain rendez-vous.
- Rendez-vous récents.
- Devis disponibles.
- Factures à régler.
- Historique des paiements.

## 18.2. Mes rendez-vous

Afficher :

- Date.
- Heure.
- Service.
- Collaborateur.
- Statut.

Actions possibles selon les règles de réservation :

- Consulter.
- Demander une modification.
- Demander une annulation.

## 18.3. Mes devis

Afficher :

- Numéro.
- Date.
- Montant.
- Statut.

Le client peut consulter et télécharger les devis autorisés.

## 18.4. Mes factures

Afficher :

- Numéro.
- Date.
- Montant.
- Montant payé.
- Solde.
- Statut.

Le client peut télécharger les factures auxquelles il a accès.

## 18.5. Mon profil

Permettre la consultation et la modification des informations personnelles autorisées.

---

# 19. COMPOSANTS RÉUTILISABLES

Tous les modules doivent utiliser une bibliothèque commune de composants.

## 19.1. Composants de structure

- AppLayout.
- Sidebar.
- Topbar.
- PageHeader.
- Breadcrumb.
- MainContent.
- MobileNavigation.

## 19.2. Composants de formulaire

- TextInput.
- EmailInput.
- PhoneInput.
- PasswordInput.
- NumberInput.
- Textarea.
- Select.
- MultiSelect.
- DatePicker.
- TimePicker.
- DateRangePicker.
- Checkbox.
- RadioGroup.
- Switch.
- FileUpload.

## 19.3. Composants de données

- DataTable.
- Pagination.
- SearchInput.
- FilterPanel.
- SortButton.
- StatusBadge.
- UserAvatar.
- EmptyState.
- LoadingState.
- ErrorState.

## 19.4. Composants d'affichage

- Card.
- StatCard.
- ChartCard.
- Timeline.
- Tabs.
- Accordion.
- Tooltip.
- DropdownMenu.
- Breadcrumb.

## 19.5. Composants de confirmation

- Modal.
- ConfirmationDialog.
- AlertDialog.
- Toast.
- NotificationBanner.

## 19.6. Composants financiers

- CurrencyDisplay.
- InvoiceSummary.
- QuoteSummary.
- PaymentSummary.
- TaxBreakdown.
- FinancialStatusBadge.

Les montants doivent toujours être affichés avec la devise correspondante.

---

# 20. FORMULAIRES ET VALIDATIONS

## 20.1. Principes

Tous les formulaires doivent :

- Posséder un titre explicite.
- Identifier les champs obligatoires.
- Présenter les erreurs sous les champs concernés.
- Conserver les données déjà saisies lorsqu'une erreur survient.
- Afficher un état de chargement.
- Empêcher les soumissions répétées.
- Fournir une confirmation après succès.

## 20.2. Validation côté frontend

Le frontend effectue une première validation pour améliorer l'expérience utilisateur.

## 20.3. Validation côté backend

Laravel reste la source d'autorité.

Toutes les données doivent être validées côté serveur.

Les erreurs API doivent être converties en messages compréhensibles.

## 20.4. Format des erreurs

Exemple :

{
"message": "Les données fournies sont invalides.",
"errors": {
"email": [
"Cette adresse e-mail est invalide."
]
}
}

Le frontend doit associer chaque erreur au champ correspondant.

---

# 21. TABLEAUX, FILTRES ET RECHERCHES

## 21.1. Tableaux

Tous les tableaux doivent proposer :

- En-têtes explicites.
- Tri lorsque pertinent.
- Pagination.
- Recherche.
- Filtres.
- Actions.
- États de chargement.
- État vide.

## 21.2. Filtres

Les filtres doivent être combinables.

Exemple :

Afficher les rendez-vous :

- Entre deux dates.
- Pour un collaborateur.
- Avec un statut précis.

## 21.3. Persistance

Les filtres peuvent être conservés dans les paramètres de navigation afin de faciliter le retour sur une liste.

Les filtres ne doivent jamais permettre d'accéder à des données non autorisées.

---

# 22. MODALES ET CONFIRMATIONS

## 22.1. Modales simples

Utilisées pour :

- Création rapide.
- Modification simple.
- Affichage d'informations complémentaires.

## 22.2. Confirmations destructives

Toute action irréversible ou sensible doit nécessiter une confirmation explicite.

Exemple :

Titre : Confirmer la suppression ?

Message : Cette action peut être irréversible. Vérifiez les conséquences avant de continuer.

Boutons :

- Annuler.
- Confirmer.

## 22.3. Fermeture

Une modale peut être fermée par :

- Bouton de fermeture.
- Bouton Annuler.
- Touche Échap lorsque cela ne compromet pas une opération en cours.

Les formulaires comportant des modifications non enregistrées doivent avertir l'utilisateur avant fermeture.

---

# 23. ÉTATS DE L'APPLICATION

Chaque écran doit prévoir les états suivants.

## 23.1. État normal

Les données sont disponibles.

## 23.2. État de chargement

Afficher un indicateur ou des skeleton loaders.

Éviter les écrans entièrement vides.

## 23.3. État vide

Exemple :

Aucun client enregistré.

Proposer une action :

Ajouter votre premier client.

## 23.4. État d'erreur

Afficher un message compréhensible.

Proposer une nouvelle tentative lorsque cela est pertinent.

## 23.5. État hors connexion

L'application doit signaler clairement l'absence de connexion.

Les opérations nécessitant le serveur doivent être bloquées ou rester en attente selon leur nature.

Ne jamais présenter une opération comme réussie tant que sa confirmation n'a pas été obtenue.

## 23.6. État d'accès refusé

Afficher :

Vous ne disposez pas des autorisations nécessaires pour accéder à cette page.

## 23.7. Page introuvable

Afficher une page 404 avec un retour vers le tableau de bord lorsque l'utilisateur est authentifié.

---

# 24. RESPONSIVE DESIGN

## 24.1. Breakpoints

Valeurs de référence :

| Appareil     | Largeur         |
| ------------ | --------------- |
| Petit mobile | 320 à 374 px    |
| Mobile       | 375 à 767 px    |
| Tablette     | 768 à 1023 px   |
| Ordinateur   | 1024 à 1439 px  |
| Grand écran  | 1440 px et plus |

## 24.2. Mobile

Priorité :

- Navigation simplifiée.
- Boutons facilement accessibles.
- Formulaires en une colonne.
- Tableaux adaptés.
- Cartes empilées.
- Modales adaptées à la hauteur disponible.

Les tableaux complexes peuvent être transformés en listes de cartes.

Les fonctionnalités essentielles ne doivent pas être supprimées sur mobile.

## 24.3. Tablette

- Navigation latérale rétractable.
- Grilles à deux colonnes lorsque pertinent.
- Tableaux avec défilement horizontal si nécessaire.
- Formulaires adaptés.

## 24.4. Ordinateur

- Navigation latérale complète.
- Tableaux détaillés.
- Grilles multi-colonnes.
- Graphiques plus larges.
- Accès rapide aux actions.

## 24.5. Orientation

L'application doit rester utilisable en orientation portrait et paysage.

---

# 25. NOTIFICATIONS VISUELLES

## 25.1. Toasts

Quatre types :

- Succès.
- Erreur.
- Avertissement.
- Information.

Exemples :

Succès :
Client créé avec succès.

Erreur :
Impossible d'enregistrer les modifications.

Avertissement :
Cette facture arrive à échéance.

Information :
Les données sont en cours de synchronisation.

## 25.2. Durée

Durées indicatives :

- Succès : 3 à 4 secondes.
- Information : 4 secondes.
- Avertissement : 5 secondes.
- Erreur : durée suffisante pour lire et comprendre le message.

Les erreurs importantes ne doivent pas disparaître avant que l'utilisateur puisse les consulter.

---

# 26. ACCESSIBILITÉ

ServiceFlow doit viser le niveau WCAG 2.2 AA.

## 26.1. Navigation clavier

Tous les éléments interactifs doivent être accessibles au clavier.

Prévoir :

- Tab.
- Shift + Tab.
- Entrée.
- Espace.
- Échap lorsque pertinent.

## 26.2. Contraste

Respecter les ratios de contraste recommandés.

Les couleurs ne doivent pas constituer l'unique moyen de transmettre une information.

## 26.3. Labels

Chaque champ doit avoir un libellé accessible.

Les placeholders ne doivent pas remplacer les labels.

## 26.4. Lecteurs d'écran

Prévoir :

- Textes alternatifs.
- Attributs ARIA pertinents.
- Messages d'erreur annoncés.
- États accessibles.
- Titres hiérarchisés.

## 26.5. Focus

Les éléments actifs doivent présenter un indicateur de focus visible.

## 26.6. Mouvement

Limiter les animations non essentielles.

Respecter la préférence de réduction des animations du système.

---

# 27. PWA ET EXPÉRIENCE HORS LIGNE

## 27.1. Installation

L'application doit pouvoir être installée sur les appareils compatibles.

Prévoir :

- Manifest.
- Icônes.
- Nom de l'application.
- Couleur de thème.
- Écran de lancement selon les capacités de la plateforme.

## 27.2. Service Worker

Le Service Worker doit gérer les ressources statiques et les stratégies de cache autorisées.

## 27.3. Synchronisation

L'application doit distinguer :

- Données chargées depuis le serveur.
- Données disponibles en cache.
- Données non synchronisées.
- Opérations en attente.

## 27.4. Sécurité hors ligne

Les données sensibles ne doivent pas être stockées localement sans nécessité.

Les informations en cache doivent respecter les règles de sécurité et d'isolation des entreprises.

Les opérations financières et les changements sensibles doivent nécessiter une validation serveur.

## 27.5. Indicateur de connexion

Afficher un indicateur discret :

- Connecté.
- Hors connexion.
- Synchronisation en cours.
- Synchronisation échouée.

---

# 28. NAVIGATION ET ROUTES FRONTEND

Les routes suivantes constituent une organisation logique indicative.

## 28.1. Routes publiques

/login

/register

/forgot-password

/reset-password

/verify-email

## 28.2. Routes professionnelles

/app/dashboard

/app/calendar

/app/appointments

/app/appointments/create

/app/appointments/{id}

/app/clients

/app/clients/create

/app/clients/{id}

/app/services

/app/services/create

/app/services/{id}

/app/quotes

/app/quotes/create

/app/quotes/{id}

/app/invoices

/app/invoices/create

/app/invoices/{id}

/app/payments

/app/payments/{id}

/app/expenses

/app/expenses/create

/app/team

/app/team/{id}

/app/reports

/app/notifications

/app/settings

## 28.3. Routes clients

/portal/dashboard

/portal/appointments

/portal/quotes

/portal/invoices

/portal/payments

/portal/profile

Ces routes sont des propositions de structure frontend.

Elles devront être harmonisées avec les routes API Laravel du document 05 — API_SPECIFICATIONS.

---

# 29. SÉCURITÉ DE L'INTERFACE

L'interface doit respecter le document 04 — SECURITY_AND_PERMISSIONS.

Règles obligatoires :

1. Masquer les fonctionnalités non autorisées.
2. Contrôler les permissions avant chaque action.
3. Ne jamais considérer le frontend comme une protection suffisante.
4. Ne pas exposer les identifiants ou informations sensibles inutilement.
5. Ne pas afficher les données d'une autre entreprise.
6. Protéger les fichiers et documents.
7. Contrôler les accès directs aux routes.
8. Prévoir la gestion des sessions expirées.
9. Éviter l'exposition d'informations confidentielles dans les notifications.
10. Ne jamais considérer une donnée mise en cache comme une preuve d'autorisation actuelle.

---

# 30. PERFORMANCE DE L'INTERFACE

Objectifs :

- Chargement rapide des pages.
- Chargement progressif des données.
- Pagination côté serveur.
- Chargement différé des modules lourds.
- Optimisation des images.
- Réduction des requêtes inutiles.
- Mise en cache maîtrisée.
- Prévention des soumissions répétées.

Les indicateurs Core Web Vitals doivent être suivis.

Objectifs recommandés :

| Indicateur | Objectif       |
| ---------- | -------------- |
| LCP        | ≤ 2,5 secondes |
| INP        | ≤ 200 ms       |
| CLS        | ≤ 0,1          |

Ces objectifs sont mesurés dans des conditions représentatives d'utilisation.

---

# 31. ORGANISATION DES COMPOSANTS FRONTEND

Le code frontend doit être organisé de manière modulaire.

Structure indicative :

resources/

js/

    app/

      layouts/

        AppLayout

        AuthLayout

        ClientPortalLayout

      components/

        ui/

          Button

          Input

          Select

          Modal

          Badge

          Card

          Table

          Pagination

          Toast

        forms/

        navigation/

        feedback/

        charts/

      modules/

        dashboard/

        appointments/

        calendar/

        clients/

        services/

        quotes/

        invoices/

        payments/

        expenses/

        team/

        reports/

        notifications/

        settings/

        client-portal/

      services/

      composables/

      stores/

      utils/

      router/

      styles/

La structure définit une organisation logique et pourra être adaptée au framework frontend retenu.

---

# 32. PRINCIPES D'INTERACTION

## 32.1. Retour utilisateur

Chaque action doit produire un retour visuel compréhensible.

## 32.2. Prévention des erreurs

Les actions dangereuses doivent être clairement identifiées.

## 32.3. Cohérence

Un même type d'action doit utiliser les mêmes composants et les mêmes comportements.

## 32.4. Réduction des interactions

Les opérations fréquentes doivent être accessibles rapidement.

## 32.5. Conservation des données

Lorsqu'une erreur réseau survient, l'interface doit préserver autant que possible les données saisies.

## 32.6. Confirmation des opérations

Les opérations importantes doivent être confirmées par le serveur avant d'être considérées comme terminées.

---

# 33. CRITÈRES DE QUALITÉ UI/UX

Une fonctionnalité ne peut être considérée comme terminée que si :

- Son interface est cohérente avec le design system.
- Elle fonctionne sur mobile.
- Elle fonctionne sur ordinateur.
- Les permissions sont respectées.
- Les validations sont opérationnelles.
- Les erreurs sont compréhensibles.
- Les états de chargement sont présents.
- Les états vides sont prévus.
- Les confirmations sont adaptées.
- Les interactions clavier sont fonctionnelles.
- Les données sont correctement présentées.
- Les tests frontend sont réalisés.
- Les tests d'intégration avec l'API sont validés.

---

# 34. PRIORITÉS DE DÉVELOPPEMENT UI/UX

> **Clarification (correction Phase 6) :** la numérotation « PHASE 1 » à « PHASE 6 » ci-dessous est un séquencement **indicatif** de priorités de conception UI/UX, propre à ce document et antérieur à la consolidation d'`IMPLEMENTATION_ROADMAP.md`. Elle ne correspond à **aucune** des 11 phases numérotées de ce dernier et ne doit jamais lui être assimilée. Elle couvre aussi, à titre indicatif pour la conception future, des fonctionnalités V2/V3 (ex. Devis, Portail client) : leur présence ici ne vaut pas confirmation de périmètre V1. Seul `01_MVP_SPECIFICATIONS.md` fait foi pour le périmètre V1, et `IMPLEMENTATION_ROADMAP.md` pour l'ordre réel de développement.

Le développement doit être organisé progressivement.

## PHASE 1 — FONDATIONS

- Design system.
- Layout principal.
- Navigation.
- Authentification.
- Gestion des sessions.
- Responsive design.
- Composants communs.

## PHASE 2 — GESTION OPÉRATIONNELLE

- Tableau de bord.
- Clients.
- Services.
- Rendez-vous.
- Calendrier.

## PHASE 3 — GESTION FINANCIÈRE

- Devis.
- Factures.
- Paiements.
- Dépenses.
- Documents PDF.

## PHASE 4 — GESTION COLLABORATIVE

- Équipe.
- Rôles.
- Permissions.
- Notifications.

## PHASE 5 — PILOTAGE

- Rapports.
- Statistiques.
- Exports.

## PHASE 6 — ESPACE CLIENT ET PWA

- Portail client.
- Installation PWA.
- Gestion hors ligne.
- Synchronisation.
- Optimisation mobile.

---

# 35. LIVRABLES ATTENDUS AVANT LE DÉVELOPPEMENT

Avant de commencer l'intégration complète, les livrables suivants doivent être préparés :

1. Maquettes basse fidélité des écrans principaux.
2. Maquettes haute fidélité.
3. Design system documenté.
4. Bibliothèque de composants.
5. Prototype interactif.
6. Version mobile des écrans essentiels.
7. Version ordinateur des écrans essentiels.
8. Documentation des interactions.
9. Documentation des états d'erreur.
10. Validation des parcours utilisateurs.

---

# 36. DÉFINITION DU MVP UI/UX

La première version exploitable de ServiceFlow doit impérativement proposer :

### Authentification

- Connexion.
- Déconnexion.
- Récupération du mot de passe.

### Tableau de bord

- Indicateurs essentiels.
- Activité récente.
- Rendez-vous à venir.

### Clients

- Liste.
- Création.
- Modification.
- Consultation.

### Services

- Liste.
- Création.
- Modification.

### Contrats

- Liste.
- Création.
- Modification.
- Transitions de statut (pause, fin, annulation).

### Rendez-vous

- Liste.
- Création.
- Modification.
- Annulation.
- Calendrier.

> Devis : hors périmètre V1, différé en V2 (`01_MVP_SPECIFICATIONS.md` §3) — volontairement absent de cette liste MVP (correction Phase 6, point B). Ne pas développer avant validation explicite du palier V2.

### Factures

- Création.
- Consultation.
- Prévisualisation.
- Export PDF.

### Paiements

- Enregistrement.
- Consultation.
- Historique.

### Équipe

- Consultation.
- Invitation.
- Gestion des accès autorisée.

### Paramètres

- Profil.
- Entreprise.
- Préférences essentielles.

Les rapports avancés, le mode sombre et certaines fonctions avancées de synchronisation pourront être développés dans les versions ultérieures.

---

# 37. VALIDATION FINALE DU DOCUMENT

Le présent document définit les règles de conception et d'expérience utilisateur de ServiceFlow.

Il doit être utilisé conjointement avec les documents précédents :

| Document | Référence                    |
| -------- | ---------------------------- |
| 07       | TECHNICAL_ARCHITECTURE       |
| 08       | DATABASE_SCHEMA              |
| 09       | SECURITY_AND_PERMISSIONS     |
| 10       | API_SPECIFICATIONS           |
| 11       | BUSINESS_LOGIC_AND_WORKFLOWS |
| 12       | UI_UX_SPECIFICATIONS         |

Aucune interface ne doit introduire une fonctionnalité incompatible avec les règles métier, les permissions ou les contraintes techniques définies dans ces documents.

Toute évolution importante doit être documentée et validée avant son intégration.

---

# FIN DU DOCUMENT 12

**SERVICEFLOW — UI_UX_SPECIFICATIONS**

Version : 1.0

Statut : Document de référence pour la conception et le développement des interfaces.

---

# Prochaine étape recommandée

Nous avons maintenant défini les 12 grands documents de spécifications de ServiceFlow.

Je recommande de préparer le document suivant :

## 08 — TESTING_AND_QUALITY_ASSURANCE

Il définira :

1. La stratégie globale de tests.
2. Les tests unitaires Laravel.
3. Les tests des API.
4. Les tests d'intégration.
5. Les tests frontend.
6. Les tests des permissions et du multi-tenant.
7. Les tests des paiements et remboursements.
8. Les tests de sécurité.
9. Les tests PWA et hors connexion.
10. Les tests responsive.
11. Les tests de performance.
12. Les critères d'acceptation.
13. Les procédures de validation avant mise en production.

**Mon conseil :** ne commençons pas encore à programmer les modules. Terminons d'abord les spécifications fonctionnelles, techniques et les stratégies de test. Nous aurons ainsi une base documentaire beaucoup plus solide pour développer ServiceFlow sans multiplier les corrections coûteuses.
