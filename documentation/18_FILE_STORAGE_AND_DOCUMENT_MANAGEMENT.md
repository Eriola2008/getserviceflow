# 18 — FILE STORAGE, DOCUMENT MANAGEMENT AND MEDIA LIBRARY

> **Portée :** MVP V1 (cœur — nécessaire dès les photos de rapport d'intervention)
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** Colonne de tenant unifiée en `organization_id`. Stockage local en développement, compatible S3 en production (D10). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 27 — FILE_STORAGE_DOCUMENT_MANAGEMENT_AND_MEDIA_LIBRARY_SPECIFICATIONS)_

Ce document définira entièrement le système de gestion des fichiers et documents de ServiceFlow.

Il couvrira notamment :

1. Gestion centralisée des fichiers.
2. Upload et téléchargement.
3. Stockage des documents.
4. Gestion des pièces jointes.
5. Bibliothèque de fichiers.
6. Gestion des images et médias.
7. Organisation des dossiers.
8. Gestion des versions de fichiers.
9. Prévisualisation des documents.
10. Permissions d'accès aux fichiers.
11. Stockage cloud.
12. Gestion des quotas.
13. Compression et optimisation.
14. Sécurité des téléchargements.
15. Analyse antivirus.
16. Suppression et archivage.
17. Recherche de fichiers.
18. API Laravel.
19. Interface frontend PWA.
20. Architecture de stockage multi-tenant.

Ce sera un document particulièrement important, car presque tous les modules de ServiceFlow auront besoin de gérer des fichiers : clients, projets, tâches, factures, contrats et communications.

**Projet :** ServiceFlow  
**Type de produit :** SaaS de gestion d'entreprise multi-tenant  
**Backend :** Laravel  
**Frontend :** Progressive Web Application (PWA)  
**Architecture :** API-first, modulaire et multi-tenant  
**Catégorie :** Spécifications fonctionnelles et techniques  
**Numéro du document :** 27  
**Statut :** Spécification à élaborer  
**Version :** 1.0

---

# 1. INTRODUCTION GÉNÉRALE

## 1.1. Objectif du document

Ce document définit intégralement l'architecture fonctionnelle et technique du système de gestion des fichiers, documents et médias de ServiceFlow.

Le système devra permettre aux entreprises utilisant ServiceFlow de centraliser, organiser, stocker, consulter, partager et gérer tous leurs fichiers depuis une interface unique.

La gestion des fichiers sera un service transversal utilisé par pratiquement tous les modules de la plateforme.

Il ne s'agira donc pas d'une simple fonctionnalité permettant de joindre des fichiers à des formulaires, mais d'un véritable système documentaire intégré à l'ensemble de ServiceFlow.

## 1.2. Objectifs principaux

Le système devra permettre de :

1. Centraliser les fichiers de chaque entreprise.
2. Téléverser et télécharger différents formats de fichiers.
3. Organiser les documents dans des dossiers.
4. Associer les fichiers aux différents modules métier.
5. Gérer les versions successives des documents.
6. Prévisualiser les fichiers compatibles.
7. Contrôler précisément les accès aux documents.
8. Stocker les fichiers localement ou dans un stockage cloud.
9. Contrôler les capacités de stockage des entreprises.
10. Optimiser automatiquement les images et médias.
11. Protéger les fichiers contre les téléchargements non autorisés.
12. Détecter les fichiers potentiellement dangereux.
13. Archiver et supprimer les documents.
14. Retrouver rapidement un fichier grâce à la recherche.
15. Assurer une isolation stricte des fichiers entre les entreprises.
16. Fournir des API permettant aux autres modules d'utiliser le système documentaire.

## 1.3. Principe architectural fondamental

Tous les modules de ServiceFlow devront utiliser un système centralisé de gestion des fichiers.

Aucun module métier ne devra développer son propre mécanisme indépendant de stockage.

Par exemple :

- Le module Clients utilisera le service documentaire.
- Le module Projets utilisera le service documentaire.
- Le module Tâches utilisera le service documentaire.
- Le module Facturation utilisera le service documentaire.
- Le module Contrats utilisera le service documentaire.
- Le module Communications utilisera le service documentaire.

Cette centralisation permettra de garantir une gestion uniforme, sécurisée et cohérente des fichiers.

## 1.4. Principes fondamentaux

Le système devra respecter les principes suivants :

- Multi-tenant strict.
- Sécurité par défaut.
- Contrôle des permissions.
- Stockage indépendant de la logique métier.
- Traçabilité des opérations.
- Compatibilité avec plusieurs fournisseurs de stockage.
- Gestion des versions.
- Évolutivité.
- Haute disponibilité.
- Protection contre les fichiers malveillants.
- Optimisation des performances.
- Cohérence avec les autres documents de spécifications ServiceFlow.

---

# 2. PÉRIMÈTRE FONCTIONNEL

## 2.1. Fonctionnalités incluses

Le système documentaire comprendra les sous-systèmes suivants :

| Code    | Sous-système         | Description                   |
| ------- | -------------------- | ----------------------------- |
| FMS-001 | File Management      | Gestion générale des fichiers |
| FMS-002 | File Upload          | Téléversement des fichiers    |
| FMS-003 | File Download        | Téléchargement des fichiers   |
| FMS-004 | Document Library     | Bibliothèque documentaire     |
| FMS-005 | Folder Management    | Organisation des dossiers     |
| FMS-006 | File Attachments     | Pièces jointes                |
| FMS-007 | Media Management     | Images, vidéos et médias      |
| FMS-008 | File Versioning      | Gestion des versions          |
| FMS-009 | File Preview         | Prévisualisation              |
| FMS-010 | Access Control       | Gestion des permissions       |
| FMS-011 | Cloud Storage        | Stockage cloud                |
| FMS-012 | Storage Quotas       | Gestion des quotas            |
| FMS-013 | File Optimization    | Compression et optimisation   |
| FMS-014 | File Security        | Sécurité documentaire         |
| FMS-015 | Antivirus Scanning   | Analyse antivirus             |
| FMS-016 | File Archiving       | Archivage                     |
| FMS-017 | File Search          | Recherche documentaire        |
| FMS-018 | File API             | API de gestion documentaire   |
| FMS-019 | File Interface       | Interface PWA                 |
| FMS-020 | Multi-Tenant Storage | Isolation des stockages       |

## 2.2. Fonctionnalités hors périmètre direct

Certaines fonctionnalités seront gérées par d'autres modules, même si elles pourront utiliser le système documentaire.

Exemples :

- Signature électronique : module de signature.
- Création et modification des factures : module de facturation.
- Génération des contrats : module de gestion des contrats.
- Messagerie : module de communication.
- Gestion des paiements : module financier.

Le système documentaire fournira les services nécessaires à ces modules sans prendre en charge leurs responsabilités métier.

---

# 3. ARCHITECTURE GLOBALE DU SYSTÈME

## 3.1. Architecture générale

L'architecture reposera sur une séparation entre :

1. Interface utilisateur PWA.
2. API Laravel.
3. Services applicatifs documentaires.
4. Base de données relationnelle.
5. Système de stockage des fichiers.
6. File d'attente des traitements.
7. Service antivirus.
8. Service de prévisualisation.
9. Service d'optimisation des médias.

### Architecture logique

```text
                    SERVICEFLOW PWA
                          |
                          |
                    API GATEWAY
                          |
                          |
                  LARAVEL BACKEND
                          |
             FILE MANAGEMENT SERVICE
                          |
        +-----------------+------------------+
        |                 |                  |
        |                 |                  |
   File Service     Folder Service      Permission Service
        |                 |                  |
        +-----------------+------------------+
                          |
                 DOCUMENT DATABASE
                          |
                 STORAGE ABSTRACTION
                          |
          +---------------+----------------+
          |               |                |
     Local Storage    Cloud Storage    Object Storage
          |
          |
      QUEUE SYSTEM
          |
   +------+------+----------------+
   |             |                |
 Antivirus   Optimization     Preview Generator
   |             |                |
   +-------------+----------------+
                          |
                   FILE STATUS
                          |
                     PWA CLIENT
```

Cette architecture devra être implémentée de manière modulaire afin de permettre l'évolution indépendante des différents services.

## 3.2. Architecture backend Laravel

Le backend Laravel devra centraliser toutes les opérations documentaires.

Les responsabilités principales seront :

- Validation des fichiers.
- Gestion des métadonnées.
- Gestion des dossiers.
- Gestion des versions.
- Contrôle des permissions.
- Gestion des quotas.
- Communication avec les stockages.
- Génération des URL temporaires.
- Gestion des téléchargements.
- Déclenchement des traitements asynchrones.
- Enregistrement des événements.
- Gestion des erreurs.

## 3.3. Architecture frontend PWA

L'interface PWA permettra aux utilisateurs de :

- Consulter leurs fichiers.
- Ajouter des documents.
- Créer des dossiers.
- Déplacer des fichiers.
- Renommer des documents.
- Télécharger des fichiers.
- Prévisualiser des documents.
- Gérer les versions.
- Partager des fichiers selon leurs permissions.
- Consulter les informations de stockage.

L'interface devra être responsive et fonctionner sur ordinateur, tablette et smartphone.

---

# 4. GESTION CENTRALISÉE DES FICHIERS

## 4.1. Description

Le service File Management constituera le point d'entrée central de toutes les opérations liées aux fichiers.

