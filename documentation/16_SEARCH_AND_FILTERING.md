# 16 — SEARCH, GLOBAL SEARCH AND FILTERING

> **Portée :** V2+ (différé)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 25 — SEARCH_GLOBAL_SEARCH_AND_FILTERING_SPECIFICATIONS)_

Ce document définira le système de recherche de ServiceFlow.

Il couvrira notamment :

1. Recherche globale dans toute la plateforme.
2. Barre de recherche principale.
3. Recherche de clients.
4. Recherche d'utilisateurs.
5. Recherche de projets.
6. Recherche de tâches.
7. Recherche de factures.
8. Recherche de documents.
9. Filtres avancés.
10. Filtres combinés.
11. Recherche multicritère.
12. Recherche instantanée.
13. Suggestions automatiques.
14. Historique des recherches.
15. Recherches sauvegardées.
16. Tri des résultats.
17. Pagination.
18. Recherche par période.
19. Recherche par statut.
20. Contrôle des résultats selon les permissions.
21. Optimisation des performances.
22. Architecture backend et frontend.
23. API de recherche.
24. Sécurité et isolation multi-tenant.

Ce sera un document essentiel pour rendre ServiceFlow rapide, intuitif et agréable à utiliser, particulièrement lorsque les entreprises auront des milliers de clients, de tâches, de projets et de documents.

**Objectif : construire un véritable système de recherche centralisé, professionnel et évolutif.**

Nous passons donc au **document 25 de ServiceFlow**.

Ce document est particulièrement important : il permettra aux utilisateurs de retrouver rapidement n'importe quelle information dans la plateforme, même lorsque leur entreprise possède des dizaines de milliers d'enregistrements.

Je vais conserver les choix architecturaux déjà établis pour ServiceFlow :

- **Frontend :** PWA.
- **Backend :** Laravel.
- **Base de données :** architecture relationnelle définie dans le document 21.
- **Communication :** API REST définies dans le document 22.
- **Sécurité :** RBAC et isolation multi-tenant définis dans le document 20.

Voici le document de référence.

**Projet :** ServiceFlow  
**Catégorie :** Fonctionnalités centrales de la plateforme  
**Version :** 1.0  
**Statut :** Spécification fonctionnelle et technique  
**Frontend :** Progressive Web App (PWA)  
**Backend :** Laravel  
**Architecture :** API REST  
**Base de données :** Relationnelle  
**Multi-tenant :** Oui

---

# 1. INTRODUCTION

## 1.1 Présentation

Le système Search, Global Search and Filtering constitue le moteur central de recherche de ServiceFlow.

Il permettra aux utilisateurs de retrouver rapidement les informations enregistrées dans leur espace de travail.

La recherche devra couvrir les principaux modules fonctionnels de la plateforme :

- Clients.
- Contacts.
- Entreprises.
- Utilisateurs.
- Équipes.
- Projets.
- Tâches.
- Factures.
- Devis.
- Paiements.
- Dépenses.
- Produits.
- Services.
- Documents.
- Contrats.
- Tickets.
- Rendez-vous.
- Activités.
- Notifications.

Le système devra être centralisé, rapide, sécurisé, évolutif et entièrement connecté aux permissions des utilisateurs.

## 1.2 Objectifs

Les objectifs sont :

1. Réduire le temps nécessaire pour retrouver une information.
2. Centraliser les recherches.
3. Permettre plusieurs méthodes de recherche.
4. Proposer des suggestions automatiques.
5. Autoriser les filtres simples et avancés.
6. Faciliter les recherches multicritères.
7. Permettre la sauvegarde des recherches.
8. Conserver un historique des recherches.
9. Garantir la confidentialité des données.
10. Optimiser les recherches sur de grandes bases de données.

## 1.3 Principes fondamentaux

Le système devra respecter les principes suivants :

- Une seule barre de recherche globale.
- Des moteurs de recherche spécialisés par module.
- Des filtres configurables.
- Des résultats instantanés lorsque cela est techniquement possible.
- Des permissions appliquées avant l'affichage des résultats.
- Une isolation stricte entre les entreprises.
- Une expérience utilisateur cohérente sur tous les appareils.

---

# 2. ARCHITECTURE GÉNÉRALE DU SYSTÈME

## 2.1 Architecture globale

Le système sera composé de cinq éléments principaux :

1. Global Search Interface.
2. Search API.
3. Search Service.
4. Search Query Engine.
5. Search Results Renderer.

### Fonctionnement

1. L'utilisateur saisit une recherche.
2. Le frontend transmet la requête au backend.
3. Laravel identifie l'utilisateur et son entreprise.
4. Le système vérifie les permissions.
5. Le moteur identifie les modules concernés.
6. Les recherches sont exécutées.
7. Les résultats sont classés.
8. L'API retourne les résultats autorisés.
9. Le frontend affiche les résultats.

