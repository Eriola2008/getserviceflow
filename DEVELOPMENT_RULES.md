# DEVELOPMENT RULES — ServiceFlow

> Règles obligatoires pour tout agent IA (Claude Code, Copilot, etc.) ou développeur intervenant sur ce dépôt. Lire `PROJECT_MASTER_CONTEXT.md` avant toute intervention.

## 1. Avant de développer quoi que ce soit

1. Consulter la spécification correspondante dans `documentation/` avant d'écrire du code — jamais improviser une règle métier ou une structure de données.
2. Vérifier que la fonctionnalité demandée est dans le périmètre MVP V1 (`documentation/01_MVP_SPECIFICATIONS.md`). Si elle est marquée V2/V3+/hors-scope, **s'arrêter et demander confirmation explicite** avant de continuer.
3. Si une fonctionnalité touche plusieurs modules, identifier leurs dépendances avant de commencer (voir `IMPLEMENTATION_ROADMAP.md`).
4. Ne jamais lire les fichiers d'`archive/` comme source de vérité — ils sont conservés uniquement pour traçabilité historique et contiennent des décisions rejetées (Vue.js, MySQL, `tenant_id`/`company_id`, RBAC à 7+ rôles, périmètre ERP, etc.).

## 2. Base de données

5. `documentation/03_DATABASE_SCHEMA.md` est le schéma de référence unique. Ne jamais créer de table ou de colonne sans l'y avoir vérifié ou sans l'y avoir ajoutée au préalable (avec approbation).
6. Toute nouvelle table à portée d'organisation doit inclure la colonne `organization_id` dès sa création.
7. Toute migration doit être relue avant exécution. Aucune migration destructive (`dropColumn`, `dropTable` sur une table contenant déjà des données) sans confirmation explicite.
8. Respecter les conventions : `BIGINT` par défaut, `NUMERIC(12,2)` + `currency` pour les montants, `TIMESTAMPTZ` en UTC, soft delete sur les tables à historique métier/financier.

## 3. Sécurité et multi-tenant

9. Toute requête sur une table tenant-scoped doit être filtrée par l'organisation active de l'utilisateur authentifié — jamais par un `organization_id` transmis depuis le frontend.
10. Toute nouvelle fonctionnalité touchant des données d'organisation doit être accompagnée d'un test d'isolation (un utilisateur de l'organisation A ne peut jamais accéder aux données de l'organisation B).
11. Les autorisations (`owner`/`manager`/`employee`) sont vérifiées via des Policies Laravel, jamais uniquement côté frontend React.
12. Ne jamais exposer de fichier (photo de rapport, document, facture) via une URL publique permanente.

## 4. Développement

13. Construire par fonctionnalité complète : une fonctionnalité n'est livrée que si son backend, son frontend, ses autorisations et ses tests sont tous opérationnels (voir Definition of Done, `documentation/01_MVP_SPECIFICATIONS.md` §6).
14. Pas de code ni d'abstraction anticipant un besoin non confirmé. Ne pas développer un module V2/V3+ « parce qu'il est documenté » — seulement quand son palier est explicitement validé.
15. Ne jamais dupliquer une fonctionnalité déjà développée ; vérifier l'existant avant d'ajouter.
16. Ne pas modifier une règle métier définie dans `documentation/06_BUSINESS_LOGIC.md` ou `03_DATABASE_SCHEMA.md` sans validation explicite du porteur du projet.
17. Toute demande de développement à un agent IA doit préciser : le contexte, l'objectif, les fichiers concernés, les règles métier applicables, les autorisations attendues, les critères d'acceptation, les tests attendus, et ce qui ne doit pas être modifié.

## 5. Tests et qualité

18. Tests Pest obligatoires pour toute règle métier non trivangle (calculs de montants, transitions de statut, permissions).
19. Aucune fonctionnalité n'est « terminée » si elle ne fonctionne que dans le navigateur du développeur (pas de tests, pas de vérification serveur).

## 6. Git et traçabilité

20. Chaque étape significative doit être enregistrée dans Git avec un message de commit clair — **note : ce dépôt n'a pas encore de `.git` initialisé ; cela doit être fait dès le début de la Phase 1 du développement (voir `IMPLEMENTATION_ROADMAP.md`).**
21. Ne jamais utiliser de commandes destructives (`git reset --hard`, force-push, suppression de branche) sans autorisation explicite.

## 7. Signalement

22. Signaler immédiatement toute contradiction détectée entre une spécification et le code existant, toute information manquante, ou toute difficulté technique d'implémentation — avant de prendre une décision de contournement.
23. Ne jamais faire silencieusement un choix architectural différent de celui écrit dans `02_TECHNICAL_ARCHITECTURE.md` ou `03_DATABASE_SCHEMA.md` : signaler le conflit et demander arbitrage.