Chaque fichier enregistré dans ServiceFlow devra posséder une fiche documentaire contenant ses informations, son emplacement, son propriétaire, ses relations métier et ses paramètres de sécurité.

## 4.2. Informations obligatoires d'un fichier

Chaque fichier devra disposer des informations suivantes :

| Champ          | Description                         |
| -------------- | ----------------------------------- |
| ID             | Identifiant unique                  |
| Tenant ID      | Entreprise propriétaire             |
| Uploaded By    | Utilisateur ayant envoyé le fichier |
| Original Name  | Nom original                        |
| Stored Name    | Nom interne généré                  |
| MIME Type      | Type MIME                           |
| Extension      | Extension du fichier                |
| File Size      | Taille en octets                    |
| Storage Disk   | Fournisseur de stockage             |
| Storage Path   | Emplacement physique                |
| Folder ID      | Dossier associé                     |
| File Category  | Catégorie documentaire              |
| Visibility     | Niveau de visibilité                |
| Status         | État du fichier                     |
| Checksum       | Empreinte d'intégrité               |
| Version Number | Numéro de version                   |
| Created At     | Date de création                    |
| Updated At     | Dernière modification               |
| Deleted At     | Date de suppression logique         |

Les informations techniques internes ne devront pas être directement exposées aux utilisateurs non autorisés.

## 4.3. Catégories de fichiers

ServiceFlow devra prendre en charge plusieurs catégories :

- Documents administratifs.
- Documents commerciaux.
- Contrats.
- Factures.
- Reçus.
- Images.
- Vidéos.
- Fichiers audio.
- Documents techniques.
- Présentations.
- Tableurs.
- Archives.
- Autres fichiers.

Les catégories pourront être complétées par des catégories personnalisées définies par les entreprises.

## 4.4. Statuts des fichiers

Chaque fichier devra posséder un statut.

| Statut       | Signification                  |
| ------------ | ------------------------------ |
| uploading    | Téléversement en cours         |
| uploaded     | Téléversement terminé          |
| pending_scan | En attente d'analyse antivirus |
| scanning     | Analyse en cours               |
| processing   | Traitement en cours            |
| available    | Disponible                     |
| rejected     | Fichier refusé                 |
| quarantined  | Fichier mis en quarantaine     |
| archived     | Fichier archivé                |
| deleted      | Fichier supprimé               |
| failed       | Échec du traitement            |

Un fichier ne devra pas être accessible au téléchargement normal tant que les contrôles de sécurité obligatoires ne sont pas terminés.

## 4.5. Actions disponibles

Selon ses permissions, un utilisateur pourra :

- Consulter.
- Ajouter.
- Télécharger.
- Renommer.
- Déplacer.
- Copier.
- Remplacer.
- Partager.
- Archiver.
- Restaurer.
- Supprimer.
- Consulter les informations.
- Consulter l'historique.
- Gérer les versions.

Chaque opération devra être autorisée par le backend.

---

# 5. TÉLÉVERSEMENT DES FICHIERS — UPLOAD MANAGEMENT

## 5.1. Objectif

Le système devra permettre aux utilisateurs d'ajouter facilement des fichiers depuis leurs appareils.

Les sources possibles seront :

- Ordinateur.
- Smartphone.
- Tablette.
- Galerie photo.
- Gestionnaire de fichiers.
- Caméra de l'appareil lorsque le navigateur le permet.

## 5.2. Méthodes de téléversement

Le système devra proposer :

1. Sélection classique d'un fichier.
2. Glisser-déposer.
3. Téléversement multiple.
4. Téléversement depuis un formulaire métier.
5. Téléversement depuis la bibliothèque documentaire.
6. Téléversement par lots.
7. Téléversement fractionné pour les fichiers volumineux.

## 5.3. Téléversement multiple

L'utilisateur pourra sélectionner plusieurs fichiers simultanément.

Le système devra :

- Afficher la liste des fichiers sélectionnés.
- Vérifier leur format.
- Vérifier leur taille.
- Afficher leur progression individuelle.
- Permettre d'annuler un téléversement.
- Signaler les fichiers refusés.
- Signaler les erreurs.
- Confirmer les fichiers enregistrés.

Une erreur sur un fichier ne devra pas nécessairement annuler les autres téléversements.

## 5.4. Glisser-déposer

Sur les appareils compatibles, l'utilisateur pourra déposer directement ses fichiers dans une zone de téléversement.

L'interface devra indiquer visuellement la zone dans laquelle le fichier peut être déposé.

Sur mobile, une alternative utilisant le sélecteur de fichiers sera disponible.

## 5.5. Barre de progression

Chaque téléversement devra afficher :

- Nom du fichier.
- Taille totale.
- Quantité transférée.
- Pourcentage de progression.
- État du transfert.
- Temps estimé lorsque disponible.
- Action d'annulation.

Les erreurs devront être compréhensibles.

## 5.6. Téléversement fractionné

Pour les fichiers volumineux, ServiceFlow devra prendre en charge le téléversement en plusieurs parties.

Le mécanisme devra permettre :

- La division du fichier en fragments.
- Le transfert indépendant des fragments.
- La vérification des fragments reçus.
- La reprise après interruption.
- L'annulation d'une session.
- L'assemblage final.
- La vérification de l'intégrité du fichier.

Les sessions incomplètes devront expirer automatiquement après une durée configurable.

## 5.7. Validation avant téléversement

Avant l'acceptation d'un fichier, le backend devra vérifier :

1. L'authentification de l'utilisateur.
2. Son appartenance à l'entreprise.
3. Ses permissions.
4. Le quota disponible.
5. La taille du fichier.
6. Le format autorisé.
7. La cohérence du type MIME.
8. La validité de la destination.
9. Les limites du système.

La validation frontend ne remplacera jamais la validation backend.

## 5.8. Gestion des doublons

Le système pourra détecter les fichiers identiques grâce à leur empreinte cryptographique.

Lorsqu'un doublon est détecté, plusieurs comportements seront possibles :

- Autoriser une nouvelle copie.
- Signaler l'existence du fichier.
- Proposer de réutiliser le fichier existant lorsque cela est autorisé.

La déduplication physique entre entreprises devra être évitée par défaut afin de préserver l'isolation multi-tenant.

---

# 6. TÉLÉCHARGEMENT DES FICHIERS — DOWNLOAD MANAGEMENT

## 6.1. Objectif

Permettre aux utilisateurs autorisés de récupérer leurs documents.

## 6.2. Fonctionnalités

Le système devra prendre en charge :

- Téléchargement individuel.
- Téléchargement multiple.
- Téléchargement d'un dossier sous forme d'archive.
- Téléchargement d'une version précise.
- Téléchargement depuis un aperçu.
- Téléchargement depuis une pièce jointe.

## 6.3. Contrôle des téléchargements

Avant chaque téléchargement, Laravel devra vérifier :

- L'identité de l'utilisateur.
- Son tenant.
- L'existence du fichier.
- Son statut.
- Les permissions.
- Les éventuelles restrictions de partage.
- La validité du lien temporaire.

Un utilisateur ne devra jamais pouvoir télécharger un fichier simplement en modifiant son identifiant dans une URL.

## 6.4. URL temporaires

Le système devra générer des URL temporaires signées lorsque le fournisseur de stockage le permet.

Ces URL devront :

- Posséder une durée de validité limitée.
- Être associées à un fichier précis.
- Respecter les permissions.
- Ne pas exposer les chemins internes.
- Ne pas être réutilisables au-delà de leur expiration.

Pour les documents particulièrement sensibles, un téléchargement contrôlé par Laravel pourra être privilégié.

## 6.5. Historique des téléchargements

Les opérations importantes devront être journalisées.

Informations enregistrées :

- Utilisateur.
- Fichier.
- Entreprise.
- Date.
- Type d'opération.
- Résultat.
- Origine de la demande lorsque disponible.

---

# 7. BIBLIOTHÈQUE DOCUMENTAIRE — DOCUMENT LIBRARY

## 7.1. Description

Chaque entreprise disposera d'une bibliothèque centralisée regroupant ses fichiers.

Cette bibliothèque constituera l'espace documentaire principal de l'entreprise.

## 7.2. Organisation générale

La bibliothèque devra proposer :

- Tous les fichiers.
- Mes fichiers.
- Fichiers partagés.
- Documents récents.
- Documents favoris.
- Documents archivés.
- Corbeille.
- Images et médias.
- Documents professionnels.
- Dossiers personnalisés.

L'affichage de chaque rubrique dépendra des permissions de l'utilisateur.

## 7.3. Affichage des fichiers

Deux modes seront proposés :

**Mode grille :**

Affichage des fichiers sous forme de cartes avec :

- Icône ou miniature.
- Nom.
- Type.
- Taille.
- Date.
- Menu d'actions.

**Mode liste :**

Affichage sous forme de tableau avec :

- Nom.
- Type.
- Taille.
- Dossier.
- Propriétaire.
- Date d'ajout.
- Dernière modification.
- Statut.

## 7.4. Tri

Les utilisateurs pourront trier les fichiers selon :

- Nom.
- Date de création.
- Date de modification.
- Taille.
- Type.
- Propriétaire.

Le tri ascendant et descendant sera disponible.

## 7.5. Filtres

La bibliothèque proposera des filtres par :

- Type de fichier.
- Catégorie.
- Dossier.
- Utilisateur.
- Période.
- Taille.
- Statut.
- Module associé.
- Niveau de visibilité.