## 2.2 Architecture frontend

Le frontend PWA comprendra :

- GlobalSearchBar.
- SearchOverlay.
- SearchSuggestions.
- SearchHistory.
- SearchResults.
- SearchResultCard.
- SearchFilters.
- AdvancedSearchPanel.
- SavedSearches.
- SearchPagination.
- SearchEmptyState.
- SearchLoadingState.

## 2.3 Architecture backend

Laravel devra comporter les composants suivants :

```text
app/
 └── Modules/
     └── Search/
         ├── Controllers/
         │   └── GlobalSearchController.php
         ├── Services/
         │   ├── GlobalSearchService.php
         │   ├── SearchSuggestionService.php
         │   ├── SearchHistoryService.php
         │   ├── SearchFilterService.php
         │   └── SearchRankingService.php
         ├── Repositories/
         │   └── SearchRepository.php
         ├── Requests/
         │   ├── GlobalSearchRequest.php
         │   └── AdvancedSearchRequest.php
         ├── Resources/
         │   └── SearchResultResource.php
         ├── Policies/
         │   └── SearchPolicy.php
         └── DTOs/
             └── SearchQueryDTO.php
```

Cette organisation pourra être adaptée à la structure modulaire définitive du backend.

---

# 3. RECHERCHE GLOBALE

## 3.1 Présentation

La recherche globale permettra de rechercher simultanément dans plusieurs modules de ServiceFlow.

Elle sera accessible depuis la navigation principale.

## 3.2 Barre de recherche principale

La barre devra être accessible :

- Depuis le Dashboard.
- Depuis le menu principal.
- Depuis les différentes pages des modules.
- Depuis la version mobile.
- Depuis les raccourcis clavier compatibles.

## 3.3 Éléments de la barre

La barre contiendra :

- Icône de recherche.
- Champ de saisie.
- Texte indicatif.
- Bouton d'effacement.
- Raccourci clavier.
- Bouton d'accès aux filtres avancés.

Placeholder :

« Rechercher un client, un projet, une facture, une tâche... »

## 3.4 Comportement

Lorsque l'utilisateur commence à saisir du texte :

1. Le système attend une courte période de saisie.
2. Il déclenche automatiquement la recherche.
3. Il récupère les suggestions disponibles.
4. Il affiche les résultats regroupés par catégorie.

Un debounce configurable, initialement fixé à 300 ms, sera utilisé pour éviter les requêtes excessives.

## 3.5 Recherche par catégorie

Les résultats seront organisés en sections :

- Clients.
- Utilisateurs.
- Projets.
- Tâches.
- Factures.
- Documents.
- Autres résultats.

Chaque catégorie affichera un nombre de résultats lorsque celui-ci est disponible.

## 3.6 Recherche avec mots incomplets

Le moteur devra prendre en charge les recherches partielles.

Exemples :

- « Serv » pour ServiceFlow.
- « Jean » pour Jean Dupont.
- « FAC-2026 » pour une facture.
- « Dév » pour Développement.

La recherche devra également gérer les espaces inutiles et les différences de casse.

## 3.7 Recherche sans accents

Le système devra permettre de retrouver :

- « Societe » avec « Société ».
- « Facture » avec « facture ».
- « Developpement » avec « Développement ».

Cette fonctionnalité devra être compatible avec les langues prises en charge.

---

# 4. RECHERCHE SPÉCIALISÉE PAR MODULE

## 4.1 Recherche de clients

Champs recherchables :

- Nom.
- Prénom.
- Nom complet.
- Nom de l'entreprise.
- Adresse email.
- Téléphone.
- Identifiant client.
- Adresse.
- Ville.
- Pays.
- Numéro fiscal.
- Référence interne.

Filtres :

- Type de client.
- Statut.
- Pays.
- Ville.
- Date de création.
- Commercial responsable.
- Catégorie.

## 4.2 Recherche d'utilisateurs

Champs :

- Nom.
- Prénom.
- Email.
- Identifiant utilisateur.
- Rôle.
- Équipe.
- Fonction.

Filtres :

- Rôle.
- Équipe.
- Statut du compte.
- Date de création.
- Dernière activité, selon les données disponibles.

Les résultats respecteront les permissions de consultation des utilisateurs.

## 4.3 Recherche de projets

Champs :

- Nom du projet.
- Référence.
- Description.
- Client associé.
- Responsable.
- Membres participants.

Filtres :

- Statut.
- Priorité.
- Responsable.
- Client.
- Date de début.
- Date de fin.
- Budget.
- Progression.

## 4.4 Recherche de tâches

Champs :

- Titre.
- Description.
- Référence.
- Projet associé.
- Responsable.
- Collaborateur.
- Étiquettes.

Filtres :

- Statut.
- Priorité.
- Responsable.
- Projet.
- Date limite.
- Date de création.
- Retard.
- Étiquette.

## 4.5 Recherche de factures

