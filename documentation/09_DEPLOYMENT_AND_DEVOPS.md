# 09 — DEPLOYMENT AND DEVOPS

> **Portée :** MVP V1 (cœur), CI/CD avancé différé
>
> **Note d'harmonisation (Phase 2 — arbitrage documentaire) :** SGBD unifié en PostgreSQL 16+ (remplace les mentions PostgreSQL/MySQL concurrentes). Le mode multi-tenant par sous-domaine mentionné dans ce document n'est PAS retenu pour le MVP (isolation uniquement par `organization_id`, pas de sous-domaine par organisation). Objectifs RPO/RTO harmonisés avec 02_TECHNICAL_ARCHITECTURE.md (24h/8h pour le MVP, à revoir en V3 selon fournisseur). Toute mention résiduelle d'un ancien rôle (SUPER_ADMIN/ADMIN/AGENT/TECHNICIAN/CUSTOMER/Supervisor/etc.) doit être relue comme correspondant au RBAC unifié défini dans `04_SECURITY_AND_PERMISSIONS.md` (Owner / Manager / Employee au niveau organisation, Super Admin séparé au niveau plateforme). Ce document a été extrait et corrigé automatiquement depuis le fichier source original concaténé (sauvegarde intégrale : `archive/08_DATABASE_SCHEMA_FULL_CONCATENATED_ORIGINAL_BACKUP.md`). Le terme « clients »/« clientèle » éventuellement employé dans ce document pour désigner les clients finaux d'une organisation (ressources, routes, policies) correspond à l'entité unifiée `customers` du schéma de référence (03_DATABASE_SCHEMA.md) ; à renommer en conséquence au moment de l'implémentation.

---

_(Contenu source — ancien identifiant de document : 14 — DEPLOYMENT_AND_DEVOPS_SPECIFICATIONS)_

**Projet :** ServiceFlow  
**Catégorie :** Infrastructure, Hébergement, Déploiement et DevOps  
**Version :** 1.0  
**Statut :** Spécification technique de référence  
**Architecture :** Laravel API + Progressive Web App (PWA)  
**Base de données :** PostgreSQL  
**Serveur web :** Nginx  
**Environnement d'exécution :** Linux + PHP  
**Architecture applicative :** SaaS multi-tenant

---

# 1. OBJECTIF DU DOCUMENT

Ce document définit l'ensemble des règles techniques nécessaires pour héberger, déployer, surveiller, maintenir et faire évoluer ServiceFlow.

Il constitue la référence officielle pour :

- La configuration des serveurs.
- L'infrastructure d'hébergement.
- Le déploiement de Laravel.
- L'hébergement de la PWA.
- La configuration de PostgreSQL.
- La sécurisation des communications.
- La gestion des fichiers.
- Les sauvegardes.
- Les processus automatisés.
- Les pipelines CI/CD.
- La surveillance des performances.
- La gestion des incidents.
- La montée en charge.
- La continuité de service.

L'objectif est de disposer d'une infrastructure :

1. Sécurisée.
2. Stable.
3. Évolutive.
4. Facile à maintenir.
5. Économiquement raisonnable.
6. Adaptée à une application SaaS multi-tenant.
7. Capable d'accueillir progressivement plusieurs milliers d'entreprises clientes.

---

# 2. ARCHITECTURE GLOBALE DE L'INFRASTRUCTURE

## 2.1 Architecture générale

ServiceFlow adoptera une architecture composée de plusieurs services indépendants.

Architecture logique :

```text
                    UTILISATEURS
                         |
                         |
                  INTERNET / HTTPS
                         |
                         |
                    DNS PROVIDER
                         |
                         |
                  CDN / PROTECTION
                         |
                         |
                     NGINX
                         |
              +----------+----------+
              |                     |
              |                     |
          FRONTEND               BACKEND
             PWA                 LARAVEL API
              |                     |
              |                     |
         Static Files           PHP-FPM
                                    |
                    +---------------+---------------+
                    |               |               |
                    |               |               |
                PostgreSQL        Redis         Storage
                    |               |               |
                    |               |               |
                 Database        Cache          Documents
                                    |
                           +--------+--------+
                           |                 |
                           |                 |
                      Queue Workers      Scheduler
                           |
                           |
                     Background Jobs
```

## 2.2 Composants principaux

| Composant       | Technologie                 | Fonction                            |
| --------------- | --------------------------- | ----------------------------------- |
| Frontend        | PWA                         | Interface utilisateur               |
| Backend         | Laravel                     | Logique métier et API               |
| Runtime         | PHP-FPM                     | Exécution PHP                       |
| Serveur web     | Nginx                       | Reverse proxy et fichiers statiques |
| Base de données | PostgreSQL                  | Stockage des données                |
| Cache           | Redis                       | Cache applicatif                    |
| Queues          | Laravel Queue + Redis       | Traitements asynchrones             |
| Scheduler       | Laravel Scheduler           | Tâches programmées                  |
| Stockage        | S3 compatible               | Fichiers et documents               |
| CDN             | CDN compatible              | Distribution des ressources         |
| SSL             | Let's Encrypt               | Certificats HTTPS                   |
| CI/CD           | GitHub Actions              | Automatisation des déploiements     |
| Monitoring      | Sentry + Prometheus/Grafana | Surveillance                        |

Les composants pourront être répartis sur plusieurs serveurs à mesure que ServiceFlow grandira.

---

# 3. ARCHITECTURE DES SERVEURS

## 3.1 Environnement initial

Pour la première version commerciale, ServiceFlow utilisera une architecture modulaire avec des services séparables.

Configuration recommandée :