## 7.6. Favoris

Un utilisateur pourra ajouter un fichier à ses favoris.

Les favoris seront personnels et ne modifieront pas les permissions du document.

## 7.7. Documents récents

La bibliothèque affichera les fichiers récemment consultés ou modifiés selon les événements enregistrés.

Chaque utilisateur disposera de son propre historique de consultation.

---

# 8. ORGANISATION DES DOSSIERS — FOLDER MANAGEMENT

## 8.1. Objectif

Permettre une organisation hiérarchique des documents.

## 8.2. Création de dossiers

Un utilisateur autorisé pourra :

- Créer un dossier.
- Nommer un dossier.
- Ajouter une description.
- Choisir son emplacement.
- Définir ses permissions.
- Ajouter des fichiers.
- Déplacer un dossier.

## 8.3. Structure hiérarchique

Les dossiers pourront contenir :

- Des fichiers.
- Des sous-dossiers.

Exemple :

```text
SERVICEFLOW DOCUMENTS
│
├── Administration
│   ├── Documents entreprise
│   ├── Documents légaux
│   └── Ressources internes
│
├── Clients
│   ├── Client A
│   │   ├── Contrats
│   │   └── Documents
│   │
│   └── Client B
│
├── Projets
│   ├── Projet A
│   │   ├── Images
│   │   ├── Documents
│   │   └── Livrables
│   │
│   └── Projet B
│
├── Facturation
│   ├── Factures
│   └── Reçus
│
└── Archives
```

Cette structure constitue un exemple d'organisation. Les dossiers métier ne devront pas être créés automatiquement de manière rigide si les besoins de l'entreprise diffèrent.

## 8.4. Gestion des dossiers

Actions disponibles :

- Renommer.
- Déplacer.
- Copier.
- Supprimer.
- Restaurer.
- Archiver.
- Partager.
- Consulter les propriétés.

## 8.5. Règles de gestion

Le système devra empêcher :

- La création de boucles hiérarchiques.
- Le déplacement d'un dossier dans lui-même.
- Les noms invalides.
- Les conflits de noms lorsque la politique choisie les interdit.
- L'accès aux dossiers non autorisés.

La suppression d'un dossier contenant des fichiers devra suivre une procédure définie : suppression récursive autorisée, déplacement préalable ou refus selon les permissions et règles de conservation.

---

# 9. GESTION DES PIÈCES JOINTES — ATTACHMENT MANAGEMENT

## 9.1. Objectif

Permettre à tous les modules métier de joindre des fichiers à leurs enregistrements.

## 9.2. Modules concernés

| Module         | Exemples de pièces jointes      |
| -------------- | ------------------------------- |
| Clients        | Logos, documents, justificatifs |
| Projets        | Cahiers des charges, livrables  |
| Tâches         | Images, documents de travail    |
| Factures       | Documents justificatifs         |
| Contrats       | Contrats et annexes             |
| Communications | Images et documents             |
| Employés       | Documents professionnels        |
| Dépenses       | Reçus et justificatifs          |
| Paiements      | Justificatifs de paiement       |

## 9.3. Association des fichiers

Un fichier pourra être associé à un ou plusieurs enregistrements métier si les règles de sécurité l'autorisent.

L'association devra être enregistrée dans une table dédiée.

Elle devra notamment contenir :

- Identifiant.
- Tenant ID.
- File ID.
- Type de ressource.
- Identifiant de ressource.
- Utilisateur ayant effectué l'association.
- Date d'association.
- Description facultative.

## 9.4. Règles importantes

L'association d'un fichier à un enregistrement ne devra pas donner automatiquement accès à ce fichier à tous les utilisateurs.

Le système devra vérifier simultanément :

1. Les permissions sur le fichier.
2. Les permissions sur la ressource métier.
3. Les règles de partage applicables.

La suppression d'une association ne devra pas entraîner automatiquement la suppression physique du fichier.

## 9.5. Pièces jointes multiples

Un enregistrement métier pourra posséder plusieurs pièces jointes.

Le système devra permettre :

- L'ajout.
- Le retrait.
- Le remplacement.
- Le classement.
- La consultation.
- Le téléchargement.

---

# 10. GESTION DES IMAGES ET MÉDIAS

## 10.1. Formats pris en charge

Le système devra prévoir la prise en charge des formats suivants, sous réserve de configuration et de validation de sécurité.

| Catégorie     | Formats                                 |
| ------------- | --------------------------------------- |
| Images        | JPG, JPEG, PNG, WebP, GIF               |
| Documents     | PDF, DOCX, DOC, TXT                     |
| Tableurs      | XLSX, XLS, CSV                          |
| Présentations | PPTX, PPT                               |
| Vidéos        | MP4, MOV, WebM                          |
| Audio         | MP3, WAV, M4A                           |
| Archives      | ZIP, 7Z                                 |
| Autres        | Formats configurés par l'administrateur |

Les formats actifs dépendront des capacités techniques et des règles de sécurité de ServiceFlow.

## 10.2. Gestion des images

Les fonctionnalités comprendront :

- Prévisualisation.
- Génération de miniatures.
- Redimensionnement.
- Compression.
- Conversion de format.
- Extraction des dimensions.
- Gestion des métadonnées.

Les traitements devront conserver l'original lorsque la politique de conservation le prévoit.

## 10.3. Gestion des vidéos

Pour les formats compatibles :

- Extraction de métadonnées.
- Durée.
- Dimensions.
- Génération d'une miniature.
- Prévisualisation dans un lecteur compatible.

La lecture devra être adaptée aux capacités du navigateur et du stockage.

## 10.4. Gestion des médias audio

Les utilisateurs autorisés pourront :

- Consulter les informations du fichier.
- Prévisualiser les fichiers audio compatibles.
- Télécharger les fichiers.
- Organiser les médias dans des dossiers.

## 10.5. Métadonnées des médias

Les métadonnées techniques pourront inclure :

- Dimensions.
- Durée.
- Codec lorsque disponible.
- Format.
- Résolution.
- Taille.
- Date de création technique lorsque disponible.

Les métadonnées personnelles inutiles, notamment certaines données EXIF des images, devront pouvoir être supprimées pour protéger la vie privée.

---

# 11. GESTION DES VERSIONS DE FICHIERS

## 11.1. Objectif

Permettre de conserver plusieurs versions successives d'un même document.

## 11.2. Fonctionnement

Lorsqu'un utilisateur remplace un fichier par une nouvelle version, le système devra :

1. Vérifier ses permissions.
2. Valider le nouveau fichier.
3. Enregistrer la nouvelle version.
4. Conserver l'ancienne version selon la politique applicable.
5. Mettre à jour la version courante.
6. Enregistrer l'événement dans l'historique.

## 11.3. Informations d'une version

Chaque version devra posséder :

- Version ID.
- File ID.
- Tenant ID.
- Numéro de version.
- Nom du fichier.
- Taille.
- Empreinte cryptographique.
- Emplacement de stockage.
- Auteur.
- Date de création.
- Commentaire facultatif.
- Statut.

## 11.4. Historique des versions

L'utilisateur autorisé pourra consulter :

- La version actuelle.
- Les versions précédentes.
- Les dates.
- Les auteurs.
- Les tailles.
- Les commentaires.

## 11.5. Restauration

Une version précédente pourra être restaurée.

La restauration devra créer une nouvelle version courante plutôt que supprimer l'historique des versions intermédiaires.

## 11.6. Conservation

Le nombre de versions conservées pourra dépendre :

- Du plan d'abonnement.
- Des paramètres de l'entreprise.
- Des règles de conservation.
- Des exigences de conformité.

Les versions utilisées dans des documents soumis à une obligation de conservation ne devront pas être supprimées automatiquement sans vérification des règles applicables.

---

# 12. PRÉVISUALISATION DES DOCUMENTS

## 12.1. Objectif

Permettre de consulter un fichier sans devoir systématiquement le télécharger.

## 12.2. Formats prévisualisables

| Format | Prévisualisation               |
| ------ | ------------------------------ |
| PDF    | Lecteur PDF                    |
| JPG    | Visionneuse image              |
| PNG    | Visionneuse image              |
| WebP   | Visionneuse image              |
| GIF    | Visionneuse image              |
| MP4    | Lecteur vidéo compatible       |
| MP3    | Lecteur audio                  |
| DOCX   | Aperçu converti si disponible  |
| XLSX   | Aperçu tabulaire si disponible |
| PPTX   | Aperçu converti si disponible  |
| TXT    | Lecteur texte                  |

Les fichiers non compatibles afficheront une information indiquant que la prévisualisation n'est pas disponible.

## 12.3. Interface de prévisualisation

La visionneuse devra proposer :

- Nom du document.
- Type.
- Taille.
- Auteur.
- Date d'ajout.
- Téléchargement autorisé.
- Navigation entre les pages PDF.
- Zoom.
- Plein écran lorsque compatible.
- Fermeture de la fenêtre.

## 12.4. Sécurité

Les documents ne devront pas être exécutés dans le contexte principal de l'application.

Les contenus HTML, SVG et autres formats actifs devront faire l'objet de restrictions spécifiques.

Les conversions devront être réalisées dans un environnement isolé.

---

# 13. PERMISSIONS ET CONTRÔLE DES ACCÈS

## 13.1. Objectif

Garantir que seuls les utilisateurs autorisés puissent consulter, modifier, télécharger ou supprimer les documents.

