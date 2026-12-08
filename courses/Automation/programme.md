# Programme Automation — R5.Deploi.05 Automatisation de la chaîne de production

**Ressource** : R5.Deploi.05 (parcours B « Déploiement d'applications communicantes et sécurisées », Sem5) — volume national 9h dont 6h de TP
**Public** : BUT Informatique 3e année, parcours Déploiement
**Volume** : 12h — 3 séances de 4h (la S3 se termine par le QCM d'évaluation)
**Application servie** : Excuses-as-a-Service (`scenarios/ExcusesAsAService/automation`) — API NestJS + TypeScript + TypeORM + PostgreSQL qui sert des excuses de développeur
**Plateformes** : GitHub (dépôt, GitHub Actions, GHCR) · Render (hébergement de l'image) · Neon (PostgreSQL) · Discord (notifications)
**SAÉ associée** : SAÉ 5.Deploi.01 « Évolution d'une infrastructure » (aucun lien direct avec son infrastructure)

## Référentiel national

- **Savoirs de référence** : intégration et déploiement continus ; utilisation de conteneurs
- **Prolongement suggéré** : inspection continue
- **Apprentissages critiques** :
  - **AC31.01** Choisir et implémenter les architectures adaptées — S1 (image multi-étapes), S2 (enchaînement des jobs)
  - **AC31.03** Intégrer des solutions dans un environnement de production — S1 (publication manuelle), S2 (CD), S3 (retour arrière)
  - **AC36.03** Guider la conduite du changement informatique au sein d'une organisation — S2 (PR et vérifications obligatoires), S3 (Sabotage et fiche d'incident)

## Compétences ciblées

- **Développer** — concevoir, coder, tester et intégrer une solution informatique pour un client
- **Collaborer** — acquérir, développer et exploiter les aptitudes nécessaires pour travailler efficacement dans une équipe informatique

## Intention

Les étudiants ne codent pas l'application : elle est fournie, testée, et sert de support. Ce qu'ils construisent, c'est **la chaîne qui la mène en production** : une image, un pipeline, des garde-fous.

Fil conducteur : **« Ça marche sur ma machine » → ça marche partout → ça part tout seul → ça ne casse plus la prod.**

Le running gag du module est l'excuse de développeur : l'application en sert, et chaque séance règle le compte de l'une d'elles (« ça marche sur ma machine », « j'ai oublié de lancer les tests », « c'était juste une petite dépendance »).

## Format de séance

**Public** : étudiants de BUT, **profil plutôt réseau que programmeur**, **débutants sur Docker et sur la CI/CD**. Prérequis : bases de la ligne de commande Linux, bases de Git (commit, branche, push), notions HTTP. Ils ont pratiqué TypeScript avec **Deno**, pas avec Node : **Node n'est pas installé sur leurs postes et ne le sera pas** : l'application ne tourne chez eux que dans un conteneur. `npm` est présenté en S1 ch1 par analogie avec `deno task` (lecture du `package.json`), puis utilisé dans le Dockerfile (S1 ch3 : `package-lock.json`, `npm ci` vs `npm install`). Les PR, la protection de branche et `git apply` sont introduits dans le cours. Lire du TypeScript n'est pas demandé ; en écrire non plus.

### Profil pédagogique

Lu par le skill `sequencing-audit`. Le détail de chaque clé est dans les sous-sections ci-dessous et dans `AGENTS.md`.

| Clé | Valeur |
|---|---|
| Public | étudiants de BUT parcours Déploiement, débutants sur Docker et la CI/CD ; prérequis : bases du shell Linux, bases de Git (commit, branche, push), HTTP, TypeScript vu avec Deno (Node/npm non connus) |
| Unité | séance de 4h (S3 : 4h dont 1h de QCM) |
| Budget utile | S1-S2 : 180 min ; S3 : 140 min (somme des `duration` des chapitres) |
| Modèle de séance | cycles théorie courte → démo flash → pratique longue, ratio ≈ 1/3 slides + démo, 2/3 pratique ; aucun livecoding complet |
| Decks | `courses/Automation/slides-*.md`, un par séance |
| Démo | `scenarios/ExcusesAsAService/automation/seance-XX/LIVECODING.md` (moments de démo flash) |
| Solution de référence | `scenarios/ExcusesAsAService/automation/seance-XX/solution/chY-slug/` |
| Exercice | `exercices/automation/XX-*/README.md` (partie en séance : Partie A) |
| Fil rouge | Excuses-as-a-Service, domaine unique : diversité des étapes (exemple des slides ≠ consigne), jamais de recopie du code des slides dans les consignes |
| Ordre imposé | chapitres des slides = moments de `LIVECODING.md` = étapes de la Partie A |
| Rattrapage | tag de la branche `reference` du dépôt public (`sX-chY-slug`) |
| Densité | 3-4 notions nouvelles par séance, ≤ 1 aperçu |
| Règles propres | `AGENTS.md` : « Domaine unique et diversité des étapes », « Pipelines écrits à la main », « Compatibilité », « Sabotage », « Panoramas » (`seen`) |

### Une séance = une suite de cycles, avec une pratique longue

Chaque notion se traite complète, comme dans les autres cours K.School :

1. **Théorie courte** : le problème, puis le concept (slides). Les slides déroulent les fragments (Dockerfile, YAML) ligne par ligne.
2. **Démo flash** (3-5 min) : uniquement les gestes d'interface (GitHub, Render, Neon, Discord), les erreurs provoquées et les résultats visibles. Le code des slides n'est jamais retapé.
3. **Pratique longue** : l'étudiant fait le geste dans **son** dépôt, avec **ses** comptes, jusqu'au point de contrôle.

**Pourquoi 1/3 – 2/3 et pas 50/50 comme Framework** :

- le référentiel lui-même prévoit 6h de TP sur 9h ;
- la boucle de retour est lente : un build prend 1 à 3 min, une mise en ligne Render 1 à 3 min, plus le réveil d'une instance gratuite ;
- une bonne part du TP est du débogage de configuration (indentation YAML, secret mal nommé, port) que l'on n'accélère pas en ajoutant de la théorie ;
- avec un domaine unique, une démo longue reviendrait à faire le TP à la place des étudiants.

**Contre l'effet « recette de cuisine »** (consignes appliquées sans comprendre) :

- une consigne donne **un objectif, un lien vers la doc et le résultat attendu**, et des fragments à trous — jamais le fichier complet des slides ;
- chaque point de contrôle commence par un **« Prédisez avant de lancer »** (que va afficher le pipeline ? quelle taille fera l'image ?) ;
- la Partie B « Sous le capot » (maison) fait expliquer ce qui a été fait, et le QCM reprend ces réponses.

### Budget de temps

- `duration` d'un chapitre = slides + démo flash + pratique
- **S1** : 20 min de pause + 20 min de marge en début (accueil, rappel du fil rouge, lexique/ressources) + 20 min de marge en fin (bilan, présentation de la Partie B) = **180 min utiles** ; chapitres planifiés à **170 min** (marge supplémentaire pour les créations de comptes et les pipelines lents)
- **S2** : 20 min de pause + 20 min de marge en début + **13 min** de marge en fin (bilan, présentation de la Partie B) ; chapitres planifiés à **177 min** (≤ 180 min utiles) — les schémas animés ajoutent 7 min par rapport à la S1, la marge de fin passe de 20 à 13 min (marge supplémentaire pour les créations de comptes et les pipelines lents conservée)
- **S3** : 20 min de marge en début + 20 min de pause + **60 min de QCM** = **140 min utiles** ; chapitres planifiés à **135 min**
- La pratique est dimensionnée pour un étudiant lent : ≈ **2 à 3× le temps de démo du même geste**, attentes de build comprises
- Densité : 3-4 notions nouvelles par séance, un seul « aperçu » au maximum

### Structure de chaque exercice (`exercices/automation/XX-*/README.md`)

| Partie | Où | Contenu |
|---|---|---|
| **A — Socle** | En séance | Micro-étapes alignées sur les chapitres, « Prédisez avant de lancer », points de contrôle avec leur palier (tag `reference`) |
| **B — Sous le capot** | À la maison (≈ 45 min) | Questions qui font expliquer ce qui a été construit, réponses dans `REPONSES.md` à la racine du dépôt de l'étudiant |
| **Pour aller plus loin** | Facultatif | Défis (compose, lint, branche Neon par PR, autres actions de la marketplace…) |

### Rattrapage

- Le dépôt public `IUT-Metz-Kevin/Excuses-as-a-Service` porte une branche **`reference`** avec **un tag par chapitre** (ex. `s1-ch3-dockerfile`) : la comparaison entre deux tags dans l'interface GitHub montre ce que le chapitre ajoute
- Un étudiant en retard lit cette différence et **refait** l'étape dans son dépôt : le branchement de son infra (comptes, secrets, URL) ne se copie pas
- Aucun tag Git dans K.School

---

## Résumé des séances

### **Séance 1 — « Ça marche sur ma machine » : conteneuriser** (4h)

Deck : `slides-containers.md` · Exercice : `exercices/automation/01-containerize`

| Ch. | Titre | Durée (théorie / pratique) | Contenu | Tag `reference` |
|---|---|---|---|---|
| 1 | La chaîne de production | 15 min (10 / 5) | Démo formateur : `npm start` plante (pas de base) — « ça marche sur ma machine » ; `npm` et `package.json` lus par analogie avec `deno task` ; CI, CD, inspection continue ; la carte des 3 séances ; pratique : créer son dépôt depuis le modèle, lire `package.json` | — |
| 2 | Image et conteneur | 25 min (10 / 15) | Slides : `nginx` (port publié), MariaDB (variables d'environnement), un conteneur `curl` qui joint `web` par son nom sur un réseau ; pratique : Postgres nommé `db` sur `excuses-net`, vérifié par un second conteneur `psql` qui le joint par son nom | — |
| 3 | Le Dockerfile | 45 min (15 / 30) | Slides : mini script `hello.js` ; pratique : Dockerfile de l'application (étape de build en plus, `npm ci` et `package-lock.json`) ; l'application conteneurisée rejoint `excuses-net` — erreur provoquée : `localhost` dans un conteneur, c'est le conteneur ; cache cassé provoqué (ordre des `COPY`) | `s1-ch3-dockerfile` |
| 4 | L'image multi-étapes | 30 min (10 / 20) | La douleur : ≈ 1 Go ; multi-étapes, `.dockerignore` ; mesure avant / après | `s1-ch4-multi-stage` |
| 5 | Publier à la main | 55 min (10 / 45) | `GIT_SHA` passé au build (`--build-arg`) pour `/version` ; jeton GitHub (PAT) et `docker push` vers GHCR à la main ; comptes Neon et Render (connexion GitHub), service Render sur image, `DATABASE_URL` ; la douleur finale : « 8 commandes, 30 fois par jour » | `s1-ch5-manual-release` |

- **Notions nouvelles (3)** : image et conteneur · Dockerfile (dont multi-étapes) · registre et mise en ligne d'une image
- **Livrable** : l'application de l'étudiant répond sur son URL Render, mise en ligne à la main
- **Partie B** : couches et cache, rôle du `.dockerignore`, différence image / conteneur, pourquoi la taille de l'image compte en production

### **Séance 2 — Le pipeline de bout en bout** (4h)

Deck : `slides-pipeline.md` · Exercice : `exercices/automation/02-pipeline`

| Ch. | Titre | Durée (théorie / pratique) | Contenu | Tag `reference` |
|---|---|---|---|---|
| 1 | Anatomie d'un workflow | 32 min (12 / 20) | Déclencheur, job, étape, runner, logs ; slides : « hello » sur `push` ; pratique : workflow sur PR qui affiche la version de Node ; indentation cassée provoquée | `s2-ch1-workflow` |
| 2 | CI : tester à chaque PR | 45 min (15 / 30) | Slides : job `build` ; pratique : job `test` avec Postgres en conteneur de service ; test cassé → croix rouge ; protection de branche (vérifications obligatoires) | `s2-ch2-ci` |
| 3 | Construire et publier depuis la CI | 37 min (12 / 25) | `docker login` avec `GITHUB_TOKEN`, `permissions: packages: write` ; slides : tag `latest` ; pratique : tag `sha-…` | `s2-ch3-image-ci` |
| 4 | CD : déployer sur Render | 47 min (12 / 35) | Secret `RENDER_DEPLOY_HOOK` + `imgURL`, `needs:` ; attendre `/version` avec réessais (réveil de l'instance) ; retour arrière vers un ancien `sha-…` | `s2-ch4-cd` |
| 5 | Prévenir l'équipe | 16 min (6 / 10) | Webhook Discord en `curl` ; slides : message de succès ; pratique : message d'échec (`if: failure()`) ; le canal de la promo devient le tableau des déploiements | `s2-ch5-discord` |

- **Notions nouvelles (4)** : workflow GitHub Actions · CI (tests et conteneur de service) · publication d'une image depuis la CI (jeton, permissions, tag) · CD par deploy hook
- **Livrable** : un merge sur `main` enchaîne tests → image → publication → mise en ligne → message Discord, sans action manuelle
- **Partie B** : ce que fait `actions/checkout` sous le capot, pourquoi `sha-…` plutôt que `latest`, que se passe-t-il si le deploy hook fuit, différence livraison continue / déploiement continu

### **Séance 3 — Inspection continue, Sabotage et QCM** (4h)

Deck : `slides-security.md` · Exercice : `exercices/automation/03-security`

| Ch. | Titre | Durée (théorie / pratique) | Contenu | Tag `reference` |
|---|---|---|---|---|
| 1 | La sécurité dans le pipeline | 55 min (13 / 42) | Slides : Trivy sur l'image ; pratique : gitleaks sur le dépôt (même forme : outil → code de sortie → job rouge) ; échec provoqué ; puis **de la commande à l'action** : slides : `docker/login-action` à la place de `docker login` ; pratique : `docker/build-push-action` à la place de `docker build` + `docker push`, comparaison des logs ; épingler une action sur un SHA de commit (anecdote `tj-actions/changed-files`, mars 2025) ; Panorama des outils d'inspection et des actions | `s3-ch1-security` |
| 2 | Le Sabotage | 80 min (10 / 70) | Patches du « stagiaire du vendredi 17h » : pièges 1-3 bloqués (≈ 35 min), piège 4 qui passe → retour arrière + test de fumée de l'image avant publication (`load: true` pour lancer l'image construite par l'action) (≈ 40 min), bilan sur Discord (≈ 5 min) | `s3-ch2-smoke-test` |
| — | Pause | 20 min | | |
| — | QCM | 60 min | Voir « Évaluation » | |

- **Notions nouvelles (3)** : scan de sécurité dans le pipeline (Trivy, gitleaks) · actions de la marketplace (et leur épinglage) · test de fumée de l'image
- **Marge interne** : 5 min seulement (pas de marge de fin, la séance se termine par le QCM) — si le Sabotage déborde, le bilan Discord saute
- **Livrable** : pipeline qui bloque les pièges 1-3, test de fumée qui aurait bloqué le piège 4, fiches d'incident
- **Partie B** : faux positif / faux négatif d'un scanner, que se passerait-il si le tag `v6` d'une action était déplacé, pourquoi tester l'image et pas seulement le code, où placer chaque garde-fou dans le pipeline
- Le lint (ESLint, hadolint) passe en « Pour aller plus loin »

---

## Le Sabotage

Scénario : un stagiaire pousse ses modifications un vendredi à 17h. Chaque modification est livrée comme un **patch** (`scenarios/ExcusesAsAService/automation/sabotage/*.patch`, publié sur la branche `sabotage` du dépôt public le jour de la S3) que l'étudiant applique sur une branche, puis propose en PR.

| Piège | Contenu du patch | Ce qui l'attrape |
|---|---|---|
| 1. Le test cassé | Bug dans le service des excuses | Job `test` (S2) |
| 2. La dépendance vulnérable | Vieille version d'une bibliothèque avec une CVE critique dans `package.json` (puis `npm install`) | Trivy (S3) |
| 3. Le secret en dur | Faux jeton au format réel dans un fichier de config | gitleaks (S3) |
| 4. Le piège qui passe | Bug non couvert par les tests : `/excuses/random` répond 500 | **Rien** : pipeline vert, mise en ligne, Discord annonce un succès → retour arrière (S2) puis test de fumée de l'image (S3) |

Pour chaque piège, l'étudiant remplit une **fiche d'incident** : quel job a bloqué (ou aurait dû), pourquoi, comment corriger.

---

## Évaluation

- **QCM de 60 min** en fin de S3 : la note du module (skill `qcm`, `qcm/automation.md`, produit plus tard)
- Une partie des questions reprend les réponses des Parties B (« Sous le capot ») et des défis « Pour aller plus loin » : un étudiant qui n'a pas fait les exercices est pénalisé par le QCM lui-même
- **Le pipeline n'est pas noté** : il atteste des acquis et ne retire jamais de points

---

## Comptes et secrets

| Quand | Compte / réglage | Remarque |
|---|---|---|
| S1 ch1 | GitHub : dépôt **public** créé depuis le modèle | Public : minutes Actions illimitées, image GHCR publique |
| S1 ch5 | Neon (connexion GitHub) : projet + `DATABASE_URL` | Gratuit, sans carte, sans expiration ; mise en veille après 5 min |
| S1 ch5 | Render (connexion GitHub) : service web sur image GHCR, `DATABASE_URL` réglée dans Render | Service sur image : Render ne redéploie jamais seul |
| S1 ch5 | Paquet GHCR passé en public, lié au dépôt par le `LABEL` source posé avant le premier push | Sinon Render demande un identifiant de registre ; sans lien, la CI de la S2 ne peut pas pousser |
| S2 ch4 | Secret GitHub `RENDER_DEPLOY_HOOK`, variable GitHub `APP_URL` | Le deploy hook est un secret : le régénérer s'il fuit |
| S2 ch5 | Discord de la promo, secret GitHub `DISCORD_WEBHOOK_URL` | Un webhook partagé par la promo, régénéré après le module |

Les tests de la CI utilisent un Postgres jetable (conteneur de service), jamais la base Neon.

---

## Outils par séance

| Séance | Outils / concepts |
|--------|-------------------|
| S1 | Docker (image, conteneur, Dockerfile multi-étapes, `.dockerignore`), GHCR, Render (service sur image), Neon |
| S2 | GitHub Actions (workflow, job, step, runner, services, secrets, variables, `needs`, `if`), protection de branche, deploy hook Render, webhook Discord |
| S3 | Trivy, gitleaks, `docker/login-action`, `docker/build-push-action`, épinglage par SHA, `git apply`, test de fumée (`docker run` + `curl -f`), retour arrière |

---

## Préparation avant la séance 1

- ⚠️ **Créations de comptes en séance** : tester à blanc, sur un compte neuf, l'inscription Render (carte bancaire demandée ou non, délai de l'e-mail de validation) et Neon
- ⚠️ À vérifier côté IUT : Docker disponible sur les postes (ou PC personnels), accès sortant vers `ghcr.io`, `render.com`, `neon.tech`, `discord.com`
- Vérifier que chaque étudiant a un compte GitHub (et connaît son mot de passe)
- Publier `main` du dépôt modèle et le **figer** : une correction ultérieure ne se propage pas aux dépôts déjà créés

---

## Points de vigilance

- **Instance Render gratuite** : mise en veille après 15 min sans trafic, ≈ 1 min de réveil — la vérification de `/version` après mise en ligne doit réessayer
- **Paquet GHCR privé par défaut** (à confirmer au test à blanc) : un clic pour le passer en public
- **Neon** : la connexion exige `sslmode=require`
- **Patches du Sabotage** : ils ne touchent que `src/` et `package.json` ; leur application sur les états `s2-ch5-discord` et `s3-ch1-security` est vérifiée avant publication (`git apply --check`)
- **Webhook Discord partagé** : risque de spam, le régénérer si besoin

---

## Compétences acquises

À l'issue du module, l'étudiant sera capable de :
- ✅ **Conteneuriser** une application et produire une image légère
- ✅ **Publier et mettre en ligne** une image sur un hébergeur
- ✅ Écrire un pipeline **CI/CD** qui teste, construit, publie et déploie sans action manuelle
- ✅ Placer des **garde-fous** (tests, scans de sécurité, test de fumée) et **revenir en arrière** quand la production casse