| Serveur         | Configuration initiale | Fonction                |
| --------------- | ---------------------- | ----------------------- |
| Application     | 4 vCPU / 8 Go RAM      | Laravel, PHP-FPM, Nginx |
| Base de données | 2 à 4 vCPU / 8 Go RAM  | PostgreSQL              |
| Redis           | 1 à 2 vCPU / 2 Go RAM  | Cache et queues         |
| Stockage        | S3 compatible          | Documents et fichiers   |
| CDN             | Service externe        | Distribution PWA        |

Cette architecture est une cible de départ et non une obligation de dimensionnement définitive. Les ressources devront être ajustées selon les tests de charge.

## 3.2 Séparation des services

Les services critiques devront pouvoir fonctionner indépendamment.

Il faudra notamment pouvoir :

- Redémarrer Laravel sans redémarrer PostgreSQL.
- Redémarrer Redis sans interrompre les autres services.
- Augmenter les ressources du serveur applicatif.
- Déplacer PostgreSQL vers un serveur dédié.
- Ajouter des workers supplémentaires.
- Ajouter des instances Laravel.

## 3.3 Architecture future

Lorsque le trafic augmentera :

```text
                    INTERNET
                       |
                       |
                 CDN / WAF
                       |
                       |
                 LOAD BALANCER
                       |
          +------------+------------+
          |            |            |
          |            |            |
       APP 01       APP 02       APP 03
          |            |            |
          +------------+------------+
                       |
              +--------+--------+
              |        |        |
              |        |        |
          POSTGRES   REDIS    STORAGE
              |
          REPLICAS
```

Les serveurs applicatifs devront être conçus pour être aussi stateless que possible.

Les sessions, caches, fichiers et tâches devront être externalisés lorsque plusieurs instances sont utilisées.

---

# 4. HÉBERGEMENT DE SERVICEFLOW

## 4.1 Critères de sélection

L'hébergeur devra proposer :

- Des serveurs Linux.
- Une disponibilité élevée.
- Des sauvegardes automatisables.
- Des volumes SSD ou NVMe.
- Une connectivité réseau fiable.
- Une possibilité de montée en puissance.
- Des règles de firewall.
- Des snapshots.
- Une gestion des accès SSH.
- Une surveillance de l'infrastructure.
- Une documentation technique.

## 4.2 Hébergeurs envisageables

Les solutions suivantes pourront être étudiées :

- Hetzner
- DigitalOcean
- AWS
- OVHcloud

Aucun hébergeur n'est définitivement imposé.

Le choix final devra tenir compte du coût, de la disponibilité régionale, des sauvegardes, de la sécurité et des possibilités d'évolution.

## 4.3 Région d'hébergement

La région devra être choisie en fonction :

- De la localisation des premiers clients.
- De la latence réseau.
- Des exigences légales relatives aux données.
- Des possibilités de sauvegarde géographique.
- Des coûts d'exploitation.

---

# 5. CONFIGURATION DU SERVEUR LARAVEL

## 5.1 Système d'exploitation

Système recommandé :

**Ubuntu Server LTS.**

Le serveur devra être régulièrement mis à jour.

Les versions LTS devront être privilégiées pour garantir une maintenance à long terme.

## 5.2 Dépendances techniques

Le serveur Laravel devra disposer de :

- PHP dans une version officiellement supportée par la version Laravel retenue.
- Composer.
- PHP-FPM.
- Nginx.
- PostgreSQL.
- Redis.
- Git.
- Supervisor ou systemd.
- Certbot si Let's Encrypt est utilisé.

Extensions PHP nécessaires à vérifier :

```text
bcmath
ctype
curl
dom
fileinfo
gd
intl
mbstring
openssl
pdo
pdo_pgsql
redis
tokenizer
xml
zip
```

Les extensions exactes devront être validées selon les dépendances du projet.

## 5.3 Structure du projet sur le serveur

```text
/var/www/serviceflow/

    current/
        app/
        bootstrap/
        config/
        database/
        public/
        resources/
        routes/
        storage/
        vendor/

    releases/
        release_001/
        release_002/
        release_003/

    shared/
        .env
        storage/
        logs/
```

Le dossier `current` pointera vers la version actuellement active.

Chaque déploiement créera une nouvelle release.

Cette organisation permettra de revenir rapidement à une version précédente.

## 5.4 Configuration Laravel en production

Paramètres obligatoires :

```env
APP_ENV=production
APP_DEBUG=false
APP_TIMEZONE=UTC

LOG_CHANNEL=stack
LOG_LEVEL=warning

CACHE_STORE=redis
QUEUE_CONNECTION=redis
SESSION_DRIVER=redis

FILESYSTEM_DISK=s3

DB_CONNECTION=pgsql
```

Les paramètres sensibles seront stockés dans un gestionnaire de secrets ou dans des variables d'environnement protégées.

Ils ne devront jamais être intégrés au dépôt Git.

## 5.5 Optimisation Laravel

En production, le déploiement devra inclure :

```bash
php artisan optimize
```

Les commandes complémentaires seront exécutées selon la version Laravel utilisée et les besoins du projet.

Objectifs :

- Optimisation de la configuration.
- Optimisation des routes.
- Optimisation des vues.
- Réduction des opérations répétitives.
- Amélioration des temps de réponse.

---

# 6. CONFIGURATION DE POSTGRESQL

## 6.1 Base de données

PostgreSQL sera utilisé comme système principal de gestion des données.

Il devra assurer :

- La persistance des données.
- Les transactions.
- Les contraintes relationnelles.
- Les index.
- Les sauvegardes.
- La restauration.
- La cohérence des données multi-tenant.

## 6.2 Configuration de sécurité

Règles obligatoires :

1. PostgreSQL ne devra pas être accessible publiquement.
2. Les connexions seront autorisées uniquement depuis les serveurs applicatifs et les services autorisés.
3. Les connexions sensibles utiliseront TLS.
4. Les mots de passe devront être robustes.
5. Les comptes applicatifs auront uniquement les permissions nécessaires.
6. Les connexions administratives seront limitées.
7. Les journaux de connexion seront conservés selon une politique définie.