## 13.2. Permissions principales

| Permission               | Description               |
| ------------------------ | ------------------------- |
| files.view               | Consulter les fichiers    |
| files.upload             | Ajouter des fichiers      |
| files.download           | Télécharger               |
| files.update             | Modifier les informations |
| files.rename             | Renommer                  |
| files.move               | Déplacer                  |
| files.copy               | Copier                    |
| files.delete             | Supprimer                 |
| files.restore            | Restaurer                 |
| files.archive            | Archiver                  |
| files.share              | Partager                  |
| files.manage_versions    | Gérer les versions        |
| files.manage_permissions | Gérer les accès           |
| files.manage_folders     | Gérer les dossiers        |
| files.manage_storage     | Gérer le stockage         |

## 13.3. Niveaux de visibilité

Le système devra prendre en charge :

**Privé :** accès réservé aux personnes autorisées.

**Entreprise :** accès selon les permissions internes de l'entreprise.

**Équipe :** accès limité à une équipe.

**Projet :** accès selon les droits applicables au projet.

**Partagé :** accès accordé explicitement à certains utilisateurs.

**Public :** uniquement pour les ressources explicitement destinées à une diffusion publique et validées par une permission spécifique.

Le niveau de visibilité ne devra jamais contourner les contrôles d'accès.

## 13.4. Permissions héritées

Les fichiers placés dans certains dossiers pourront hériter des permissions du dossier parent.

Le système devra cependant permettre de définir des restrictions supplémentaires.

Une permission restrictive ne devra pas être contournée par une permission héritée moins restrictive.

## 13.5. Isolation des entreprises

Un utilisateur de l'entreprise A ne devra jamais accéder aux fichiers de l'entreprise B.

Cette règle devra être appliquée :

- Dans les contrôleurs.
- Dans les services.
- Dans les politiques Laravel.
- Dans les requêtes de base de données.
- Dans les URL de téléchargement.
- Dans les traitements asynchrones.
- Dans les opérations de restauration.

## 13.6. Partage externe

Si le partage externe est activé, le système devra prévoir :

- Un lien sécurisé.
- Une date d'expiration.
- Une révocation.
- Une limitation des téléchargements.
- Une protection facultative par mot de passe.
- Un historique des accès.

Le partage externe devra être désactivé par défaut pour les documents sensibles.

---

# 14. STOCKAGE CLOUD — CLOUD STORAGE

## 14.1. Objectif

ServiceFlow devra disposer d'une architecture de stockage indépendante du fournisseur utilisé.

Le système ne devra pas être techniquement dépendant d'un seul fournisseur cloud.

## 14.2. Fournisseurs compatibles

L'architecture devra pouvoir prendre en charge :

- Stockage local pour le développement.
- Amazon S3.
- Cloudflare R2.
- DigitalOcean Spaces.
- Google Cloud Storage.
- Stockages compatibles avec l'API S3.

La compatibilité effective devra être vérifiée pour chaque fonctionnalité, notamment les URL signées, les téléchargements fractionnés et les opérations de copie.

## 14.3. Architecture d'abstraction

Laravel utilisera une couche d'abstraction pour communiquer avec les différents fournisseurs.

Les modules métier ne devront jamais communiquer directement avec Amazon S3 ou un autre fournisseur.

Ils devront utiliser le service documentaire.

## 14.4. Configuration du stockage

Chaque environnement devra disposer de paramètres adaptés :

- Fournisseur.
- Région.
- Bucket.
- Identifiants sécurisés.
- Endpoint.
- Politique d'accès.
- Limites.
- Configuration des URL temporaires.

Les identifiants devront être conservés dans un gestionnaire de secrets ou dans des variables d'environnement sécurisées.

Ils ne devront jamais être enregistrés dans le frontend.

## 14.5. Répartition des fichiers

Le système pourra répartir les fichiers selon :

- L'entreprise.
- Le type de document.
- L'année.
- La catégorie.
- L'identifiant interne.

Exemple logique :

```text
serviceflow-storage/
    tenant_001/
        documents/
        images/
        invoices/
        contracts/
        projects/

    tenant_002/
        documents/
        images/
        invoices/
        contracts/
        projects/
```

Cette structure est logique et illustrative. Les chemins physiques définitifs devront être générés côté backend et ne seront pas directement contrôlables par les utilisateurs.

## 14.6. Changement de fournisseur

Le système devra permettre de migrer les fichiers vers un autre fournisseur sans modifier les modules métier.

Une migration devra prévoir :

1. Inventaire des fichiers.
2. Vérification des métadonnées.
3. Copie.
4. Vérification des empreintes.
5. Validation des destinations.
6. Basculement contrôlé.
7. Possibilité de retour arrière.
8. Nettoyage des anciennes copies après validation.

---

# 15. GESTION DES QUOTAS DE STOCKAGE

## 15.1. Objectif

Contrôler la quantité de stockage consommée par chaque entreprise.

## 15.2. Quotas par abonnement

Les limites de stockage pourront dépendre du plan d'abonnement.

Exemple de configuration indicative :

| Plan         |        Stockage |
| ------------ | --------------: |
| Free         |            1 Go |
| Starter      |           10 Go |
| Professional |           50 Go |
| Business     |          200 Go |
| Enterprise   | Personnalisable |

Ces valeurs sont des propositions initiales et ne constituent pas encore la grille commerciale définitive de ServiceFlow.

## 15.3. Calcul du stockage

Le calcul devra prendre en compte :

- Les fichiers originaux.
- Les versions conservées.
- Les miniatures.
- Les fichiers générés.
- Les autres objets stockés imputables au tenant.

Les éléments temporaires et les copies techniques devront suivre une politique comptable définie afin d'éviter les doubles comptabilisations.

## 15.4. Tableau de consommation

L'entreprise pourra consulter :

- Stockage total autorisé.
- Stockage utilisé.
- Stockage disponible.
- Pourcentage consommé.
- Nombre de fichiers.
- Répartition par catégorie.
- Répartition par module.

## 15.5. Alertes de stockage

Des alertes pourront être déclenchées à :

- 70 %.
- 85 %.
- 95 %.
- 100 %.

Les seuils devront être configurables.

## 15.6. Dépassement du quota

Lorsque le quota est atteint :

- Les nouveaux téléversements seront bloqués.
- Les utilisateurs recevront une explication.
- Les téléchargements resteront accessibles.
- La consultation restera possible.
- Les suppressions resteront autorisées.
- Les administrateurs pourront consulter les possibilités d'augmentation du stockage.

Une marge technique pourra être prévue pour les opérations de maintenance et les traitements internes.

## 15.7. Réconciliation du stockage

Un processus périodique devra comparer :

- Les métadonnées en base de données.
- Les objets réellement présents dans le stockage.
- Les consommations enregistrées.

Il devra détecter les fichiers orphelins, les références invalides et les écarts de consommation.

---

# 16. COMPRESSION ET OPTIMISATION

## 16.1. Objectif

Réduire les coûts de stockage et améliorer les performances de ServiceFlow.

## 16.2. Images

Les opérations possibles :

- Compression.
- Redimensionnement.
- Génération de miniatures.
- Conversion WebP.
- Suppression des métadonnées inutiles.
- Optimisation des images volumineuses.

## 16.3. Documents

L'optimisation des documents devra être facultative et ne devra jamais modifier silencieusement un document original.

Les fichiers originaux devront rester disponibles lorsque leur conservation est requise.

## 16.4. Médias

Les vidéos pourront faire l'objet de traitements spécifiques :

- Extraction d'une miniature.
- Extraction des informations techniques.
- Conversion vers des formats compatibles lorsque nécessaire.

## 16.5. Traitements asynchrones

Les traitements lourds devront être exécutés en arrière-plan grâce au système de queues Laravel.

L'interface devra afficher les états de traitement.

## 16.6. Politique de conservation des originaux

Une configuration devra déterminer :

- Si l'original est conservé.
- Si une version optimisée est créée.
- Si l'optimisation est obligatoire.
- Si une conversion est autorisée.
- Si une restauration de l'original est possible.

Pour les documents contractuels, financiers et administratifs, la conservation de l'original devra être privilégiée.

---

# 17. SÉCURITÉ DES FICHIERS

## 17.1. Principes généraux

La sécurité documentaire devra être intégrée à toutes les opérations.

Le système devra notamment se protéger contre :

- Les téléchargements non autorisés.
- Les fichiers malveillants.
- Les extensions trompeuses.
- Les traversées de chemins.
- Les attaques par injection.
- Les fichiers excessivement volumineux.
- Les accès inter-entreprises.
- Les liens de téléchargement exposés.
- Les fichiers actifs dangereux.

## 17.2. Validation des formats

Le système ne devra pas faire confiance uniquement à l'extension d'un fichier.

Il devra vérifier :

- L'extension.
- Le type MIME.
- La signature réelle du format lorsque disponible.
- La taille.
- Les règles de sécurité applicables.

## 17.3. Noms internes

Les fichiers devront recevoir des identifiants internes non prévisibles.

Le nom original sera conservé dans les métadonnées.

Cela permettra d'éviter les conflits de noms et certaines attaques liées à la manipulation des chemins.

## 17.4. Stockage privé

Les fichiers privés ne devront pas être accessibles directement depuis une URL publique permanente.

Les accès devront passer par une vérification d'autorisation ou une URL temporaire sécurisée.

## 17.5. Chiffrement

Le système devra prendre en charge :