Champs :

- Numéro de facture.
- Référence.
- Nom du client.
- Email du client.
- Montant.
- Référence de paiement.

Filtres :

- Statut.
- Client.
- Montant minimum.
- Montant maximum.
- Date d'émission.
- Date d'échéance.
- Date de paiement.
- Devise.

## 4.6 Recherche de devis

Champs :

- Numéro de devis.
- Client.
- Objet.
- Description.
- Montant.
- Commercial responsable.

Filtres :

- Statut.
- Client.
- Date de création.
- Date d'expiration.
- Montant.
- Commercial.

## 4.7 Recherche de paiements

Champs :

- Référence.
- Facture associée.
- Client.
- Montant.
- Moyen de paiement.
- Identifiant de transaction.

Filtres :

- Statut.
- Moyen de paiement.
- Période.
- Montant.
- Devise.

## 4.8 Recherche de documents

Champs :

- Nom du fichier.
- Extension.
- Description.
- Catégorie.
- Référence.
- Propriétaire.
- Client associé.

Filtres :

- Type de fichier.
- Taille.
- Date d'ajout.
- Auteur.
- Catégorie.
- Projet associé.

La recherche dans le contenu des fichiers nécessitera un service d'indexation documentaire distinct.

## 4.9 Recherche de dépenses

Champs :

- Libellé.
- Référence.
- Fournisseur.
- Catégorie.
- Montant.

Filtres :

- Catégorie.
- Statut.
- Période.
- Fournisseur.
- Montant minimum et maximum.

## 4.10 Recherche de tickets

Champs :

- Numéro de ticket.
- Sujet.
- Description.
- Client.
- Assigné.
- Catégorie.

Filtres :

- Statut.
- Priorité.
- Assigné.
- Catégorie.
- Date de création.

---

# 5. RECHERCHE INSTANTANÉE

## 5.1 Fonctionnement

La recherche instantanée permettra d'afficher les premiers résultats pendant la saisie.

## 5.2 Déclenchement

Paramètres initiaux :

- Délai debounce : 300 ms.
- Minimum : 2 caractères.
- Maximum de suggestions : 10.
- Nombre de résultats rapides : 5 par catégorie.
- Annulation des anciennes requêtes : obligatoire.

Ces paramètres devront être configurables.

## 5.3 États de recherche

Le frontend devra gérer :

- Idle.
- Loading.
- Suggestions disponibles.
- Résultats disponibles.
- Aucun résultat.
- Erreur.
- Recherche annulée.

## 5.4 Annulation des requêtes

Lorsqu'une nouvelle recherche est lancée, les requêtes précédentes devenues inutiles devront être annulées côté frontend.

Le backend devra également limiter les recherches excessives.

---

# 6. SYSTÈME DE SUGGESTIONS AUTOMATIQUES

## 6.1 Présentation

Le système proposera des suggestions pendant la saisie.

## 6.2 Types de suggestions

- Clients existants.
- Utilisateurs.
- Projets.
- Tâches.
- Factures.
- Recherches récentes.
- Recherches sauvegardées.

## 6.3 Classement

Les suggestions seront classées selon :

1. Correspondance exacte.
2. Correspondance au début du texte.
3. Correspondance partielle.
4. Pertinence du résultat.
5. Fréquence d'utilisation lorsque cette donnée est disponible.

Les résultats ne devront jamais être classés de manière à contourner les permissions.

## 6.4 Suggestions sans résultat

Lorsque la recherche ne retourne aucun résultat :

- Proposer des termes proches.
- Vérifier les fautes simples.
- Proposer de supprimer certains filtres.
- Afficher un message explicatif.

---

# 7. FILTRES SIMPLES

## 7.1 Présentation

Chaque module disposera de filtres adaptés à ses données.

## 7.2 Types de filtres

- Texte.
- Sélection simple.
- Sélection multiple.
- Date.
- Intervalle de dates.
- Nombre.
- Montant.
- Statut.
- Utilisateur.
- Catégorie.
- Étiquette.
- Booléen.

## 7.3 Filtres actifs

Les filtres appliqués devront apparaître sous forme de badges.

Exemple :

```text
Clients

[Statut : Actif ×]
[Pays : Bénin ×]
[Création : 2026 ×]

Effacer les filtres
```

## 7.4 Combinaison

Par défaut, les filtres seront combinés avec une logique AND.

Exemple :

```text
Statut = Actif
AND
Pays = Bénin
AND
Ville = Cotonou
```

---

# 8. FILTRES AVANCÉS

## 8.1 Présentation

Un panneau de recherche avancée permettra de construire des requêtes plus complexes.

## 8.2 Constructeur de filtres

L'utilisateur pourra ajouter plusieurs conditions.

Exemple :

```text
Rechercher les clients :

Statut = Actif

ET

Pays = Bénin

ET

Date de création >= 01/01/2026
```