## 6.3 Gestion des connexions

Laravel utilisera un pool de connexions adapté aux capacités du serveur.

Le nombre maximal de connexions devra être dimensionné en fonction :

- Du nombre d'instances Laravel.
- Du nombre de workers.
- Des connexions administratives.
- Des ressources disponibles.

Un pooler comme PgBouncer pourra être ajouté lorsque cela deviendra nécessaire.

## 6.4 Index et performances

Les index devront être créés conformément au document `08_DATABASE_SCHEMA`.

Une attention particulière devra être portée aux colonnes :

- `organization_id`
- `created_at`
- `updated_at`
- `status`
- `user_id`
- `customer_id`
- `appointment_id`

Les index composites devront être définis à partir des requêtes réellement exécutées.

---

# 7. CONFIGURATION DU FRONTEND PWA

## 7.1 Architecture

La PWA sera construite séparément du backend Laravel.

Elle sera distribuée sous forme de fichiers statiques.

Technologies frontend définitives à préciser dans les spécifications techniques du frontend.

## 7.2 Déploiement

Le processus devra être le suivant :

```text
SOURCE CODE
    |
    |
BUILD PROCESS
    |
    |
OPTIMIZATION
    |
    |
STATIC FILES
    |
    |
CDN / STORAGE
    |
    |
USERS
```

## 7.3 Fichiers obligatoires

La PWA devra contenir :

```text
dist/

    index.html

    assets/

    manifest.webmanifest

    service-worker.js

    icons/

    favicon.ico
```

## 7.4 Service Worker

Le Service Worker devra gérer :

- La mise en cache des ressources statiques.
- Le chargement de l'interface.
- Les mises à jour de l'application.
- La gestion des ressources hors ligne.
- Les stratégies de cache.

Attention : les données privées des clients ne devront jamais être mises en cache de manière à permettre leur consultation après une déconnexion ou un changement de compte.

Les requêtes API sensibles devront être exclues du cache public.

## 7.5 Versionnement

Chaque build devra disposer d'un identifiant de version.

Exemple :

```text
serviceflow-pwa-1.0.0
serviceflow-pwa-1.0.1
serviceflow-pwa-1.1.0
```

Les nouvelles versions devront être déployées sans interrompre inutilement les utilisateurs.

---

# 8. CONFIGURATION NGINX

## 8.1 Rôle

Nginx assurera :

- La réception des requêtes HTTP/HTTPS.
- Le routage vers Laravel.
- Le traitement des fichiers statiques.
- La transmission à PHP-FPM.
- La limitation de certaines requêtes.
- La gestion des en-têtes HTTP.
- La compression.
- La protection de certaines ressources.

## 8.2 Configuration générale

Exemple de configuration :

```nginx
server {
    listen 80;
    server_name app.serviceflow.com;

    return 301 https://$host$request_uri;
}

server {
    listen 443 ssl http2;

    server_name app.serviceflow.com;

    root /var/www/serviceflow/current/public;

    index index.php;

    client_max_body_size 20M;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        include fastcgi_params;

        fastcgi_pass unix:/run/php/php-fpm.sock;

        fastcgi_param SCRIPT_FILENAME
            $document_root$fastcgi_script_name;
    }

    location ~ /\. {
        deny all;
    }
}
```

Cette configuration est indicative.

Le chemin PHP-FPM, les paramètres TLS, les en-têtes de sécurité et les règles d'accès devront être adaptés à l'environnement réel.

## 8.3 Protection

Nginx devra notamment :

- Bloquer l'accès aux fichiers `.env`.
- Bloquer l'accès aux fichiers internes.
- Empêcher l'exécution de PHP dans les dossiers publics de stockage.
- Limiter les tailles de requêtes.
- Configurer les timeouts.
- Appliquer les règles de sécurité HTTP.

---

# 9. GESTION DES DOMAINES ET SOUS-DOMAINES

## 9.1 Structure recommandée

Domaine principal :

```text
serviceflow.com
```

Sous-domaines :

| Domaine                | Fonction            |
| ---------------------- | ------------------- |
| serviceflow.com        | Site vitrine        |
| app.serviceflow.com    | Application PWA     |
| api.serviceflow.com    | API Laravel         |
| docs.serviceflow.com   | Documentation       |
| status.serviceflow.com | Statut des services |

## 9.2 Multi-tenant

ServiceFlow devra prendre en charge deux modes d'accès.

**Mode 1 : Sous-domaine partagé**

```text
entreprise1.serviceflow.com
entreprise2.serviceflow.com
entreprise3.serviceflow.com
```

**Mode 2 : Domaine personnalisé**

```text
app.entreprise.com
gestion.entreprise.fr
```

Chaque domaine devra être associé à un tenant vérifié.

Les règles de résolution du tenant seront définies dans le document `04_SECURITY_AND_PERMISSIONS`.

## 9.3 Validation des domaines

Lorsqu'une entreprise ajoute un domaine personnalisé :

1. Le domaine est enregistré.
2. Une procédure de vérification est déclenchée.
3. La configuration DNS est contrôlée.
4. Le domaine est associé au tenant.
5. Le certificat SSL est provisionné.
6. Le domaine est activé après validation.

Un domaine non vérifié ne devra jamais permettre d'accéder aux données d'un tenant.

---

# 10. CERTIFICATS SSL ET HTTPS

## 10.1 HTTPS obligatoire

Toutes les communications publiques devront utiliser HTTPS.

Les connexions HTTP devront être redirigées vers HTTPS.

## 10.2 Certificats

Solution initiale :

**Let's Encrypt.**

Les certificats devront être renouvelés automatiquement.

## 10.3 Sécurité TLS

Configuration recommandée :

- TLS 1.2 minimum.
- TLS 1.3 lorsque disponible.
- Désactivation des protocoles obsolètes.
- Certificats valides.
- Renouvellement automatique.
- Surveillance des expirations.