- Le chiffrement des communications HTTPS.
- Le chiffrement au repos fourni par le stockage.
- La gestion sécurisée des clés.
- La rotation des clés lorsque nécessaire.
- La protection des secrets.

Le chiffrement applicatif spécifique pourra être ajouté pour certaines catégories de documents particulièrement sensibles.

## 17.6. Protection des fichiers sensibles

Les documents financiers, contractuels et administratifs pourront bénéficier de restrictions renforcées.

Exemples :

- Téléchargement limité.
- Partage externe interdit.
- Historique obligatoire.
- Accès réservé à certains rôles.
- Conservation renforcée.

## 17.7. Journalisation

Les événements suivants devront être enregistrés :

- Upload.
- Download.
- Preview.
- Rename.
- Move.
- Copy.
- Delete.
- Restore.
- Share.
- Permission change.
- Version creation.
- Quarantine.
- Archive.

Les journaux devront être cohérents avec le document 26 consacré à l'audit et à la traçabilité.

---

# 18. ANALYSE ANTIVIRUS

## 18.1. Objectif

Détecter les fichiers potentiellement dangereux avant leur mise à disposition.

## 18.2. Architecture

Le système devra intégrer un service antivirus indépendant du service principal Laravel.

Une solution telle que ClamAV pourra être étudiée pour cette fonction.

## 18.3. Processus d'analyse

```text
UPLOAD
   |
   v
TEMPORARY STORAGE
   |
   v
FILE VALIDATION
   |
   v
ANTIVIRUS QUEUE
   |
   v
ANTIVIRUS SCANNING
   |
   +-------------------+
   |                   |
   v                   v
CLEAN               INFECTED
   |                   |
   v                   v
AVAILABLE          QUARANTINE
                       |
                       v
                  ADMIN REVIEW
```

## 18.4. Résultats possibles

| Résultat   | Action                      |
| ---------- | --------------------------- |
| Clean      | Autoriser le traitement     |
| Infected   | Mise en quarantaine         |
| Suspicious | Bloquer et examiner         |
| Error      | Maintenir le blocage        |
| Timeout    | Relancer selon la politique |

Un fichier dont l'analyse a échoué ne devra pas être considéré comme sain.

## 18.5. Quarantaine

Les fichiers suspects devront être placés dans un espace isolé.

Ils ne devront pas être accessibles par les utilisateurs ordinaires.

Seuls les administrateurs autorisés pourront consulter les informations relatives à la quarantaine.

## 18.6. Mise à jour antivirus

Le système devra prévoir :

- La mise à jour des signatures.
- La surveillance du service.
- La gestion des erreurs.
- Les nouvelles tentatives.
- Les alertes en cas d'indisponibilité.

---

# 19. SUPPRESSION, ARCHIVAGE ET RESTAURATION

## 19.1. Suppression logique

La suppression normale d'un fichier devra être logique.

Le fichier sera placé dans la corbeille et ne sera plus visible dans la bibliothèque principale.

Les métadonnées nécessaires à sa restauration seront conservées.

## 19.2. Corbeille

Chaque entreprise disposera d'une corbeille documentaire.

Elle affichera :

- Nom.
- Type.
- Taille.
- Utilisateur ayant supprimé le fichier.
- Date de suppression.
- Date prévue de suppression définitive.

## 19.3. Restauration

Un utilisateur autorisé pourra restaurer un fichier.

Le système devra vérifier :

- Le quota.
- L'existence du dossier de destination.
- Les permissions.
- L'intégrité des données.
- Les éventuelles contraintes de conservation.

## 19.4. Suppression définitive

La suppression définitive devra suivre un processus contrôlé.

Elle pourra inclure :

1. Vérification des obligations de conservation.
2. Vérification des dépendances.
3. Suppression de l'objet physique.
4. Suppression des métadonnées devenues inutiles.
5. Nettoyage des miniatures.
6. Traitement des anciennes versions.
7. Enregistrement de l'opération.

Les fichiers associés à des obligations légales, des factures ou des contrats devront être protégés contre une suppression prématurée.

## 19.5. Archivage

L'archivage permettra de conserver des documents qui ne sont plus utilisés quotidiennement.

Les fichiers archivés resteront consultables selon les permissions.

L'archivage ne devra pas être confondu avec la suppression.

## 19.6. Conservation automatique

Une politique configurable devra définir :

- La durée de conservation de la corbeille.
- La durée de conservation des versions.
- Les règles d'archivage.
- Les exceptions.
- Les documents soumis à une conservation obligatoire.

---

# 20. RECHERCHE DOCUMENTAIRE

## 20.1. Objectif

Permettre aux utilisateurs de retrouver rapidement leurs documents.

## 20.2. Recherche simple

La recherche devra permettre de retrouver les fichiers selon :

- Nom.
- Extension.
- Type.
- Catégorie.
- Dossier.
- Auteur.

## 20.3. Recherche avancée

Les filtres avancés comprendront :

- Date de création.
- Date de modification.
- Taille minimale.
- Taille maximale.
- Propriétaire.
- Module associé.
- Statut.
- Version.
- Visibilité.

## 20.4. Recherche globale

Le système documentaire devra être intégré au système global de recherche ServiceFlow.

Un utilisateur pourra retrouver un document depuis la barre de recherche principale si ses permissions l'autorisent.

## 20.5. Recherche dans le contenu

Une évolution pourra intégrer l'indexation du contenu de certains documents.

Exemples :

- PDF textuels.
- Documents Word.
- Fichiers texte.

Cette fonctionnalité pourra nécessiter un moteur d'indexation dédié.

Les documents confidentiels devront respecter les mêmes règles d'accès dans l'indexation et dans les résultats.

## 20.6. Performance

La recherche devra :

- Utiliser des index adaptés.
- Être paginée.
- Respecter les permissions.
- Éviter les recherches globales non contrôlées.
- Supporter un volume important de documents.

---

# 21. ARCHITECTURE DE LA BASE DE DONNÉES

## 21.1. Objectif

Définir les principales structures relationnelles nécessaires au fonctionnement du système documentaire.

La conception détaillée des colonnes, types SQL, index, contraintes et migrations devra rester cohérente avec le document 21 consacré à la base de données.

## 21.2. Tables principales

| Table                   | Responsabilité                 |
| ----------------------- | ------------------------------ |
| files                   | Métadonnées principales        |
| file_versions           | Versions                       |
| folders                 | Dossiers                       |
| file_attachments        | Associations métier            |
| file_permissions        | Permissions spécifiques        |
| file_shares             | Partages                       |
| file_download_logs      | Historique des téléchargements |
| file_activity_logs      | Historique des opérations      |
| file_favorites          | Favoris                        |
| file_tags               | Étiquettes                     |
| file_tag_assignments    | Associations des étiquettes    |
| storage_disks           | Configuration des stockages    |
| storage_usage           | Consommation par entreprise    |
| file_upload_sessions    | Sessions de téléversement      |
| file_upload_chunks      | Fragments de téléversement     |
| file_scans              | Résultats antivirus            |
| file_previews           | Prévisualisations générées     |
| file_processing_jobs    | Suivi des traitements          |
| file_retention_policies | Règles de conservation         |

## 21.3. Table files

Champs principaux :

```text
id
organization_id
uploaded_by
folder_id
original_name
stored_name
extension
mime_type
file_size
storage_disk
storage_path
category
visibility
status
checksum
current_version_id
is_favorite
is_archived
created_at
updated_at
deleted_at
```

## 21.4. Table file_versions

```text
id
organization_id
file_id
version_number
original_name
storage_disk
storage_path
file_size
checksum
mime_type
uploaded_by
change_description
created_at
```

## 21.5. Table folders

```text
id
organization_id
parent_id
name
description
created_by
visibility
created_at
updated_at
deleted_at
```

## 21.6. Table file_attachments

```text
id
organization_id
file_id
attachable_type
attachable_id
attached_by
description
created_at
```

## 21.7. Table file_permissions

```text
id
organization_id
file_id
user_id
team_id
permission_type
granted_by
created_at
updated_at
```

Les permissions pourront être étendues à d'autres types de sujets si l'architecture RBAC le nécessite.

## 21.8. Table storage_usage

```text
id
organization_id
total_quota
used_storage
reserved_storage
file_count
last_calculated_at
created_at
updated_at
```

Les valeurs de consommation devront être réconciliables avec les objets réellement stockés.

## 21.9. Relations principales

```text
TENANTS
   |
   +---- FILES
   |       |
   |       +---- FILE_VERSIONS
   |       |
   |       +---- FILE_ATTACHMENTS
   |       |
   |       +---- FILE_PERMISSIONS
   |       |
   |       +---- FILE_SCANS
   |       |
   |       +---- FILE_ACTIVITY_LOGS
   |
   +---- FOLDERS
   |       |
   |       +---- SUBFOLDERS
   |
   +---- STORAGE_USAGE
   |
   +---- FILE_SHARES
```

## 21.10. Contraintes de base de données

Le système devra notamment garantir :

- L'unicité des identifiants.
- La cohérence des relations.
- L'isolation par tenant.
- La cohérence des versions.
- La prévention des associations invalides.
- La gestion des suppressions logiques.
- L'intégrité des historiques.

Les clés étrangères et les contraintes devront être conçues de manière à empêcher les références inter-entreprises.

---

# 22. API LARAVEL — FILE MANAGEMENT API

## 22.1. Principes