## 8.3 Opérateurs disponibles

Pour les textes :

- Égal à.
- Différent de.
- Contient.
- Ne contient pas.
- Commence par.
- Se termine par.

Pour les nombres :

- Égal à.
- Supérieur à.
- Inférieur à.
- Supérieur ou égal.
- Inférieur ou égal.
- Entre.

Pour les dates :

- Avant.
- Après.
- Égale.
- Entre.
- Au cours des derniers jours.
- Cette semaine.
- Ce mois.
- Cette année.

## 8.4 Groupes logiques

Le moteur devra supporter :

- AND.
- OR.
- NOT.

Exemple :

```text
(
  Statut = Actif
  AND
  Pays = Bénin
)

OR

(
  Statut = Prospect
  AND
  Ville = Cotonou
)
```

Les groupes devront être représentés par une structure logique contrôlée, sans permettre l'injection de fragments SQL.

---

# 9. RECHERCHE MULTICRITÈRE

Le système devra permettre de combiner plusieurs types de critères dans une même recherche.

Exemple :

Retrouver les factures :

- Appartenant à un client précis.
- Dont le montant est supérieur à 100 000.
- Dont le statut est impayé.
- Dont la date d'échéance est dépassée.

Les résultats devront correspondre à l'ensemble des conditions demandées.

---

# 10. HISTORIQUE DES RECHERCHES

## 10.1 Fonctionnement

ServiceFlow enregistrera les recherches récentes de chaque utilisateur, selon ses préférences.

## 10.2 Informations enregistrées

- Utilisateur.
- Entreprise.
- Texte recherché.
- Module.
- Filtres appliqués.
- Date.
- Heure.

## 10.3 Fonctionnalités

- Afficher les recherches récentes.
- Relancer une recherche.
- Supprimer une entrée.
- Effacer l'historique personnel.
- Désactiver l'enregistrement de l'historique.

## 10.4 Confidentialité

L'historique sera privé par défaut.

Un utilisateur ne devra pas accéder à l'historique personnel d'un autre utilisateur sans permission spécifique.

---

# 11. RECHERCHES SAUVEGARDÉES

## 11.1 Présentation

L'utilisateur pourra sauvegarder ses recherches fréquentes.

## 11.2 Informations

Chaque recherche sauvegardée comportera :

- Nom.
- Description facultative.
- Module.
- Terme recherché.
- Filtres.
- Tri.
- Date de création.
- Propriétaire.
- Visibilité.

## 11.3 Visibilité

Trois niveaux :

1. Personnel.
2. Partagé avec une équipe.
3. Partagé avec les utilisateurs autorisés de l'entreprise.

Le partage ne devra jamais accorder de nouvelles permissions sur les données.

## 11.4 Gestion

L'utilisateur pourra :

- Créer.
- Modifier.
- Supprimer.
- Dupliquer.
- Exécuter.
- Partager.
- Retirer le partage.

Les recherches sauvegardées devront être réévaluées avec les permissions actuelles lors de chaque exécution.

---

# 12. TRI DES RÉSULTATS

## 12.1 Options

Le système devra permettre le tri par :

- Pertinence.
- Date de création.
- Date de modification.
- Nom.
- Montant.
- Statut.
- Priorité.
- Date d'échéance.

## 12.2 Ordre

Deux ordres seront disponibles :

- Croissant.
- Décroissant.

## 12.3 Tri par défaut

Le tri par défaut dépendra du module.

Exemples :

- Clients : pertinence.
- Projets : dernière modification.
- Tâches : priorité et échéance.
- Factures : date d'émission.
- Documents : date d'ajout.

---

# 13. PAGINATION

## 13.1 Fonctionnement

Les résultats seront paginés afin d'éviter le chargement massif de données.

## 13.2 Paramètres initiaux

- 20 résultats par page.
- 50 résultats maximum par page.
- Choix de 10, 20 ou 50 résultats.
- Navigation entre les pages.
- Affichage du nombre total lorsque disponible.

## 13.3 Optimisation

Pour les recherches volumineuses, Laravel devra utiliser une pagination adaptée.

La pagination par curseur sera privilégiée lorsque les volumes et les besoins de navigation le justifient.

---

# 14. RECHERCHE PAR PÉRIODE

Les filtres temporels devront prendre en charge :

- Aujourd'hui.
- Hier.
- Cette semaine.
- Semaine précédente.
- Ce mois.
- Mois précédent.
- Ce trimestre.
- Cette année.
- Année précédente.
- Période personnalisée.

Le système devra respecter le fuseau horaire configuré pour l'entreprise ou l'utilisateur selon les conventions définies dans les documents de référence.

Les dates seront normalisées côté backend.

---

# 15. RECHERCHE PAR STATUT

Chaque module disposera de ses propres statuts.

Exemples :

Clients :

- Prospect.
- Actif.
- Inactif.
- Archivé.