## 10.4 HSTS

HSTS pourra être activé après validation complète de la configuration HTTPS.

L'option `includeSubDomains` ne devra être utilisée que lorsque tous les sous-domaines concernés disposent d'une configuration HTTPS fonctionnelle.

---

# 11. STOCKAGE DES FICHIERS

## 11.1 Architecture

ServiceFlow utilisera un stockage objet compatible S3.

Les fichiers ne devront pas dépendre exclusivement du disque local des serveurs Laravel.

## 11.2 Catégories de fichiers

Le stockage devra prendre en charge :

- Logos des entreprises.
- Photos de profil.
- Documents clients.
- Devis PDF.
- Factures PDF.
- Documents administratifs.
- Pièces jointes.
- Images.

## 11.3 Organisation des fichiers

Exemple :

```text
serviceflow/

    tenants/

        tenant_001/

            logos/

            customers/

            invoices/

            quotations/

            documents/

        tenant_002/

            logos/

            customers/

            invoices/

            quotations/

            documents/
```

## 11.4 Isolation multi-tenant

Chaque fichier devra être associé à un tenant.

Les règles suivantes sont obligatoires :

- Vérification du tenant avant téléchargement.
- Vérification des permissions.
- Interdiction d'accès direct non autorisé.
- URLs temporaires pour les fichiers privés.
- Contrôle des types MIME.
- Contrôle des extensions.
- Limitation des tailles.
- Analyse antivirus lorsque cela est pertinent.

Le nom du dossier ne constitue pas une protection suffisante.

L'autorisation devra toujours être vérifiée côté backend.

## 11.5 Politique de conservation

Les documents devront être conservés conformément aux règles métier et aux obligations légales applicables.

Les fichiers supprimés devront suivre une politique de rétention définie.

---

# 12. SAUVEGARDES AUTOMATIQUES

## 12.1 Objectif

Mettre en place un système permettant de restaurer ServiceFlow après :

- Une panne serveur.
- Une erreur humaine.
- Une corruption de données.
- Une mauvaise migration.
- Une suppression accidentelle.
- Un incident de sécurité.

## 12.2 Éléments à sauvegarder

| Élément                          | Sauvegarde           |
| -------------------------------- | -------------------- |
| PostgreSQL                       | Obligatoire          |
| Fichiers S3                      | Obligatoire          |
| Configuration                    | Obligatoire          |
| Variables sensibles              | Sauvegarde sécurisée |
| Scripts de déploiement           | Git                  |
| Logs importants                  | Selon politique      |
| Certificats et configuration TLS | Selon politique      |

## 12.3 Fréquence recommandée

| Élément               | Fréquence                        |
| --------------------- | -------------------------------- |
| Sauvegarde PostgreSQL | Quotidienne                      |
| Journaux WAL          | Continu ou fréquent              |
| Sauvegarde fichiers   | Quotidienne ou selon changements |
| Configuration         | À chaque modification            |
| Snapshot serveur      | Hebdomadaire                     |

La sauvegarde PostgreSQL devra permettre une restauration à un instant donné (PITR).

## 12.4 Conservation

Politique initiale proposée :

- Sauvegardes quotidiennes : 14 jours.
- Sauvegardes hebdomadaires : 8 semaines.
- Sauvegardes mensuelles : 12 mois.

Les durées définitives devront être adaptées aux exigences légales, aux coûts et aux engagements contractuels.

## 12.5 Sécurité

Les sauvegardes devront :

- Être chiffrées.
- Être stockées séparément de la production.
- Disposer d'un contrôle d'accès indépendant.
- Être protégées contre les suppressions accidentelles.
- Être surveillées.
- Être régulièrement testées.

## 12.6 Tests de restauration

Une restauration devra être testée régulièrement dans un environnement isolé.

Une sauvegarde non testée ne devra pas être considérée comme une garantie de récupération.

## 12.7 Objectifs de récupération

Objectifs initiaux proposés :

| Indicateur | Objectif   |
| ---------- | ---------- |
| RPO        | 15 minutes |
| RTO        | 4 heures   |

**RPO :** quantité maximale de données que l'on accepte de perdre.

**RTO :** durée maximale visée pour rétablir le service.

Ces objectifs nécessitent une infrastructure et des procédures adaptées. Ils devront être validés par des tests réels.

---

# 13. GESTION DES FILES D'ATTENTE LARAVEL

## 13.1 Technologie

Laravel Queue utilisera Redis.

Les traitements lourds seront exécutés en arrière-plan.

## 13.2 Types de jobs

Exemples :

```text
SendEmailJob
GenerateInvoicePdfJob
GenerateQuotationPdfJob
ProcessPaymentJob
SendNotificationJob
ProcessUploadedFileJob
GenerateReportJob
```

## 13.3 Organisation des queues

| Queue         | Priorité   | Fonction                |
| ------------- | ---------- | ----------------------- |
| critical      | Très haute | Traitements critiques   |
| payments      | Très haute | Traitements de paiement |
| notifications | Haute      | Notifications           |
| emails        | Normale    | Emails                  |
| documents     | Normale    | Génération PDF          |
| reports       | Basse      | Rapports                |
| imports       | Basse      | Importations            |

Les priorités devront être adaptées aux besoins métier.

## 13.4 Workers

Les workers devront être gérés par Supervisor ou systemd.

Exigences :

- Redémarrage automatique.
- Surveillance du processus.
- Limitation de mémoire.
- Gestion des timeouts.
- Gestion des échecs.
- Journalisation.

## 13.5 Gestion des erreurs

Un job en échec devra :

1. Être enregistré.
2. Pouvoir être diagnostiqué.
3. Être retenté selon une politique contrôlée.
4. Être envoyé dans une file d'échecs après épuisement des tentatives.
5. Pouvoir être rejoué après correction.