Toutes les opérations documentaires devront être accessibles à travers des API sécurisées.

Les API devront respecter l'architecture définie dans le document 22 consacré à l'architecture et aux endpoints.

Les routes seront versionnées.

Préfixe proposé :

```text
/api/v1/files
```

## 22.2. API des fichiers

| Méthode | Endpoint                    | Fonction                |
| ------- | --------------------------- | ----------------------- |
| GET     | /api/v1/files               | Liste des fichiers      |
| POST    | /api/v1/files               | Création d'un fichier   |
| GET     | /api/v1/files/{id}          | Détails d'un fichier    |
| PATCH   | /api/v1/files/{id}          | Modification            |
| DELETE  | /api/v1/files/{id}          | Suppression             |
| POST    | /api/v1/files/{id}/restore  | Restauration            |
| POST    | /api/v1/files/{id}/archive  | Archivage               |
| POST    | /api/v1/files/{id}/download | Téléchargement autorisé |
| GET     | /api/v1/files/{id}/preview  | Prévisualisation        |
| GET     | /api/v1/files/{id}/versions | Historique des versions |
| POST    | /api/v1/files/{id}/versions | Nouvelle version        |
| POST    | /api/v1/files/{id}/share    | Partage                 |
| GET     | /api/v1/files/{id}/activity | Historique              |

## 22.3. API de téléversement

| Méthode | Endpoint                      | Fonction              |
| ------- | ----------------------------- | --------------------- |
| POST    | /api/v1/uploads               | Initialiser un upload |
| POST    | /api/v1/uploads/{id}/chunks   | Envoyer un fragment   |
| GET     | /api/v1/uploads/{id}          | État du transfert     |
| POST    | /api/v1/uploads/{id}/complete | Finaliser             |
| DELETE  | /api/v1/uploads/{id}          | Annuler               |

## 22.4. API des dossiers

| Méthode | Endpoint                      | Fonction           |
| ------- | ----------------------------- | ------------------ |
| GET     | /api/v1/folders               | Liste des dossiers |
| POST    | /api/v1/folders               | Créer un dossier   |
| GET     | /api/v1/folders/{id}          | Détails            |
| PATCH   | /api/v1/folders/{id}          | Modifier           |
| DELETE  | /api/v1/folders/{id}          | Supprimer          |
| POST    | /api/v1/folders/{id}/move     | Déplacer           |
| GET     | /api/v1/folders/{id}/contents | Contenu            |

## 22.5. API de recherche

```text
GET /api/v1/files/search
```

Paramètres possibles :

- query.
- type.
- category.
- folder_id.
- user_id.
- date_from.
- date_to.
- min_size.
- max_size.
- status.
- module.
- page.
- per_page.

## 22.6. API des quotas

```text
GET /api/v1/storage/usage
GET /api/v1/storage/quota
GET /api/v1/storage/breakdown
```

## 22.7. API des permissions

```text
GET    /api/v1/files/{id}/permissions
POST   /api/v1/files/{id}/permissions
PATCH  /api/v1/files/{id}/permissions/{permissionId}
DELETE /api/v1/files/{id}/permissions/{permissionId}
```

## 22.8. Format des réponses

Les réponses devront utiliser un format JSON uniforme.

Exemple :

```json
{
    "success": true,
    "message": "File uploaded successfully.",
    "data": {
        "id": "file_uuid",
        "name": "contract.pdf",
        "mime_type": "application/pdf",
        "size": 245760,
        "status": "pending_scan"
    },
    "meta": null
}
```

Les réponses d'erreur devront contenir :

- Un code d'erreur.
- Un message compréhensible.
- Les détails de validation lorsque nécessaire.
- Un identifiant de requête pour faciliter le diagnostic.

Les informations sensibles et les chemins physiques ne devront jamais être exposés.

---

# 23. INTERFACE FRONTEND PWA

## 23.1. Objectif

Créer une interface documentaire moderne, simple et cohérente avec le design system général de ServiceFlow.

## 23.2. Pages principales

| Page                 | Fonction                  |
| -------------------- | ------------------------- |
| /files               | Bibliothèque documentaire |
| /files/recent        | Documents récents         |
| /files/shared        | Documents partagés        |
| /files/favorites     | Favoris                   |
| /files/trash         | Corbeille                 |
| /files/archived      | Archives                  |
| /files/folders/{id}  | Contenu d'un dossier      |
| /files/{id}          | Détails d'un fichier      |
| /files/{id}/versions | Versions                  |
| /settings/storage    | Paramètres de stockage    |

Les routes définitives devront respecter l'organisation frontend du document 23.

## 23.3. Tableau de bord documentaire

La page principale affichera :

**En-tête :**

- Titre Documents.
- Barre de recherche.
- Bouton Nouveau dossier.
- Bouton Importer.

**Statistiques :**

- Nombre de fichiers.
- Stockage utilisé.
- Stockage disponible.
- Documents récents.

**Navigation :**

- Tous les fichiers.
- Mes fichiers.
- Partagés.
- Favoris.
- Archives.
- Corbeille.

**Zone principale :**

- Dossiers.
- Documents.
- Filtres.
- Tri.
- Pagination.

## 23.4. Fenêtre de téléversement

Elle devra contenir :

- Zone de dépôt.
- Bouton de sélection.
- Liste des fichiers.
- Progression.
- Statuts.
- Erreurs.
- Annulation.

## 23.5. Menu contextuel

Chaque fichier pourra proposer les actions autorisées :

- Ouvrir.
- Prévisualiser.
- Télécharger.
- Renommer.
- Déplacer.
- Copier.
- Partager.
- Ajouter aux favoris.
- Historique des versions.
- Archiver.
- Supprimer.

Les actions non autorisées ne devront pas être proposées à l'utilisateur.

## 23.6. Interface mobile

Sur smartphone :

- Les tableaux seront adaptés à des listes mobiles.
- Les actions seront accessibles depuis des menus adaptés.
- Le téléversement utilisera le sélecteur natif lorsque possible.
- La prévisualisation sera responsive.
- La navigation restera utilisable avec une seule main.

## 23.7. Gestion des états

Toutes les pages devront prévoir :

- Chargement.
- Liste vide.
- Erreur réseau.
- Accès refusé.
- Fichier introuvable.
- Téléversement en cours.
- Traitement en cours.
- Succès.
- Échec.

## 23.8. Accessibilité

L'interface devra respecter les bonnes pratiques d'accessibilité :

- Navigation clavier.
- Contrastes suffisants.
- Libellés accessibles.
- Indications de progression.
- Compatibilité avec les lecteurs d'écran.
- Gestion claire du focus.

---

# 24. FONCTIONNEMENT PWA ET MODE HORS LIGNE

## 24.1. Objectif

Garantir une expérience documentaire adaptée aux contraintes de la PWA.

## 24.2. Fonctionnement en ligne

Toutes les fonctionnalités documentaires seront disponibles selon les permissions.

## 24.3. Fonctionnement hors ligne

En mode hors ligne, le système pourra permettre :

- La consultation de certaines métadonnées déjà mises en cache.
- La consultation de certains documents explicitement téléchargés pour un usage hors ligne.
- La préparation locale d'une opération de téléversement si cette fonctionnalité est activée.

## 24.4. Synchronisation

Lorsque la connexion sera rétablie, la PWA pourra synchroniser les opérations compatibles.

Elle devra vérifier :

- L'authentification.
- Les permissions actuelles.
- L'existence des ressources.
- Les quotas.
- Les éventuels conflits.
- L'état des téléversements.

## 24.5. Protection du cache

Les documents sensibles ne devront pas être mis en cache automatiquement.

Le cache devra :

- Être limité aux contenus autorisés.
- Respecter les règles de confidentialité.
- Éviter le stockage permanent de données sensibles.
- Être nettoyé lors de la déconnexion lorsque nécessaire.

Un document dont les droits ont été révoqués ne devra plus être considéré comme accessible en ligne, même si une ancienne copie existe dans le cache local.

---

# 25. INTÉGRATION AVEC LES AUTRES MODULES SERVICEFLOW

Le système documentaire devra être utilisable par l'ensemble des modules.

| Module            | Intégration                        |
| ----------------- | ---------------------------------- |
| Dashboard         | Documents récents et statistiques  |
| CRM               | Documents clients                  |
| Clients           | Pièces jointes                     |
| Contacts          | Documents associés                 |
| Projets           | Dossiers et livrables              |
| Tâches            | Fichiers de travail                |
| Équipes           | Documents partagés                 |
| Employés          | Documents professionnels           |
| Facturation       | Factures et justificatifs          |
| Paiements         | Justificatifs                      |
| Dépenses          | Reçus                              |
| Contrats          | Documents contractuels             |
| Communications    | Pièces jointes                     |
| Notifications     | Liens sécurisés vers les documents |
| Recherche globale | Résultats documentaires            |
| Audit Trail       | Historique documentaire            |
| Administration    | Gestion des quotas                 |
| Abonnements       | Limites de stockage                |

## 25.1. Règle d'intégration

Les modules métier ne devront jamais enregistrer directement leurs fichiers dans des répertoires indépendants.

Ils devront obligatoirement utiliser le service documentaire.

## 25.2. Suppression d'une ressource métier

Lorsqu'un client, un projet ou une tâche est supprimé, les fichiers associés ne devront pas être automatiquement supprimés.

Le comportement dépendra :