Projets :

- En préparation.
- En cours.
- En pause.
- Terminé.
- Annulé.

Tâches :

- À faire.
- En cours.
- En révision.
- Terminée.
- Annulée.

Factures :

- Brouillon.
- Envoyée.
- Payée.
- Partiellement payée.
- En retard.
- Annulée.

Les valeurs réelles devront provenir des référentiels des modules correspondants.

---

# 16. PERMISSIONS ET CONTRÔLE DES RÉSULTATS

## 16.1 Principe

La recherche ne devra jamais permettre à un utilisateur de consulter une donnée à laquelle il n'a pas accès.

## 16.2 Vérifications

Avant de retourner un résultat, le backend devra vérifier :

- L'identité de l'utilisateur.
- Son entreprise.
- Son rôle.
- Ses permissions.
- Son périmètre de consultation.
- Les règles d'accès du module.
- Les restrictions éventuelles sur l'enregistrement.

## 16.3 Application des permissions

Les permissions devront être appliquées directement dans les requêtes de recherche.

Il ne faudra pas récupérer toutes les données puis supprimer les résultats interdits uniquement dans le frontend.

## 16.4 Résultats partiels

Si un utilisateur peut consulter certains modules mais pas d'autres, seuls les modules autorisés seront interrogés.

## 16.5 Super Admin

Le Super Admin disposera d'un système de recherche distinct pour l'administration centrale de ServiceFlow.

Il ne devra pas accéder automatiquement aux données privées des entreprises dans le cadre d'une recherche ordinaire.

Les opérations administratives devront suivre les règles du document 17.

---

# 17. ISOLATION MULTI-TENANT

## 17.1 Principe

Toutes les recherches relatives aux données d'entreprise devront être isolées par tenant.

## 17.2 Règle fondamentale

Chaque requête devra être limitée à l'entreprise de l'utilisateur authentifié.

Exemple :

```sql
SELECT *
FROM clients
WHERE organization_id = :current_organization_id
AND name LIKE :search;
```

Cet exemple illustre le principe. Les requêtes définitives devront intégrer les permissions et les relations nécessaires.

## 17.3 Protection

Le système devra empêcher :

- L'accès aux clients d'une autre entreprise.
- L'accès aux factures d'un autre tenant.
- L'accès aux projets externes.
- La récupération de documents d'autres entreprises.
- Les fuites de données par les suggestions.
- Les fuites par les recherches sauvegardées.
- Les fuites par les caches.

## 17.4 Indexation

Tout index de recherche devra conserver l'identifiant du tenant.

Les requêtes d'indexation et de recherche devront respecter cette séparation.

---

# 18. API DE RECHERCHE

Les API seront versionnées conformément au document 22.

Préfixe :

```text
/api/v1/search
```

## 18.1 Recherche globale

```http
GET /api/v1/search
```

Paramètres :

```text
q=dupont
modules=clients,projects,tasks
limit=10
```

## 18.2 Suggestions

```http
GET /api/v1/search/suggestions
```

Paramètres :

```text
q=jean
```

## 18.3 Recherche spécialisée

```http
GET /api/v1/search/clients
GET /api/v1/search/users
GET /api/v1/search/projects
GET /api/v1/search/tasks
GET /api/v1/search/invoices
GET /api/v1/search/documents
GET /api/v1/search/payments
GET /api/v1/search/expenses
GET /api/v1/search/tickets
```

## 18.4 Recherche avancée

```http
POST /api/v1/search/advanced
```

Exemple :

```json
{
    "module": "invoices",
    "filters": [
        {
            "field": "status",
            "operator": "equals",
            "value": "unpaid"
        },
        {
            "field": "total",
            "operator": "greater_than",
            "value": 100000
        }
    ],
    "sort": {
        "field": "created_at",
        "direction": "desc"
    },
    "page": 1,
    "per_page": 20
}
```

Les champs et opérateurs acceptés devront être définis par une liste blanche propre à chaque module.

## 18.5 Historique

```http
GET /api/v1/search/history
POST /api/v1/search/history
DELETE /api/v1/search/history/{id}
DELETE /api/v1/search/history
```

## 18.6 Recherches sauvegardées

```http
GET /api/v1/search/saved
POST /api/v1/search/saved
GET /api/v1/search/saved/{id}
PUT /api/v1/search/saved/{id}
DELETE /api/v1/search/saved/{id}
POST /api/v1/search/saved/{id}/execute
```

## 18.7 Réponse standard

Exemple :

```json
{
    "success": true,
    "data": {
        "query": "dupont",
        "total": 2,
        "results": [
            {
                "type": "client",
                "id": 125,
                "title": "Jean Dupont",
                "subtitle": "jean@example.com",
                "url": "/clients/125"
            },
            {
                "type": "project",
                "id": 48,
                "title": "Projet Dupont",
                "subtitle": "En cours",
                "url": "/projects/48"
            }
        ]
    },
    "meta": {
        "execution_time_ms": 42,
        "page": 1,
        "per_page": 20
    }
}
```

