# 01 — MVP SPECIFICATIONS

> **Portée :** MVP V1 — ce document définit le périmètre exact et définitif de la première version commercialisable. Toute fonctionnalité absente de ce document est, par défaut, hors-périmètre V1 jusqu'à nouvel arbitrage.
>
> **Origine :** Réécriture structurée de la spécification MVP et de la méthode de validation présentes dans `archive/00_idee_saas_ORIGINAL_BACKUP.md`.

---

## 1. Objectif du MVP

Permettre à une entreprise pilote de gérer un cycle de travail complet, de bout en bout, sans dépendre de tableaux Excel, de WhatsApp ou de cahiers papier :

1. Créer son espace (organisation).
2. Ajouter ses collaborateurs.
3. Enregistrer ses clients (customers).
4. Créer un contrat ou une prestation.
5. Programmer une intervention.
6. Affecter un ou plusieurs employés.
7. Réaliser l'intervention.
8. Remplir une checklist.
9. Envoyer un rapport avec photos.
10. Enregistrer une facture et son statut de paiement (suivi manuel).

## 2. Modules inclus dans le MVP V1

| #   | Module                   | Fonctionnalités                                                                                    |
| --- | ------------------------ | -------------------------------------------------------------------------------------------------- |
| 1   | Dashboard                | Interventions à venir / terminées / en retard, clients actifs, factures en retard                  |
| 2   | Customers                | Créer, consulter, modifier, archiver, rechercher un client                                         |
| 3   | Contrats / Services      | Catalogue de prestations, contrats avec récurrence (une fois / quotidien / hebdomadaire / mensuel) |
| 4   | Planning / Interventions | Création, affectation d'employés, statuts, vue jour/semaine, filtres                               |
| 5   | Employés                 | Membres de l'organisation, rôle, missions assignées                                                |
| 6   | Checklists & Rapports    | Checklist de contrôle, notes, photos, soumission de rapport                                        |
| 7   | Factures                 | Création, statut, suivi manuel du paiement (aucun encaissement en ligne)                           |
| 8   | Notifications            | Canal interne uniquement (en base, affiché dans l'app)                                             |
| 9   | PWA                      | Installable, page hors-ligne, ressources statiques en cache                                        |

## 3. Explicitement exclu du MVP V1

- Encaissement / paiement en ligne (y compris Mobile Money).
- Comptabilité complète.
- Gestion de la paie.
- Application mobile native (la PWA couvre ce besoin pour la V1).
- Intelligence artificielle.
- Géolocalisation en temps réel.
- Gestion de stock, fournisseurs, achats, RH, projets (périmètre ERP rejeté — voir `00_PRODUCT_VISION.md` section 3).
- Automatisations complexes (workflow engine no-code).
- API publique.
- Système de franchise ou de filiales / multi-établissements.
- Intégrations bancaires ou calendaires externes.
- Devis (Quotes) comme étape séparée — différé en V2 ; en V1, une intervention peut être facturée directement.
- Portail client (rôle « Customer » avec connexion dédiée) — différé en V3.

Ces exclusions protègent le budget et la vitesse de validation. Elles seront révisées uniquement sur la base de retours concrets d'entreprises pilotes, pas par anticipation.

## 4. Règles métier du MVP

- Un client (customer) appartient à une seule organisation ; jamais visible d'une autre organisation.
- Une organisation doit toujours avoir un `owner` actif.
- Un `employee` ne peut pas s'auto-attribuer le rôle `owner` ou `manager`.
- Les règles de récurrence d'un contrat sont stockées séparément des interventions déjà générées : modifier le planning futur ne réécrit jamais l'historique des interventions passées.
- Une intervention terminée ne doit pas être modifiable silencieusement.
- Un rapport soumis devient un élément d'historique ; toute correction ultérieure doit être tracée.
- Une facture payée ne doit jamais être affichée comme impayée ; le statut `overdue` est calculé à partir de la date d'échéance.
- Les dates sont stockées en UTC, affichées selon le fuseau horaire de l'organisation.
- Les montants sont stockés avec une devise explicite.

## 5. Méthode de validation (Phase 0, préalable à tout développement significatif)

Avant d'investir dans le développement complet, le besoin doit être confirmé auprès d'entreprises réelles :

**Questions à poser :**

1. Comment organisez-vous actuellement vos interventions ?
2. Comment attribuez-vous les missions aux employés ?
3. Comment savez-vous qu'une mission est terminée ?
4. Comment gérez-vous les interventions récurrentes ?
5. Comment informez-vous vos clients de la réalisation du travail ?
6. Comment gérez-vous les factures impayées ?
7. Quelle tâche vous fait perdre le plus de temps ?
8. Qu'aimeriez-vous améliorer dans votre organisation ?

**Critères de validation :**

- Au moins 8 entretiens avec des entreprises pertinentes.
- Identification d'au moins 3 problèmes récurrents confirmés.
- Au moins 2 entreprises intéressées par un essai pilote.

## 6. Définition de « terminé » (Definition of Done)

Une fonctionnalité n'est considérée comme terminée que si :

- Le code est écrit, testé (Pest), et fonctionne en conditions réelles (pas seulement dans le navigateur du développeur).
- Les validations et autorisations sont vérifiées côté serveur.
- Les tests d'isolation multi-tenant passent si la fonctionnalité touche à des données d'organisation.
- Le code est versionné dans Git.

## 7. Critères de succès du pilote

- 2 à 3 entreprises pilotes actives.
- Au moins 10 interventions enregistrées.
- Au moins 5 rapports soumis.
- Aucun problème critique de sécurité (notamment isolation multi-tenant).
- Au moins une entreprise prête à discuter d'une offre payante.

Seule cette validation déclenche le passage aux fonctionnalités V2/V3 décrites dans `00_PRODUCT_VISION.md`.