Les traitements sensibles devront être idempotents pour éviter les doubles opérations.

---

# 14. TÂCHES PROGRAMMÉES — LARAVEL SCHEDULER

## 14.1 Configuration

Laravel Scheduler sera utilisé pour les tâches automatiques.

Une seule entrée cron sera nécessaire sur chaque environnement concerné :

```bash
* * * * * cd /var/www/serviceflow/current && php artisan schedule:run >> /dev/null 2>&1
```

## 14.2 Tâches prévues

| Tâche                              | Fréquence                     |
| ---------------------------------- | ----------------------------- |
| Vérification des rendez-vous       | Chaque minute ou selon besoin |
| Rappels de rendez-vous             | Toutes les minutes            |
| Vérification des factures échues   | Quotidienne                   |
| Notifications automatiques         | Selon événements              |
| Nettoyage des fichiers temporaires | Quotidienne                   |
| Nettoyage des sessions expirées    | Selon configuration           |
| Vérification des abonnements       | Quotidienne                   |
| Génération des rapports            | Selon programmation           |
| Nettoyage des anciens logs         | Selon politique               |
| Vérification des jobs échoués      | Régulière                     |

## 14.3 Protection contre les doublons

Les tâches sensibles devront utiliser :

- `withoutOverlapping()`
- `onOneServer()` lorsque nécessaire.
- Des verrous Redis.
- Des clés d'idempotence.

Une tâche programmée ne devra pas générer plusieurs fois le même traitement métier.

---

# 15. SYSTÈME CI/CD

## 15.1 Objectif

Automatiser les processus de :

- Vérification du code.
- Tests.
- Compilation.
- Validation.
- Déploiement.
- Contrôle après déploiement.

## 15.2 Technologie

Solution recommandée :

**GitHub Actions.**

Le code source sera hébergé dans un dépôt Git privé.

## 15.3 Branches

Organisation recommandée :

```text
main
develop
feature/*
bugfix/*
hotfix/*
release/*
```

Fonctionnement :

- `main` : production.
- `develop` : intégration.
- `feature/*` : nouvelles fonctionnalités.
- `bugfix/*` : corrections.
- `hotfix/*` : corrections urgentes.
- `release/*` : préparation des versions.

## 15.4 Pipeline CI

À chaque Pull Request :

```text
PULL REQUEST
     |
     |
CODE CHECK
     |
     |
STATIC ANALYSIS
     |
     |
UNIT TESTS
     |
     |
API TESTS
     |
     |
INTEGRATION TESTS
     |
     |
SECURITY CHECKS
     |
     |
BUILD VALIDATION
     |
     |
APPROVAL
```

## 15.5 Pipeline CD

Après validation :

```text
MERGE
  |
  |
BUILD
  |
  |
CREATE RELEASE
  |
  |
DEPLOY STAGING
  |
  |
SMOKE TESTS
  |
  |
PRODUCTION APPROVAL
  |
  |
DEPLOY PRODUCTION
  |
  |
HEALTH CHECKS
  |
  |
SUCCESS
```

## 15.6 Règles obligatoires

- Aucun déploiement automatique en production sans validation.
- Les tests obligatoires doivent réussir.
- Les secrets doivent être protégés.
- Les migrations doivent être contrôlées.
- Les releases doivent être identifiables.
- Les logs de déploiement doivent être conservés.
- Les déploiements doivent être reproductibles.

---

# 16. ENVIRONNEMENTS DE DÉVELOPPEMENT

ServiceFlow disposera de trois environnements principaux.

## 16.1 Development

Objectif :

Développement quotidien.

Caractéristiques :

- Données de test.
- Logs détaillés.
- Debug autorisé.
- Tests automatisés.
- Services locaux ou dédiés.

Domaine :

```text
dev.serviceflow.com
```

## 16.2 Staging

Objectif :

Reproduire le comportement de la production avant mise en ligne.

Caractéristiques :

- Configuration proche de la production.
- Données fictives ou anonymisées.
- Tests d'intégration.
- Tests de régression.
- Tests de déploiement.
- Validation métier.

Domaine :

```text
staging.serviceflow.com
```

## 16.3 Production

Objectif :

Environnement utilisé par les clients.

Caractéristiques :

- Debug désactivé.
- HTTPS obligatoire.
- Logs contrôlés.
- Sauvegardes actives.
- Monitoring actif.
- Accès administratifs restreints.
- Protection des données.

Domaine :

```text
app.serviceflow.com
```

## 16.4 Séparation

Les environnements devront disposer de :

- Bases de données séparées.
- Variables d'environnement séparées.
- Secrets distincts.
- Stockages séparés.
- Files d'attente séparées.
- Domaines distincts.

Les données réelles de production ne devront pas être copiées dans Development ou Staging sans procédure de protection et d'anonymisation appropriée.

---

# 17. SURVEILLANCE ET LOGS

## 17.1 Objectif

Détecter rapidement :

- Les erreurs applicatives.
- Les problèmes de performance.
- Les indisponibilités.
- Les erreurs de base de données.
- Les problèmes de stockage.
- Les jobs échoués.
- Les anomalies de sécurité.

## 17.2 Outils

Solutions recommandées :

| Outil        | Fonction                   |
| ------------ | -------------------------- |
| Sentry       | Erreurs applicatives       |
| Prometheus   | Collecte de métriques      |
| Grafana      | Visualisation              |
| Uptime Kuma  | Surveillance disponibilité |
| Loki         | Centralisation des logs    |
| Alertmanager | Gestion des alertes        |

## 17.3 Métriques à surveiller

### Serveurs

- CPU.
- RAM.
- Disque.
- Réseau.
- Charge système.

### Laravel

- Temps de réponse.
- Taux d'erreurs HTTP.
- Nombre de requêtes.
- Jobs en attente.
- Jobs échoués.
- Durée des traitements.

### PostgreSQL

