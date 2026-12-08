# Fil à suivre — Séance 1 : « Ça marche sur ma machine » : conteneuriser

Guide du formateur. Ordre calé sur les slides de `courses/Automation/slides-containers.md` (5 chapitres, un cycle « théorie courte → démo flash → pratique longue » chacun). **Aucun code n'est retapé** : on part de l'état du tag `reference` (ou de `main` pour les chapitres 1-2), on provoque les erreurs en modifiant une ligne en direct, on montre les résultats.

**Node n'est PAS installé chez les étudiants** : l'appli ne tourne chez eux que dans un conteneur. `npm start` qui plante est une **démo formateur** (vous avez Node) ; la pratique ch1 = créer le dépôt + lire `package.json`. Les exemples des slides (nginx, MariaDB, curl) diffèrent de la pratique (Postgres) — diversité des étapes.

## Moment ↔ chapitre ↔ tag

Les tags existent sur la branche `reference` du dépôt public `IUT-Metz-Kevin/Excuses-as-A-Service` (un tag par chapitre à partir du ch3). Les chapitres 1-2 n'ont pas de tag : l'état de départ est la branche `main`.

| Moment | Chapitre | Tag `reference` |
|---|---|---|
| 1.1 `npm ci` + `npm start` sans base → `DATABASE_URL est requise` / retry ECONNREFUSED (formateur, Node requis) | 1 — La chaîne de production | — (état `main`) |
| 1.2 `package.json` / `package-lock.json` lus par analogie `deno task` ; carte des 3 séances | 1 | — |
| 2.1 `docker run nginx` (`-p 8080:80`) → `docker ps`, `curl` 200 | 2 — Image et conteneur | — (état `main`) |
| 2.2 `-e` sur MariaDB (`MARIADB_ROOT_PASSWORD`, `MARIADB_DATABASE`) → `env` | 2 | — |
| 2.3 Réseau `demo-net` : nginx `web` + `curlimages/curl http://web` → page nginx par nom | 2 | — |
| 3.1 `docker build` + `docker run` : `localhost` dans le conteneur → ECONNREFUSED | 3 — Le Dockerfile | `s1-ch3-dockerfile` |
| 3.2 `localhost` → `db` : `/health`, `/version`, `/excuses/random` OK ; cache cassé (`COPY . .` avant `npm ci`) → rebuild complet | 3 | `s1-ch3-dockerfile` |
| 4.1 `docker images` avant / après multi-étapes + `.dockerignore` | 4 — L'image multi-étapes | `s1-ch4-multi-stage` |
| 5.1 `--build-arg GIT_SHA` → `/version` affiche le sha ; `docker tag` + `docker push` vers GHCR | 5 — Publier à la main | `s1-ch5-manual-release` |
| 5.2 Majuscule dans le nom d'image → refus GHCR ; paquet privé → Render KO → passage en public → service « Existing image » | 5 | `s1-ch5-manual-release` |

## Avant la séance