Les informations sensibles ne devront jamais apparaître dans les réponses.

Les URL de navigation seront générées à partir des routes autorisées du frontend.

---

# 19. MODÈLE DE DONNÉES

Les tables suivantes seront nécessaires, sous réserve de leur absence dans le modèle de données général.

## 19.1 search_histories

| Colonne         | Type      | Description |
| --------------- | --------- | ----------- |
| id              | BIGINT    | Identifiant |
| organization_id | BIGINT    | Entreprise  |
| user_id         | BIGINT    | Utilisateur |
| query           | TEXT      | Recherche   |
| module          | VARCHAR   | Module      |
| filters         | JSON      | Filtres     |
| searched_at     | TIMESTAMP | Date        |

## 19.2 saved_searches

| Colonne         | Type      | Description   |
| --------------- | --------- | ------------- |
| id              | BIGINT    | Identifiant   |
| organization_id | BIGINT    | Entreprise    |
| user_id         | BIGINT    | Propriétaire  |
| name            | VARCHAR   | Nom           |
| description     | TEXT      | Description   |
| module          | VARCHAR   | Module        |
| query           | TEXT      | Recherche     |
| filters         | JSON      | Configuration |
| sort_config     | JSON      | Tri           |
| visibility      | VARCHAR   | Visibilité    |
| created_at      | TIMESTAMP | Création      |
| updated_at      | TIMESTAMP | Modification  |

## 19.3 saved_search_shares

| Colonne         | Type      | Description |
| --------------- | --------- | ----------- |
| id              | BIGINT    | Identifiant |
| saved_search_id | BIGINT    | Recherche   |
| user_id         | BIGINT    | Utilisateur |
| team_id         | BIGINT    | Équipe      |
| created_at      | TIMESTAMP | Partage     |

## 19.4 search_preferences

| Colonne          | Type      | Description        |
| ---------------- | --------- | ------------------ |
| id               | BIGINT    | Identifiant        |
| organization_id  | BIGINT    | Entreprise         |
| user_id          | BIGINT    | Utilisateur        |
| history_enabled  | BOOLEAN   | Historique activé  |
| default_module   | VARCHAR   | Module préféré     |
| results_per_page | INTEGER   | Résultats par page |
| created_at       | TIMESTAMP | Création           |
| updated_at       | TIMESTAMP | Modification       |

## 19.5 Indexation

Les index nécessaires seront ajoutés aux colonnes fréquemment recherchées.

Exemples :

- organization_id.
- user_id.
- created_at.
- status.
- reference.
- email.
- name.

Les index composites devront être conçus en fonction des requêtes réellement exécutées.

---

# 20. MOTEUR DE RECHERCHE ET INDEXATION

## 20.1 Première architecture

Le système pourra commencer avec les capacités natives de recherche de la base relationnelle.

Laravel devra utiliser des requêtes optimisées et des index adaptés.

## 20.2 Évolution

Pour les entreprises ayant de très grands volumes de données, ServiceFlow devra pouvoir intégrer un moteur de recherche dédié.

Technologies envisageables :

- Laravel Scout.
- Meilisearch.
- OpenSearch.

Le choix définitif devra dépendre des volumes, des exigences de recherche et des coûts d'exploitation.

## 20.3 Indexation asynchrone

Les opérations d'indexation devront pouvoir être exécutées en arrière-plan.

Événements concernés :

- Client créé.
- Client modifié.
- Projet créé.
- Projet modifié.
- Facture créée.
- Facture modifiée.
- Document ajouté.
- Document supprimé.

Laravel Queues pourra assurer le traitement asynchrone.

## 20.4 Synchronisation

Les index devront être synchronisés avec les données sources.

En cas de suppression ou de modification, les anciennes données indexées ne devront pas rester accessibles.

Les suppressions et changements de permissions devront être propagés rapidement.

## 20.5 Cohérence

La base relationnelle restera la source de vérité.

Le moteur de recherche sera un système secondaire destiné à accélérer la récupération des résultats.

---

# 21. OPTIMISATION DES PERFORMANCES

## 21.1 Objectifs

Objectifs initiaux :

| Opération         | Objectif                 |
| ----------------- | ------------------------ |
| Suggestions       | P95 inférieur à 300 ms   |
| Recherche simple  | P95 inférieur à 500 ms   |
| Recherche globale | P95 inférieur à 800 ms   |
| Recherche avancée | P95 inférieur à 1 200 ms |

Ces objectifs concernent le temps de réponse du backend dans des conditions de charge définies, hors latence réseau et rendu frontend.

Ils devront être validés par des tests de charge.

## 21.2 Optimisations