- Connexions actives.
- Requêtes lentes.
- Taille de la base.
- Verrous.
- Utilisation des index.
- Retard des réplications.

### Redis

- Mémoire.
- Connexions.
- Commandes.
- Longueur des queues.

### PWA

- Temps de chargement.
- Erreurs JavaScript.
- Échecs API.
- Disponibilité.

## 17.4 Alertes

Des alertes devront être configurées pour :

- Serveur indisponible.
- Base de données inaccessible.
- CPU anormalement élevé.
- Mémoire insuffisante.
- Disque presque plein.
- Augmentation importante des erreurs.
- Échecs répétés des jobs.
- Sauvegarde échouée.
- Certificat proche de l'expiration.

Les alertes critiques devront être envoyées aux personnes responsables de l'exploitation.

---

# 18. GESTION DES INCIDENTS

## 18.1 Classification

| Niveau | Gravité  | Exemple                                  |
| ------ | -------- | ---------------------------------------- |
| P1     | Critique | Application totalement indisponible      |
| P2     | Élevée   | Fonction métier essentielle indisponible |
| P3     | Moyenne  | Fonction secondaire dégradée             |
| P4     | Faible   | Problème visuel ou mineur                |

## 18.2 Procédure

En cas d'incident :

1. Détecter le problème.
2. Évaluer son impact.
3. Identifier les services concernés.
4. Prévenir les responsables.
5. Appliquer les mesures de limitation.
6. Corriger la cause.
7. Vérifier le retour à la normale.
8. Documenter l'incident.
9. Définir des actions préventives.

## 18.3 Communication

En cas d'incident majeur, une information devra être communiquée aux utilisateurs concernés.

Un espace de statut pourra être disponible :

```text
status.serviceflow.com
```

## 18.4 Analyse post-incident

Chaque incident P1 ou P2 devra donner lieu à une analyse.

Le rapport devra contenir :

- Description.
- Durée.
- Impact.
- Cause principale.
- Mesures correctives.
- Mesures préventives.

L'objectif est d'améliorer continuellement la fiabilité.

---

# 19. STRATÉGIES DE MISE À L'ÉCHELLE

## 19.1 Scaling vertical

Augmenter les ressources d'un serveur :

- CPU.
- RAM.
- Stockage.
- Bande passante.

Cette solution sera privilégiée au début lorsque les besoins restent modérés.

## 19.2 Scaling horizontal

Ajouter plusieurs instances applicatives.

```text
             LOAD BALANCER
                   |
          +--------+--------+
          |        |        |
        APP 1    APP 2    APP 3
          |        |        |
          +--------+--------+
                   |
              POSTGRESQL
```

Conditions :

- Sessions externalisées.
- Cache partagé.
- Fichiers externalisés.
- Configuration centralisée.
- Jobs distribués.
- Health checks.

## 19.3 Base de données

À mesure que la charge augmente :

1. Optimiser les requêtes.
2. Ajouter les index nécessaires.
3. Optimiser les connexions.
4. Utiliser PgBouncer si nécessaire.
5. Ajouter une réplica de lecture.
6. Étudier le partitionnement des tables.
7. Étudier des stratégies avancées de séparation des données si les volumes le justifient.

Le sharding ne devra pas être introduit prématurément.

## 19.4 Redis

Redis pourra être dimensionné séparément pour :

- Cache.
- Queues.
- Sessions.
- Verrous distribués.

Une séparation logique ou physique pourra être mise en place pour éviter qu'une saturation des queues affecte les autres usages.

## 19.5 CDN

Le CDN sera utilisé pour :

- Les fichiers statiques.
- Les images publiques.
- Les ressources frontend.
- Les fichiers distribuables.

Les ressources privées devront conserver leurs contrôles d'accès.

---

# 20. PROCÉDURE DE DÉPLOIEMENT

## 20.1 Déploiement standard

Chaque nouvelle version devra suivre les étapes suivantes.

### Étape 1 — Préparation

- Vérification de la Pull Request.
- Validation des tests.
- Création du tag de version.
- Vérification des dépendances.

### Étape 2 — Sauvegarde

- Vérification de la dernière sauvegarde.
- Vérification de la disponibilité de la restauration.
- Sauvegarde supplémentaire si une migration sensible est prévue.

### Étape 3 — Préparation de la release

Créer un nouveau répertoire :

```text
releases/release_004/
```

### Étape 4 — Installation

```bash
composer install \
    --no-dev \
    --optimize-autoloader
```

Les dépendances devront correspondre au fichier `composer.lock`.

### Étape 5 — Configuration

Lier :

- Le fichier `.env`.
- Le stockage partagé.
- Les fichiers nécessaires.

### Étape 6 — Migrations

```bash
php artisan migrate --force
```

Les migrations devront avoir été évaluées avant leur exécution.

Les changements incompatibles devront suivre une stratégie de migration progressive.

### Étape 7 — Activation

Basculer le lien symbolique :

```text
current -> releases/release_004
```

### Étape 8 — Redémarrage des processus

```bash
php artisan queue:restart
```

Redémarrer également les processus nécessaires selon la configuration de l'environnement.

### Étape 9 — Vérification

Contrôler :

- L'API.
- La PWA.
- La connexion PostgreSQL.
- Redis.
- Les queues.
- Les tâches programmées.
- Les logs.

### Étape 10 — Validation

La release sera considérée comme déployée uniquement après validation des tests de santé.

---

# 21. PROCÉDURE DE ROLLBACK

## 21.1 Objectif

Permettre de revenir à la version précédente en cas de problème.

## 21.2 Conditions

Un rollback devra être envisagé si :

- L'API devient indisponible.
- Une régression critique apparaît.
- Les performances deviennent anormales.
- Une fonctionnalité essentielle ne fonctionne plus.
- Des erreurs graves apparaissent dans les logs.

## 21.3 Procédure

