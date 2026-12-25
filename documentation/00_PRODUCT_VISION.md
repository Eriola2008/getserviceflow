# 00 — PRODUCT VISION & MARKET VALIDATION

> **Portée :** Document fondateur, non normatif sur le plan technique. Fait foi pour la vision produit et la méthode de validation ; les décisions techniques définitives sont dans `02_TECHNICAL_ARCHITECTURE.md` et `03_DATABASE_SCHEMA.md`.
>
> **Origine :** Réécriture nettoyée de `archive/00_idee_saas_ORIGINAL_BACKUP.md` (document de brainstorming original, conservé intégralement en archive). Les sections techniques « 07 » et « 08 » qui étaient embarquées dans ce document original ont été retirées d'ici : elles ont été remplacées par les versions arbitrées `02_TECHNICAL_ARCHITECTURE.md` et `03_DATABASE_SCHEMA.md`.

---

## 1. Contexte et méthode

ServiceFlow est né d'une démarche volontaire de validation de marché plutôt que d'une idée développée à l'aveugle. Trois candidats ont été comparés avant de choisir un projet :

| Candidat        | Positionnement                                                 |
| --------------- | -------------------------------------------------------------- |
| **ServiceFlow** | Gestion des entreprises de services (Field Service Management) |
| InvoiceFlow     | Suivi des factures, impayés et relances                        |
| DocumentFlow AI | Automatisation du traitement des documents professionnels      |

La contrainte de départ : démarrer avec un budget quasi nul, sans dépendre d'une intégration de paiement, en construisant progressivement un produit à vocation internationale.

## 2. Pourquoi ServiceFlow a été choisi

Le marché du _Field Service Management_ est déjà validé commercialement (Jobber, Housecall Pro, Zoho FSM, FieldPulse), avec des utilisateurs payants réels et des insatisfactions documentées :

- Prix qui augmente fortement avec le nombre d'utilisateurs.
- Fonctionnalités supplémentaires payantes rendant le budget imprévisible.
- Application mobile parfois limitée sur le terrain.
- Personnalisation insuffisante pour des métiers spécifiques.
- Planification parfois compliquée à utiliser.

Plutôt que de concurrencer frontalement ces acteurs généralistes, le choix stratégique a été de **se spécialiser sur un métier précis** : les petites entreprises de nettoyage professionnel, avec les problèmes concrets suivants comme cible :

- Oublis de planification de prestations récurrentes.
- Employés ne sachant pas toujours quelle tâche effectuer.
- Absence de preuve de réalisation d'une intervention.
- Informations dispersées entre WhatsApp, Excel et cahiers papier.
- Temps perdu à préparer manuellement les factures.

**Avantage recherché :** un logiciel simple, abordable et réellement pensé pour le fonctionnement d'une petite entreprise de nettoyage — pas un ERP généraliste.

## 3. Ce que ServiceFlow n'essaie pas d'être

Une limite de cette étude doit être rappelée explicitement : les données de marché exploitées sont majoritairement nord-américaines. Elles ne prouvent pas qu'une petite entreprise de nettoyage locale achètera le produit. La validation réelle (Phase 0 du plan de développement, voir `01_MVP_SPECIFICATIONS.md`) reste nécessaire avant tout engagement commercial.

ServiceFlow **n'est pas** :

- Un ERP généraliste (pas de gestion de stock, fournisseurs, achats, RH ou projets — une dérive de périmètre dans ce sens a été identifiée et explicitement rejetée lors de l'arbitrage architectural, voir `archive/08_DATABASE_SCHEMA_erp_scope_rejected.md`).
- Un outil de comptabilité complète.
- Une solution de paiement en ligne dès sa première version.
- Un produit généraliste multi-secteurs dès le départ (l'expansion sectorielle est une évolution envisageable, pas un objectif de la V1).

## 4. Trajectoire d'évolution envisagée (vision long terme, non engagée)

1. **V1 — MVP** : clients, employés, planning, interventions, rapports, factures suivies manuellement.
2. **V2** : devis, automatisation des rappels, notifications email, exports.
3. **V3** : paiements en ligne, abonnements SaaS (monétisation de la plateforme elle-même), portail client.
4. **V4+** : super-administration de plateforme, intégrations externes (WhatsApp, calendrier), recherche avancée, automatisation.
5. **Hors-scope sauf pivot stratégique explicitement validé** : extension vers un périmètre ERP (stock, achats, RH, projets), moteur de workflow no-code.

Cette trajectoire est une intention, pas un engagement contractuel : chaque palier ne sera construit qu'après validation du palier précédent auprès de vraies entreprises utilisatrices, conformément au principe « pas de code inutile » du projet.

## 5. Décision stratégique retenue

**ServiceFlow — Field Operations Management**, démarrant par une spécialisation unique : les entreprises de nettoyage professionnel, livré comme PWA (Progressive Web App) construite sur Laravel.

Le détail du périmètre fonctionnel de la V1 est spécifié dans `01_MVP_SPECIFICATIONS.md`.