- Indexation SQL.
- Requêtes optimisées.
- Sélection limitée des colonnes.
- Pagination.
- Cache contrôlé.
- Recherche asynchrone lorsque nécessaire.
- Limitation des résultats.
- Évitement du problème N+1.
- Limitation des requêtes répétitives.
- Analyse des requêtes lentes.

## 21.3 Cache

Le cache pourra être utilisé pour :

- Certaines suggestions.
- Les métadonnées de filtres.
- Les recherches fréquentes.
- Les configurations des modules.

Les clés devront intégrer les informations nécessaires d'isolation, notamment le tenant et le périmètre d'accès.

Les résultats contenant des informations sensibles ne devront jamais être partagés entre utilisateurs sans vérification stricte des permissions.

## 21.4 Rate limiting

Le système devra limiter les recherches excessives.

Les limites seront configurables selon :

- L'utilisateur.
- L'entreprise.
- Le type d'endpoint.
- Le niveau d'abonnement.

Les restrictions commerciales devront être définies en cohérence avec le système d'abonnement du document 16.

---

# 22. SÉCURITÉ

Le système devra respecter le document 20.

Mesures obligatoires :

1. Authentification API.
2. Autorisation par permission.
3. Isolation multi-tenant.
4. Validation des entrées.
5. Protection contre les injections SQL.
6. Protection contre les manipulations de filtres.
7. Liste blanche des champs recherchables.
8. Liste blanche des opérateurs.
9. Protection des résultats sensibles.
10. Limitation des requêtes.
11. Contrôle des accès aux documents.
12. Protection du cache.
13. Journalisation des événements sensibles.

Les requêtes SQL devront utiliser les mécanismes de liaison de paramètres.

Aucun champ de tri ou de filtrage fourni directement par le client ne devra être injecté sans validation.

---

# 23. INTERFACE UTILISATEUR ET UX

## 23.1 Desktop

L'interface comprendra :

- Une barre de recherche dans le header.
- Une fenêtre de suggestions.
- Un panneau de filtres.
- Une page complète de résultats.

## 23.2 Mobile

L'interface devra être adaptée aux petits écrans.

La recherche pourra s'ouvrir dans une page ou un panneau plein écran.

Les filtres avancés devront être accessibles dans un panneau adapté au tactile.

## 23.3 Accessibilité

Le système devra respecter les bonnes pratiques d'accessibilité :

- Navigation clavier.
- Focus visible.
- Libellés accessibles.
- Contrastes suffisants.
- Compatibilité avec les lecteurs d'écran.
- Gestion correcte des suggestions.

## 23.4 États visuels

Prévoir :

- Chargement.
- Aucun résultat.
- Erreur.
- Résultats disponibles.
- Filtres actifs.
- Recherche sauvegardée.
- Historique vide.

## 23.5 Raccourcis clavier

Raccourcis proposés :

- Ctrl + K : ouvrir la recherche.
- Cmd + K : ouvrir la recherche sur macOS.
- Échap : fermer la fenêtre.
- Flèche haut/bas : parcourir les suggestions.
- Entrée : sélectionner un résultat.

---

# 24. JOURNALISATION ET ANALYTICS

Le système pourra enregistrer des indicateurs d'utilisation.

Indicateurs :

- Nombre de recherches.
- Temps moyen de réponse.
- Temps P95.
- Recherches sans résultat.
- Modules les plus recherchés.
- Requêtes les plus fréquentes.
- Taux d'utilisation des filtres.
- Utilisation des recherches sauvegardées.
- Taux d'erreur.

Les journaux techniques ne devront pas conserver inutilement des informations personnelles ou sensibles.

Les analyses devront respecter les règles de confidentialité de ServiceFlow.

---

# 25. TESTS ET VALIDATION

## 25.1 Tests unitaires

Tester :

- Normalisation des termes.
- Correspondance exacte.
- Correspondance partielle.
- Gestion des accents.
- Opérateurs.
- Filtres.
- Tri.
- Pagination.

## 25.2 Tests d'intégration

Tester :

- Recherche globale.
- Recherche par module.
- API.
- Historique.
- Recherches sauvegardées.
- Indexation.
- Synchronisation.

## 25.3 Tests de sécurité

Tester :

- Accès inter-tenant.
- Accès sans permission.
- Fuite de données dans les suggestions.
- Manipulation des filtres.
- Injection SQL.
- Accès aux recherches sauvegardées privées.
- Fuite par cache.

## 25.4 Tests de performance

Tester avec plusieurs volumes :

- 1 000 enregistrements.
- 10 000 enregistrements.
- 100 000 enregistrements.
- 1 000 000 d'enregistrements.

Les tests devront également simuler plusieurs utilisateurs et entreprises effectuant des recherches simultanément.

## 25.5 Critères d'acceptation

Le système sera considéré comme validé lorsque :