Exemple :

```bash
cd /var/www/serviceflow
```

Identifier la version précédente.

Puis basculer :

```bash
ln -sfn releases/release_003 current
```

Redémarrer les processus concernés et vérifier la disponibilité.

## 21.4 Attention aux migrations

Le rollback applicatif ne signifie pas automatiquement rollback de la base de données.

Les migrations devront respecter le principe :

**Expand → Migrate → Contract.**

Cela signifie :

1. Ajouter les nouveaux éléments sans supprimer immédiatement les anciens.
2. Déployer le code compatible.
3. Migrer progressivement les données.
4. Vérifier le fonctionnement.
5. Supprimer les anciens éléments dans une release ultérieure.

Cette stratégie réduit les risques de perte de données.

---

# 22. MAINTENANCE ET MISES À JOUR

## 22.1 Maintenance système

Opérations régulières :

- Mise à jour Ubuntu.
- Mise à jour PHP.
- Mise à jour PostgreSQL.
- Mise à jour Redis.
- Mise à jour Nginx.
- Mise à jour des dépendances.
- Vérification des certificats.
- Vérification des sauvegardes.

## 22.2 Maintenance applicative

- Correction des bugs.
- Optimisation des requêtes.
- Mise à jour des dépendances Composer.
- Mise à jour des dépendances frontend.
- Analyse des vulnérabilités.
- Tests de régression.

## 22.3 Fréquence

| Opération                    | Fréquence                       |
| ---------------------------- | ------------------------------- |
| Vérification des sauvegardes | Quotidienne                     |
| Surveillance infrastructure  | Continue                        |
| Vérification des erreurs     | Quotidienne                     |
| Analyse des performances     | Hebdomadaire                    |
| Mises à jour de sécurité     | Dès disponibilité et validation |
| Maintenance technique        | Mensuelle                       |
| Test de restauration         | Trimestriel                     |
| Audit infrastructure         | Semestriel                      |

---

# 23. SÉCURITÉ OPÉRATIONNELLE

Cette section complète le document `04_SECURITY_AND_PERMISSIONS`.

## 23.1 Accès administratifs

- SSH par clés.
- Authentification renforcée.
- Accès limités.
- Désactivation de l'accès root direct.
- Comptes individuels.
- Journalisation des connexions.

## 23.2 Firewall

Seuls les ports nécessaires seront ouverts.

Exemple :

| Port | Service    | Accès            |
| ---- | ---------- | ---------------- |
| 22   | SSH        | IP autorisées    |
| 80   | HTTP       | Public           |
| 443  | HTTPS      | Public           |
| 5432 | PostgreSQL | Réseau privé     |
| 6379 | Redis      | Réseau privé     |
| 9000 | PHP-FPM    | Local uniquement |

Les ports internes ne devront jamais être exposés inutilement à Internet.

## 23.3 Gestion des secrets

Les secrets comprendront :

- Clés Laravel.
- Identifiants PostgreSQL.
- Identifiants Redis.
- Clés S3.
- Clés API externes.
- Identifiants SMTP.
- Secrets de paiement.

Ils devront être stockés de manière sécurisée.

Leur rotation devra être possible sans modification du code source.

## 23.4 Protection des données

Les mesures suivantes seront obligatoires :

- Chiffrement des communications.
- Contrôle des accès.
- Sauvegardes chiffrées.
- Isolation des tenants.
- Journalisation des actions sensibles.
- Protection des fichiers privés.
- Procédure de gestion des violations de données.

---

# 24. PLAN DE CAPACITÉ ET D'EXPLOITATION

ServiceFlow devra être capable d'évoluer progressivement.

Les objectifs suivants sont des scénarios de planification, et non des capacités garanties.

| Phase   | Entreprises clientes | Architecture                            |
| ------- | -------------------: | --------------------------------------- |
| Phase 1 |              1 à 100 | Infrastructure initiale                 |
| Phase 2 |            100 à 500 | Optimisation et séparation des services |
| Phase 3 |          500 à 2 000 | Plusieurs instances applicatives        |
| Phase 4 |       2 000 à 10 000 | Architecture distribuée                 |
| Phase 5 |              10 000+ | Infrastructure avancée                  |

Le nombre d'entreprises ne suffit pas à déterminer la capacité réelle.

Il faudra également mesurer :

- Le nombre d'utilisateurs simultanés.
- Le volume de rendez-vous.
- Les requêtes API par seconde.
- Le nombre de documents générés.
- Le volume des fichiers.
- Les traitements asynchrones.
- Les performances de PostgreSQL.

Des tests de charge devront permettre de valider chaque étape.

---

# 25. PLAN DE CONTINUITÉ D'ACTIVITÉ

## 25.1 Objectif

Assurer la continuité de ServiceFlow après une panne majeure.

## 25.2 Scénarios

| Incident              | Mesure prévue                                      |
| --------------------- | -------------------------------------------------- |
| Panne applicative     | Redémarrage ou nouvelle release                    |
| Panne Redis           | Redémarrage et reconstruction du cache             |
| Panne PostgreSQL      | Restauration ou bascule vers une réplica           |
| Perte de fichiers     | Restauration depuis sauvegarde                     |
| Panne serveur         | Reconstruction sur une nouvelle instance           |
| Erreur de déploiement | Rollback                                           |
| Incident de sécurité  | Isolement, investigation et restauration contrôlée |

## 25.3 Documentation

Une documentation d'urgence devra être disponible indépendamment du serveur de production.

Elle devra contenir :

- Architecture.
- Procédures de restauration.
- Contacts techniques.
- Accès d'urgence.
- Configuration.
- Procédures de déploiement.
- Procédures de récupération.

Les secrets ne devront pas être inscrits en clair dans cette documentation.

---

# 26. CHECKLIST DE MISE EN PRODUCTION

Avant toute ouverture commerciale, les points suivants devront être validés.