- Des règles de conservation.
- Des associations.
- Des obligations légales.
- Des paramètres d'archivage.

## 25.3. Documents liés à plusieurs modules

Un même document pourra être associé à plusieurs ressources métier.

La suppression d'une association ne devra pas supprimer les autres associations.

---

# 26. TRAÇABILITÉ ET HISTORIQUE DOCUMENTAIRE

## 26.1. Objectif

Garantir une traçabilité complète des opérations documentaires importantes.

## 26.2. Événements

Le système devra enregistrer :

- File uploaded.
- File downloaded.
- File previewed.
- File renamed.
- File moved.
- File copied.
- File archived.
- File restored.
- File deleted.
- File permanently deleted.
- File shared.
- Permission granted.
- Permission revoked.
- Version created.
- Version restored.
- Antivirus scan completed.
- File quarantined.

## 26.3. Informations enregistrées

Chaque événement devra contenir :

- Identifiant.
- Tenant.
- Utilisateur.
- Type d'événement.
- Fichier concerné.
- Date.
- Résultat.
- Métadonnées utiles.
- Identifiant de requête lorsque disponible.

## 26.4. Protection des journaux

Les journaux d'audit devront être protégés contre les modifications non autorisées.

Leur durée de conservation devra être définie en cohérence avec le document 26.

---

# 27. ARCHITECTURE MULTI-TENANT

## 27.1. Objectif

Garantir une séparation stricte entre les documents de toutes les entreprises utilisant ServiceFlow.

## 27.2. Isolation en base de données

Toutes les ressources documentaires devront être rattachées à un tenant lorsque cela est applicable.

Les requêtes devront automatiquement appliquer le contexte de l'entreprise.

## 27.3. Isolation dans le stockage

Les objets devront être organisés de manière à éviter toute collision entre les entreprises.

Chaque opération devra utiliser un chemin généré et validé par le backend.

## 27.4. Isolation des traitements asynchrones

Chaque tâche documentaire devra conserver son contexte tenant.

Les workers devront vérifier le contexte avant d'exécuter une opération.

Aucun traitement ne devra utiliser un identifiant de fichier sans vérifier son appartenance à l'entreprise concernée.

## 27.5. Isolation des URL

Les URL temporaires devront être générées pour les fichiers du tenant autorisé uniquement.

## 27.6. Tests d'isolation

Des tests devront vérifier qu'une entreprise ne peut jamais :

- Consulter les fichiers d'une autre.
- Télécharger les documents d'une autre.
- Modifier leurs métadonnées.
- Restaurer leurs fichiers.
- Accéder à leurs versions.
- Utiliser leurs sessions de téléversement.
- Consulter leurs statistiques de stockage.

---

# 28. PERFORMANCE ET ÉVOLUTIVITÉ

## 28.1. Objectifs

Le système devra supporter une augmentation progressive :

- Du nombre d'entreprises.
- Du nombre d'utilisateurs.
- Du nombre de fichiers.
- Du volume total stocké.
- Du nombre de téléversements simultanés.
- Du nombre de téléchargements simultanés.

## 28.2. Optimisations backend

Laravel devra utiliser :

- Les queues pour les traitements lourds.
- La pagination pour les listes.
- Des index adaptés.
- Le cache pour les métadonnées appropriées.
- Des requêtes optimisées.
- Le traitement asynchrone des médias.
- Une séparation des responsabilités.

## 28.3. Optimisations stockage

Le stockage devra permettre :

- Une augmentation indépendante de la capacité.
- Une distribution des fichiers.
- Une migration entre fournisseurs.
- Une gestion des objets volumineux.
- Une surveillance des coûts.

## 28.4. Objectifs de performance

Les objectifs initiaux seront :

| Opération                       | Objectif            |
| ------------------------------- | ------------------- |
| Affichage de la bibliothèque    | Moins de 2 secondes |
| Consultation des métadonnées    | Moins de 1 seconde  |
| Recherche simple                | Moins de 2 secondes |
| Création d'un dossier           | Moins de 1 seconde  |
| Génération d'une URL temporaire | Moins de 1 seconde  |

Ces objectifs concernent les opérations applicatives dans des conditions normales. Les transferts de fichiers dépendront notamment de la taille et de la connexion Internet.

---

# 29. SAUVEGARDE ET RÉCUPÉRATION DES FICHIERS

## 29.1. Objectif

Protéger les documents contre les pertes accidentelles ou les incidents techniques.

## 29.2. Sauvegardes

Le système devra prévoir :

- Sauvegarde de la base de données.
- Sauvegarde des métadonnées.
- Protection des objets stockés.
- Sauvegarde des configurations.
- Vérification de l'intégrité.

## 29.3. Récupération

Le système devra permettre de récupérer :

- Les métadonnées.
- Les fichiers.
- Les versions.
- Les associations métier.
- Les dossiers.
- Les informations de stockage.

## 29.4. Tests de restauration

Des tests périodiques devront vérifier que les sauvegardes sont réellement exploitables.

Les procédures de reprise devront être documentées dans le futur document Backup & Disaster Recovery.

---

# 30. NOTIFICATIONS DOCUMENTAIRES

Le système devra pouvoir déclencher des notifications lorsqu'un événement documentaire important survient.

| Événement                       | Notification                      |
| ------------------------------- | --------------------------------- |
| Nouveau fichier partagé         | Notification utilisateur          |
| Nouveau document dans un projet | Notification équipe concernée     |
| Nouvelle version                | Notification abonnés au document  |
| Partage externe                 | Notification propriétaire         |
| Quota proche de la limite       | Notification administrateur       |
| Quota atteint                   | Notification administrateur       |
| Fichier refusé                  | Notification utilisateur          |
| Analyse antivirus échouée       | Notification administrateur       |
| Document restauré               | Notification utilisateur concerné |

Les notifications devront utiliser le système centralisé défini dans le document 19.

Les utilisateurs devront pouvoir configurer certaines préférences de notification.

---

# 31. ADMINISTRATION ET CONFIGURATION

## 31.1. Paramètres de l'entreprise

Les administrateurs autorisés pourront configurer :

- Quota de stockage.
- Formats autorisés.
- Taille maximale des fichiers.
- Durée de conservation de la corbeille.
- Politique de partage.
- Politique d'archivage.
- Gestion des versions.
- Accès à la bibliothèque.
- Notifications documentaires.

## 31.2. Paramètres plateforme

Les administrateurs de ServiceFlow devront pouvoir gérer :

- Fournisseurs de stockage.
- Configuration des disques.
- Limites globales.
- Services antivirus.
- Files de traitement.
- Politique de conservation.
- Surveillance du stockage.
- Coûts de stockage.
- Incidents techniques.

## 31.3. Séparation des responsabilités

Un administrateur d'entreprise ne devra pas pouvoir modifier les configurations techniques globales de stockage de ServiceFlow.

Les responsabilités devront être séparées entre :

- Administrateur de plateforme.
- Administrateur d'entreprise.
- Gestionnaire documentaire.
- Utilisateur standard.

---

# 32. GESTION DES ERREURS

Le système devra prévoir une gestion uniforme des erreurs.

| Code                   | Situation                 |
| ---------------------- | ------------------------- |
| FILE_NOT_FOUND         | Fichier introuvable       |
| FILE_ACCESS_DENIED     | Accès refusé              |
| FILE_TOO_LARGE         | Fichier trop volumineux   |
| FILE_TYPE_NOT_ALLOWED  | Format interdit           |
| STORAGE_QUOTA_EXCEEDED | Quota dépassé             |
| UPLOAD_FAILED          | Téléversement échoué      |
| UPLOAD_EXPIRED         | Session expirée           |
| FILE_SCAN_FAILED       | Analyse antivirus échouée |
| FILE_QUARANTINED       | Fichier en quarantaine    |
| STORAGE_UNAVAILABLE    | Stockage indisponible     |
| FILE_VERSION_NOT_FOUND | Version introuvable       |
| FOLDER_NOT_FOUND       | Dossier introuvable       |
| INVALID_FILE_OPERATION | Opération invalide        |
| FILE_PROCESSING_FAILED | Traitement échoué         |

Les messages affichés aux utilisateurs devront être compréhensibles.

Les détails techniques devront rester accessibles uniquement aux personnes autorisées.

---

# 33. TESTS ET CONTRÔLE QUALITÉ

Le système devra faire l'objet de tests à plusieurs niveaux.

## 33.1. Tests unitaires

Ils vérifieront notamment :

- Création des fichiers.
- Validation des formats.
- Gestion des dossiers.
- Calcul des quotas.
- Gestion des versions.
- Permissions.
- Suppression.
- Restauration.

## 33.2. Tests d'intégration

Ils vérifieront :

- Laravel avec le stockage.
- Laravel avec les queues.
- Laravel avec l'antivirus.
- API avec la PWA.
- Bibliothèque avec les modules métier.
- Notifications documentaires.

## 33.3. Tests de sécurité

Ils devront notamment couvrir :

- Isolation multi-tenant.
- Accès non autorisés.
- Manipulation des identifiants.
- URL temporaires.
- Validation MIME.
- Traversée de chemins.
- Fichiers malveillants de test.
- Révocation des permissions.
- Protection des fichiers privés.

## 33.4. Tests de performance

Ils devront simuler :

- Plusieurs téléversements simultanés.
- Plusieurs téléchargements.
- Des bibliothèques volumineuses.
- Des recherches importantes.
- Des traitements asynchrones.
- Une indisponibilité temporaire du stockage.