- [ ] Docker Desktop lancé et `docker info` OK sur le poste de démo ; **images pré-tirées** : `node:24-alpine`, `postgres:16-alpine`, `nginx`, `curlimages/curl`, `mariadb:11` (les exemples des slides)
- [ ] **Node 24 sur le poste formateur** (pour la démo `npm start` du ch1) — les étudiants n'en ont pas
- [ ] Dépôt `Excuses-as-A-Service` : `main` publié et **figé** ; branche `reference` avec les tags `s1-ch3-dockerfile`, `s1-ch4-multi-stage`, `s1-ch5-manual-release`
- [ ] Comptes de démo prêts : GitHub (avec `write:packages` sur un PAT), Neon, Render — ou prévoir de créer les deux derniers en direct (c'est le propos du ch5, compter ≈ 10 min)
- [ ] Terminal propre : `docker ps -a` sans conteneur `db`, `excuses`, `web` résiduel ; `docker network ls` sans `excuses-net`/`demo-net` (ou les supprimer)
- [ ] Support projeté lisible : les erreurs (ECONNREFUSED, refus GHCR) doivent être visibles au fond de la salle

---

## Chapitre 1 — La chaîne de production (≈ 3 min, état `main`)

**État de départ** : clone du modèle sur `main`. **Vous** avez Node (démo) ; les étudiants créent leur dépôt et lisent `package.json`.

### 1.1 `npm start` sans base (≈ 1,5 min, formateur)

```bash
npm start          # sans DATABASE_URL
# → Error: DATABASE_URL est requise pour démarrer l'application

DATABASE_URL="postgres://…@localhost:5432/excuses" npm start
# → ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...
#   AggregateError [ECONNREFUSED] … (réessaie en boucle)
```

Les deux échecs réels : sans URL, l'appli refuse de démarrer ; avec une URL injoignable, TypeORM retente indéfiniment. C'est le running gag « ça marche sur sa machine ».

### 1.2 Les 3 séances en 30 secondes (≈ 1 min)

Montrer la carte (slide dédiée) : **conteneuriser** (aujourd'hui) → **pipeline** (S2) → **garde-fous** (S3). Annoncer le fil rouge : chaque séance règle le compte d'une excuse.

### 1.3 npm en deux commandes (≈ 30 s)

```bash
npm ci        # installe exactement ce que dit package-lock.json
npm start     # lance l'appli
```

Analogie `deno task` / `deno.lock` affichée sur la slide — ne pas détailler, le ch3 reviendra sur `package.json` / `package-lock.json` dans le Dockerfile.

---

## Chapitre 2 — Image et conteneur (≈ 4 min, état `main`)

**État de départ** : `main`, aucune image `web`/`excuses`, pas de réseau `demo-net`.

### 2.1 `docker run nginx` — l'analogie (≈ 1 min)

```bash
docker run --rm -d -p 8080:80 --name web nginx
docker ps                        # web Up, 0.0.0.0:8080->80/tcp
curl -s -o /dev/null -w '%{http_code}' localhost:8080   # → 200
docker rm -f web
```

Ouvrir `http://localhost:8080` : la page nginx. L'image est un moule, le conteneur une instance jetable. Montrer le cycle de vie (`docker ps`, `docker stop`, le port `8080:80`).

### 2.2 `-e` sur MariaDB (≈ 1 min)

```bash
docker run --rm \
  -e MARIADB_ROOT_PASSWORD=secret \
  -e MARIADB_DATABASE=blog \
  --entrypoint env mariadb:11
# → MARIADB_ROOT_PASSWORD=secret
#   MARIADB_DATABASE=blog
#   MARIADB_VERSION=…
```

`-e` injecte une variable d'environnement ; l'image lit les siennes à l'init. **Ne pas montrer postgres ici** : c'est la pratique des étudiants (variables `POSTGRES_*` sur Docker Hub).

### 2.3 Réseau + résolution par nom (≈ 2 min)

```bash
docker network create demo-net
docker run -d --name web --network demo-net nginx
docker run --rm --network demo-net curlimages/curl -s http://web
# → <!DOCTYPE html> … <title>Welcome to nginx!</title>
```

Le second conteneur joint `web` **par son nom** via le DNS Docker — sans port publié. C'est le mécanisme qu'utilisera l'appli pour joindre `db` au ch3. Erreur de port déjà pris à montrer si besoin (`-p 8080:80` deux fois → `port is already allocated`).

---

## Chapitre 3 — Le Dockerfile (≈ 5 min, tag `s1-ch3-dockerfile`)

**État de départ** : `git checkout s1-ch3-dockerfile` — le Dockerfile naïve de l'appli est en place, `excuses-net` et `db` tournent encore (les étudiants les ont créés en A2).

### 3.1 Build + run : `localhost` trahit (≈ 2 min)

```bash
docker build -t excuses:local .
docker run --rm -d --name excuses --network excuses-net \
  -e DATABASE_URL="postgres://…@localhost:5432/excuses" \
  -p 3000:3000 excuses:local
docker logs excuses
# → ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...
#   AggregateError [ECONNREFUSED]
```

**Dans un conteneur, `localhost` c'est le conteneur lui-même**, pas la machine ni le conteneur `db`. L'erreur la plus fameuse de Docker — la provoquer, la nommer, montrer que `db` (le nom du conteneur sur `excuses-net`) résout.

### 3.2 Le bon `DATABASE_URL` (≈ 1 min)

```bash
docker rm -f excuses
docker run --rm -d --name excuses --network excuses-net \
  -e DATABASE_URL="postgres://…@db:5432/excuses" \
  -p 3000:3000 excuses:local
```

`curl localhost:3000/health` → ok ; `/version` → `{"commit":"local"}` ; `/excuses/random` → une excuse. Migrations jouées au démarrage (`migrationsRun`) — le premier démarrage est plus long, le dire.

### 3.3 Cache cassé (≈ 2 min)

Montrer le Dockerfile ligne à ligne (structure déjà sur les slides, sur l'exemple server.js). **Provoquer** : déplacer `COPY . .` **avant** `RUN npm ci` dans le Dockerfile → modifier un fichier source → `docker build --progress=plain` → `npm ci` **rejoue** (plus de `CACHED`). Remettre l'ordre, rebuild → `npm ci` en `CACHED`. Le `package-lock.json` verrouille les versions — c'est pour ça que `COPY package*.json` vient en premier.

---

## Chapitre 4 — L'image multi-étapes (≈ 4 min, tag `s1-ch4-multi-stage`)

**État de départ** : `git checkout s1-ch4-multi-stage`.

### 4.1 `docker images` avant / après (≈ 2 min)

```bash
docker images excuses
```

Relever la taille de l'image ch3 (≈ 400 Mo en contexte propre). Puis checkout du tag ch4, rebuild, `docker images` à nouveau : la taille tombe à ≈ 270 Mo. Expliquer en 3 temps : l'étape `build` compile (TypeScript → `dist/`, `npm ci` complet avec devDeps), l'étape finale ne garde que `dist/` + les deps de prod (`npm ci --omit=dev`) + `USER node`. Le `.dockerignore` exclut `node_modules`, `dist`, `.git`, `.env` du contexte — déposer un `.env` bidon pour montrer que le contexte est filtré.

### 4.2 Re-vérifier que ça tourne (≈ 1 min)

Relancer le conteneur `excuses` avec la nouvelle image sur `excuses-net` : `/health` ok, et `docker exec excuses whoami` → `node` (pas `root`).

### 4.3 Pourquoi la taille compte (≈ 1 min)

`docker history excuses:local` pour montrer les couches : npm cache, devDeps, outils de build… Plus l'image est grosse, plus le `docker push` vers GHCR et le téléchargement par Render sont lents — et plus la surface d'attaque est grande. Annoncer : au ch5 on publie cette image.

---

## Chapitre 5 — Publier à la main (≈ 6 min, tag `s1-ch5-manual-release`)

**État de départ** : `git checkout s1-ch5-manual-release`, `excuses-net`/`db` toujours là, comptes GitHub prêts (PAT `write:packages` créé avant ou en direct).

### 5.1 `GIT_SHA` au build (≈ 1 min)

```bash
docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) \
  --build-arg BUILD_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ) -t excuses:sha .
```

Relancer le conteneur : `curl localhost:3000/version` → `{"commit":"<sha>","builtAt":"…"}` — l'image sait d'où elle vient. `docker inspect excuses:sha` → le LABEL OCI `org.opencontainers.image.source`, qui doit pointer vers **son propre dépôt avant le premier push** : ce lien donne ensuite à la CI le droit d'écrire dans le paquet.

### 5.2 Push vers GHCR (≈ 2 min)

```bash
echo $GITHUB_PAT | docker login ghcr.io -u <user> --password-stdin
docker tag excuses:sha ghcr.io/<user>/excuses-as-a-service:<sha>
docker push ghcr.io/<user>/excuses-as-a-service:<sha>
```

Sur github.com → Packages : le paquet apparaît, **privé par défaut**. Lien vers la doc affiché.

**Erreur provoquée — majuscule (30 s)** : `docker tag excuses:sha ghcr.io/<User>/excuses-as-a-service:x` puis push → refus GHCR : les noms de dépôts/paquets GHCR sont **en minuscules**. Corriger, repousser.

### 5.3 Render « Existing image » (≈ 2-3 min)

- Render → New → Web Service → **Existing Image** → `ghcr.io/<user>/excuses-as-a-service:<sha>` (image publique requise : si le paquet est privé, Render refuse — **montrer l'erreur d'abord**, puis passer le paquet en public dans GitHub → Packages → Package settings)
- Plan **Free**, `DATABASE_URL` = celle de Neon (`postgres://…@…neon.tech/…?sslmode=require`) dans Environment
- Déployer → `curl https://<service>.onrender.com/health` → ok (⚠️ réveil ≈ 1 min sur instance gratuite : réessayer)

### 5.4 Le compte final (≈ 30 s)

Reprendre la carte des excuses : on vient de faire à la main ce que la S2 automatisera — « 8 commandes, 30 fois par jour ». Transition orale vers la S2 dans les notes de la dernière slide.

---

## Notes pour la fin de séance

- Si le ch5 déborde : sauter 5.3 si le compte Render n'est pas prêt, montrer le push GHCR + annoncer la suite ; les étudiants finissent chez eux.
- Ne pas oublier : les étudiants créent **leurs** comptes en séance (Neon, Render via « Se connecter avec GitHub », PAT `write:packages`) — c'est dans le ch5 de la Partie A, pas ici.
- Piège à ne pas divulguer : `/excuses/random` n'est couvert par aucun test — c'est le piège 4 du Sabotage (S3), ne pas le mentionner.