### Infrastructure

- [ ] Serveur Linux configuré.
- [ ] Nginx installé.
- [ ] PHP-FPM configuré.
- [ ] PostgreSQL opérationnel.
- [ ] Redis opérationnel.
- [ ] Stockage objet configuré.
- [ ] Firewall actif.

### Backend

- [ ] Laravel déployé.
- [ ] Variables de production configurées.
- [ ] Debug désactivé.
- [ ] Migrations exécutées.
- [ ] Cache optimisé.
- [ ] Workers actifs.
- [ ] Scheduler actif.

### Frontend

- [ ] PWA compilée.
- [ ] PWA accessible en HTTPS.
- [ ] Manifest configuré.
- [ ] Service Worker opérationnel.
- [ ] Gestion des mises à jour testée.
- [ ] Cache hors ligne sécurisé.

### Sécurité

- [ ] HTTPS actif.
- [ ] Certificats SSL valides.
- [ ] Accès SSH sécurisé.
- [ ] Firewall vérifié.
- [ ] Secrets protégés.
- [ ] Isolation multi-tenant testée.
- [ ] Accès aux fichiers privés vérifié.

### Sauvegardes

- [ ] Sauvegardes PostgreSQL actives.
- [ ] Sauvegardes des fichiers actives.
- [ ] Stockage indépendant.
- [ ] Chiffrement vérifié.
- [ ] Restauration testée.

### CI/CD

- [ ] Pipeline CI opérationnel.
- [ ] Tests automatisés.
- [ ] Pipeline CD configuré.
- [ ] Staging opérationnel.
- [ ] Rollback testé.

### Monitoring

- [ ] Monitoring serveur.
- [ ] Monitoring Laravel.
- [ ] Monitoring PostgreSQL.
- [ ] Monitoring Redis.
- [ ] Alertes configurées.
- [ ] Logs centralisés.

---

# 27. DÉCISIONS TECHNIQUES OFFICIELLES

Les décisions suivantes constituent la base de référence pour le développement et l'exploitation de ServiceFlow.

| Élément                   | Décision                         |
| ------------------------- | -------------------------------- |
| Architecture              | SaaS multi-tenant                |
| Backend                   | Laravel                          |
| API                       | REST API                         |
| Frontend                  | PWA                              |
| Base de données           | PostgreSQL                       |
| Cache                     | Redis                            |
| Queue                     | Laravel Queue + Redis            |
| Scheduler                 | Laravel Scheduler                |
| Serveur web               | Nginx                            |
| Runtime PHP               | PHP-FPM                          |
| Système serveur           | Ubuntu Server LTS                |
| Stockage fichiers         | S3 compatible                    |
| SSL                       | Let's Encrypt                    |
| CI/CD                     | GitHub Actions                   |
| Gestion du code           | Git                              |
| Monitoring erreurs        | Sentry                           |
| Monitoring infrastructure | Prometheus + Grafana             |
| Logs                      | Centralisation des logs          |
| Environnements            | Development, Staging, Production |
| Déploiement               | Releases versionnées             |
| Rollback                  | Retour à une release précédente  |
| Sauvegardes               | Automatiques et externalisées    |

---

# 28. ÉVOLUTIONS TECHNIQUES FUTURES

Les éléments suivants ne seront pas obligatoirement intégrés dans la première version.

Ils pourront être introduits lorsque les besoins le justifieront.

- Kubernetes.
- Docker Swarm ou autre orchestration de conteneurs.
- Infrastructure as Code avec Terraform.
- Déploiements Blue-Green.
- Déploiements Canary.
- PostgreSQL High Availability.
- Réplication multi-région.
- CDN avancé.
- Gestion centralisée des secrets.
- Autoscaling.
- Architecture événementielle.
- Centralisation avancée des traces distribuées.

**Principe directeur :** ne pas introduire une complexité technique qui n'apporte pas encore de bénéfice opérationnel mesurable.

---

# 29. CONCLUSION

Ce document définit l'architecture d'exploitation de ServiceFlow.

Il établit les fondations nécessaires pour passer d'une application Laravel/PWA en développement à un véritable SaaS commercialisable, sécurisé et évolutif.

Les principes fondamentaux sont :

1. Séparer les composants applicatifs et les services d'infrastructure.
2. Protéger systématiquement les données des tenants.
3. Externaliser les fichiers et les données persistantes.
4. Automatiser les tests et les déploiements.
5. Prévoir des sauvegardes vérifiables.
6. Surveiller continuellement les services.
7. Pouvoir revenir rapidement à une version stable.
8. Faire évoluer l'infrastructure en fonction de la charge réelle.

Le document 14 devient la référence officielle pour l'infrastructure, le déploiement et les opérations techniques de ServiceFlow.

---

# PROCHAINE ÉTAPE RECOMMANDÉE

Nous avons maintenant défini 14 documents de référence pour ServiceFlow.

Je recommande de préparer le document suivant :

## 10 — INTEGRATIONS_AND_EXTERNAL_SERVICES_SPECIFICATIONS

Ce document définira précisément toutes les intégrations externes de ServiceFlow.

Il couvrira notamment :

1. Les passerelles de paiement.
2. Les services d'envoi d'emails.
3. Les notifications SMS.
4. Les notifications WhatsApp.
5. Les services de génération PDF.
6. Les services de stockage externe.
7. Les intégrations Google Calendar.
8. Les intégrations de calendrier.
9. Les services de cartographie et de géolocalisation.
10. Les webhooks.
11. Les API tierces.
12. La gestion des clés API.
13. Les quotas et limitations.
14. Les mécanismes de reprise après erreur.
15. La sécurisation des échanges externes.

**Mon conseil :** terminons ce document avant le développement afin que chaque fonctionnalité dépendant d'un service externe dispose d'une architecture, d'une méthode d'intégration et d'une stratégie de secours clairement définies.