## 33.5. Tests PWA

Ils devront vérifier :

- Ordinateur.
- Android.
- iOS.
- Tablette.
- Responsive design.
- Connexion lente.
- Perte de connexion.
- Reprise des téléversements.
- Synchronisation.

---

# 34. CRITÈRES D'ACCEPTATION FINALE

Le système documentaire sera considéré comme fonctionnellement acceptable lorsque les conditions suivantes seront satisfaites.

| N°  | Critère        | Résultat attendu                            |
| --- | -------------- | ------------------------------------------- |
| 1   | Upload         | Ajouter des fichiers                        |
| 2   | Multi-upload   | Ajouter plusieurs fichiers                  |
| 3   | Download       | Télécharger les fichiers autorisés          |
| 4   | Bibliothèque   | Consulter les documents                     |
| 5   | Dossiers       | Créer et organiser des dossiers             |
| 6   | Pièces jointes | Associer des fichiers aux modules           |
| 7   | Versions       | Conserver plusieurs versions                |
| 8   | Preview        | Prévisualiser les formats compatibles       |
| 9   | Permissions    | Contrôler les accès                         |
| 10  | Cloud          | Utiliser plusieurs fournisseurs compatibles |
| 11  | Quotas         | Contrôler la consommation                   |
| 12  | Optimisation   | Optimiser les médias                        |
| 13  | Antivirus      | Analyser les fichiers                       |
| 14  | Corbeille      | Supprimer et restaurer                      |
| 15  | Archivage      | Archiver les documents                      |
| 16  | Recherche      | Retrouver les fichiers                      |
| 17  | API            | Exposer les opérations nécessaires          |
| 18  | PWA            | Fournir une interface responsive            |
| 19  | Multi-tenant   | Isoler les entreprises                      |
| 20  | Audit          | Tracer les opérations                       |
| 21  | Notifications  | Informer les utilisateurs                   |
| 22  | Administration | Configurer le système                       |
| 23  | Performance    | Respecter les objectifs définis             |
| 24  | Sauvegardes    | Récupérer les documents                     |
| 25  | Tests          | Valider le fonctionnement global            |

---

# 35. ARCHITECTURE TECHNIQUE RECOMMANDÉE

Voici les composants techniques que nous recommandons pour l'implémentation de ce système.

| Composant               | Technologie envisagée                    |
| ----------------------- | ---------------------------------------- |
| Backend                 | Laravel                                  |
| Frontend                | PWA                                      |
| Base de données         | PostgreSQL 16+                           |
| Stockage                | Amazon S3 / Cloudflare R2                |
| Abstraction stockage    | Laravel Filesystem                       |
| Traitements asynchrones | Laravel Queues                           |
| Gestion des queues      | Redis                                    |
| Antivirus               | ClamAV                                   |
| Cache                   | Redis                                    |
| Génération PDF          | Outils de conversion isolés              |
| Optimisation images     | Intervention Image                       |
| Recherche               | Laravel Scout et moteur compatible       |
| Authentification        | Architecture définie dans le document 20 |
| API                     | REST API                                 |

Ces technologies constituent des recommandations d'implémentation. Leur choix définitif devra être validé avec les documents d'architecture technique, de sécurité et de base de données.

---

# 36. DÉCOUPAGE DU DÉVELOPPEMENT

Pour faciliter le développement futur, le système devra être construit progressivement.

| Phase | Module                    | Priorité |
| ----- | ------------------------- | -------- |
| 1     | Architecture documentaire | Critique |
| 2     | Base de données           | Critique |
| 3     | Stockage et abstraction   | Critique |
| 4     | Upload et download        | Critique |
| 5     | Gestion des dossiers      | Haute    |
| 6     | Bibliothèque documentaire | Haute    |
| 7     | Permissions               | Critique |
| 8     | Multi-tenant              | Critique |
| 9     | Pièces jointes            | Haute    |
| 10    | Gestion des versions      | Haute    |
| 11    | Prévisualisation          | Haute    |
| 12    | Quotas                    | Haute    |
| 13    | Antivirus                 | Critique |
| 14    | Optimisation              | Moyenne  |
| 15    | Recherche                 | Haute    |
| 16    | Corbeille et archivage    | Haute    |
| 17    | Audit                     | Haute    |
| 18    | Notifications             | Moyenne  |
| 19    | Administration            | Haute    |
| 20    | Tests et validation       | Critique |

L'ordre exact pourra être ajusté selon les dépendances techniques découvertes pendant la préparation du développement.

---

# 37. RÈGLES FONDAMENTALES NON NÉGOCIABLES

Les règles suivantes devront être respectées durant toute l'implémentation de ServiceFlow.

**Règle 1 :** Aucun module métier ne devra créer son propre système indépendant de gestion documentaire.

**Règle 2 :** Chaque fichier devra être rattaché au tenant propriétaire.

**Règle 3 :** Aucun fichier privé ne devra être accessible publiquement sans autorisation explicite.

**Règle 4 :** Les permissions devront toujours être vérifiées côté backend.

**Règle 5 :** Les fichiers non analysés ne devront pas être considérés comme disponibles.

**Règle 6 :** Les fichiers originaux importants devront être protégés contre les modifications accidentelles.

**Règle 7 :** La suppression d'une association métier ne devra pas supprimer automatiquement le fichier.

**Règle 8 :** Les versions devront être traçables.

**Règle 9 :** Les quotas devront être contrôlés avant les opérations consommatrices de stockage.

**Règle 10 :** Les opérations documentaires importantes devront être enregistrées dans l'audit trail.

**Règle 11 :** Les chemins physiques et les identifiants sensibles du stockage ne devront pas être exposés.

**Règle 12 :** La sécurité multi-tenant devra être vérifiée dans les API, les traitements asynchrones et les opérations de stockage.

---

# 38. RÉSULTAT ATTENDU

À la fin de son développement, ServiceFlow devra disposer d'un véritable système documentaire professionnel.

Chaque entreprise pourra gérer ses documents depuis un espace centralisé.

Les utilisateurs pourront ajouter, organiser, consulter, partager et retrouver leurs fichiers.

Les administrateurs pourront contrôler les permissions, les quotas, les paramètres de stockage et les règles de conservation.

Les différents modules métier pourront utiliser les mêmes services documentaires sans développer leurs propres mécanismes.

L'architecture devra pouvoir évoluer avec l'augmentation du nombre d'entreprises et du volume de documents.

Le système devra également garantir la sécurité, la traçabilité et l'intégrité des informations.

---

# 39. DÉPENDANCES AVEC LES AUTRES DOCUMENTS SERVICEFLOW

Ce document devra rester cohérent avec les références suivantes :

| Document                               | Dépendance                  |
| -------------------------------------- | --------------------------- |
| 07 — Technical Architecture            | Architecture générale       |
| 18 — Onboarding & Company Registration | Création des entreprises    |
| 19 — Notification System               | Notifications documentaires |
| 20 — Security & Access Control         | Permissions et sécurité     |
| 21 — Database & Data Model             | Structures relationnelles   |
| 22 — API Architecture                  | Endpoints documentaires     |
| 23 — Frontend Architecture             | Interface documentaire      |
| 24 — Administration & Configuration    | Paramètres                  |
| 25 — Search & Filtering                | Recherche globale           |
| 26 — Activity Log & Audit Trail        | Traçabilité                 |
| 28 — Import & Export                   | Échanges de fichiers        |
| 33 — Backup & Disaster Recovery        | Sauvegardes et récupération |

Les références 28 et 33 correspondent à la suite prévisionnelle de notre documentation.

---

# 40. VALIDATION FINALE DU DOCUMENT

**Nom :** FILE_STORAGE_DOCUMENT_MANAGEMENT_AND_MEDIA_LIBRARY_SPECIFICATIONS

**Numéro :** 27

**Version :** 1.0

**Projet :** ServiceFlow

**Architecture :** SaaS multi-tenant

**Backend :** Laravel

**Frontend :** PWA

**Nature :** Spécifications fonctionnelles et techniques.

**Objectif :** Définir le système centralisé de gestion des fichiers, documents, pièces jointes et médias de ServiceFlow.

**Statut :** Version initiale rédigée — validation de cohérence technique à effectuer avant développement.

---

## CONTRÔLE DE COMPLÉTUDE

Le document couvre les 20 domaines initialement demandés et ajoute les domaines complémentaires nécessaires :

- Architecture générale.
- Gestion centralisée.
- Upload.
- Download.
- Bibliothèque documentaire.
- Dossiers.
- Pièces jointes.
- Images et médias.
- Versions.
- Prévisualisation.
- Permissions.
- Stockage cloud.
- Quotas.
- Optimisation.
- Sécurité.
- Antivirus.
- Suppression et archivage.
- Recherche.
- Base de données.
- API Laravel.
- Interface PWA.
- Mode hors ligne.
- Intégration métier.
- Audit.
- Multi-tenant.
- Performance.
- Sauvegardes.
- Notifications.
- Administration.
- Gestion des erreurs.
- Tests.
- Critères d'acceptation.
- Découpage du développement.

**Point important :** ce document constitue une spécification de référence complète au niveau fonctionnel et architectural. Il reste nécessaire de réaliser les schémas détaillés, les migrations SQL définitives, les contrats API exhaustifs et les tests d'implémentation avant de considérer le module prêt pour la production.

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous pouvons maintenant passer au :