- La recherche globale fonctionne.
- Chaque module dispose de ses propres filtres.
- Les suggestions fonctionnent.
- Les filtres combinés fonctionnent.
- Les recherches avancées fonctionnent.
- L'historique fonctionne.
- Les recherches sauvegardées fonctionnent.
- La pagination fonctionne.
- Les permissions sont correctement appliquées.
- L'isolation multi-tenant est garantie.
- Les performances respectent les objectifs validés.
- L'interface fonctionne sur ordinateur, tablette et mobile.

---

# 26. ÉVOLUTIONS FUTURES

Le système devra être conçu pour accueillir les évolutions suivantes :

1. Recherche sémantique.
2. Recherche en langage naturel.
3. Recherche assistée par intelligence artificielle.
4. Suggestions intelligentes.
5. Correction orthographique avancée.
6. Recherche dans le contenu des PDF.
7. Recherche dans les documents Word.
8. Recherche dans les fichiers Excel.
9. Recherche vocale.
10. Recherche multilingue.
11. Recherche transversale dans les pièces jointes.
12. Recherche par similarité.
13. Recommandations contextuelles.
14. Recherche intelligente dans les activités.

Ces fonctionnalités ne seront pas obligatoires pour la première version.

---

# 27. PLAN DE DÉVELOPPEMENT

Le développement sera organisé en phases.

## Phase 1 — Architecture

- Création du module Search.
- Création des services.
- Définition des permissions.
- Préparation des routes API.
- Définition des structures de données.

## Phase 2 — Recherche globale

- Barre de recherche.
- Recherche multicatégorie.
- Suggestions.
- Résultats.
- Navigation.

## Phase 3 — Recherche spécialisée

- Clients.
- Utilisateurs.
- Projets.
- Tâches.
- Factures.
- Documents.
- Autres modules.

## Phase 4 — Filtres

- Filtres simples.
- Filtres avancés.
- Combinaisons AND/OR/NOT.
- Tri.
- Pagination.

## Phase 5 — Personnalisation

- Historique.
- Recherches sauvegardées.
- Partage.
- Préférences.

## Phase 6 — Optimisation

- Indexation.
- Cache.
- Queues.
- Rate limiting.
- Monitoring.

## Phase 7 — Sécurité et validation

- Tests multi-tenant.
- Tests de permissions.
- Tests de performance.
- Tests frontend.
- Tests API.

---

# 28. RÈGLES FONDAMENTALES DE DÉVELOPPEMENT

Les développeurs devront impérativement respecter les règles suivantes :

1. Toutes les recherches doivent passer par des services backend structurés.
2. Le frontend ne doit jamais être responsable de la sécurité des recherches.
3. Chaque recherche doit respecter les permissions de l'utilisateur.
4. Chaque recherche d'entreprise doit respecter le tenant courant.
5. Aucun résultat non autorisé ne doit être transmis au frontend.
6. Les recherches doivent être optimisées pour les grandes bases de données.
7. Les filtres doivent être validés côté backend.
8. Les recherches sauvegardées doivent respecter les permissions actuelles.
9. Les résultats indexés doivent être synchronisés avec les données sources.
10. Les recherches doivent fonctionner sur desktop et mobile.
11. Les erreurs doivent être traitées proprement.
12. Le moteur doit pouvoir évoluer sans modifier profondément les modules existants.
13. La base relationnelle reste la source de vérité.
14. Les fonctionnalités futures doivent pouvoir être intégrées sans reconstruire toute l'architecture.

---

# 29. RÉSULTAT FINAL ATTENDU

À la fin du développement, ServiceFlow devra disposer d'un système de recherche centralisé permettant à chaque utilisateur de retrouver rapidement les informations auxquelles il a accès.

Le système devra réunir :

- Recherche globale.
- Recherche spécialisée.
- Recherche instantanée.
- Suggestions automatiques.
- Recherche multicritère.
- Filtres simples.
- Filtres avancés.
- Historique.
- Recherches sauvegardées.
- Tri.
- Pagination.
- Recherche temporelle.
- Contrôle des permissions.
- Isolation multi-tenant.
- Indexation évolutive.
- Optimisation des performances.

**La recherche devra devenir un composant transversal de ServiceFlow, accessible depuis tous les modules et respectant une architecture technique commune.**

---

# 30. CONCLUSION

Le document 25 définit les spécifications fonctionnelles et techniques du système Search, Global Search and Filtering de ServiceFlow.

Il constitue la référence pour concevoir, développer, tester et maintenir le moteur de recherche centralisé de la plateforme.

Son architecture devra permettre à ServiceFlow de fonctionner efficacement aussi bien pour les petites entreprises que pour les organisations disposant de volumes importants de données.

**STATUT : DOCUMENT 25 — SPÉCIFICATIONS DÉFINIES.**

---

## Prochaine étape recommandée

Nous disposons maintenant de **25 grands documents de référence pour ServiceFlow**.

Je recommande de préparer le document suivant :
