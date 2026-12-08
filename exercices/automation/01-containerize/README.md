# Exercice 01 — Containerize Excuses-as-a-Service

## Objectif

Prendre l'application **Excuses-as-a-Service** (fournie toute prête) et la mener en production **à la main** : Postgres en conteneur, Dockerfile, image multi-étapes allégée, push vers GHCR, déploiement sur Render branché sur Neon. À la fin, votre API répond sur une URL publique — mise en ligne sans qu'aucune ligne de code n'ait été écrite par vous.

## Prérequis

- Bases de la ligne de commande Linux, bases de Git (clone, commit, push), notions HTTP
- **TypeScript connu via Deno** (`deno task` / `deno.lock` → analogie `npm`) — vous ne lirez ni n'écrirez de code applicatif
- Un compte GitHub
- **Docker** installé et fonctionnel sur votre machine (voir Étape 0)
- ⚠️ **Node n'est PAS installé** et ne le sera pas : l'application ne tourne chez vous **que dans un conteneur**. C'est voulu — tout le socle se fait avec `docker`.

## Charge

| Partie | Où | Contenu |
|---|---|---|
| **Socle** | En séance | Partie A : conteneuriser + publier, micro-étapes calées sur les 5 chapitres |
| **Sous le capot** | À la maison (≈ 45 min) | Partie B : expliquer ce qui a été construit → `REPONSES.md` |
| **Pour aller plus loin** | Facultatif | `docker compose`, vérifications d'image, `docker history` |

*Estimations indicatives (rythme rapide) : le socle tient en séance si vous avancez sans bloquer ; un étudiant lent met 2 à 3 fois plus, surtout au chapitre 5 (créations de comptes).*

---

## Étape 0 — Contrôle d'environnement

> ⚠️ À faire **avant la séance** : vérifiez Docker et pré-téléchargez les images. Une image Docker se télécharge (≈ 1-2 min), inutile de la télécharger en cours de séance.

#### 0.1 · Vérifier Docker

```bash
docker version        # client + serveur doivent répondre
docker run --rm hello-world   # premier test (télécharge une petite image)
```

> ✅ **Vérification** : `hello-world` affiche « Hello from Docker! ». Si Docker ne répond pas, réglez-le **avant** de continuer — tout le socle en dépend.

#### 0.2 · Pré-télécharger les images de la séance

```bash
docker pull node:24-alpine
docker pull postgres:16-alpine
```

> ✅ **Vérification** : les deux `pull` affichent « Image is up to date » ou « Downloaded ». Ce sont les deux seules images que **vous** lancez (les images des slides — nginx, MariaDB, curl — sont pour la démo du formateur).

---

## Partie A — Socle (en séance)

Chaque étape indique le **chapitre** qui l'enseigne. Les points de contrôle commencent par un **« Prédisez avant de lancer »** : formulez votre réponse avant d'exécuter.

### A1 — Votre dépôt et ses fichiers (Chapitre 1)

Pas de Node : l'application ne s'exécute pas sur votre machine. Le chapitre 1 est une **démo formateur** (`npm start` qui plante) ; votre pratique = créer le dépôt et comprendre ses fichiers de dépendances.

**Étape A1.1** — Créez votre dépôt : sur GitHub, **New repository** → « **Use this template** » sur `IUT-Metz-Kevin/Excuses-as-A-Service` → nom libre, **public**. Puis clonez-le : `git clone https://github.com/<vous>/<dépôt>.git` et `cd` dedans.

**Étape A1.2** — Repérez `package.json` : les scripts (`start`, `build`…) et les dépendances.

**Étape A1.3** — Ouvrez `package-lock.json` : ce sont les **versions exactes** figées de chaque dépendance (l'équivalent d'un `deno.lock`).

> 🔮 **Prédisez avant de lancer** : pourquoi `package-lock.json` plutôt que `package.json` seul pour installer de façon reproductible ?
> ✅ **Vérification** : dépôt cloné, `package.json` et `package-lock.json` lus — vous savez où sont les scripts et les versions. **Palier de rattrapage** : état du modèle `main` (pas de tag : chapitres 1-2).

### A2 — Postgres en conteneur (Chapitre 2)

Pas de fichier à créer : on travaille en ligne de commande. **Objectif** : une base Postgres nommée `db` sur un réseau `excuses-net`, joignable **par son nom** depuis un second conteneur.

**Étape A2.1** — Créez le réseau : `docker network create excuses-net`

**Étape A2.2** — Lancez Postgres en complétant le squelette à trous (les `____` sont à trouver ; les variables d'initialisation sont documentées sur la page Docker Hub de `postgres`) :

```bash
docker run --rm -d --name db --network excuses-net \
  -e POSTGRES_PASSWORD=____ \
  -e POSTGRES_____=excuses \
  -p ____:5432 \
  postgres:16-alpine
```

**Étape A2.3** — Vérifiez que `db` tourne : `docker ps` (db « Up »), `docker logs db` (initialisation, quelques secondes).

**Étape A2.4** — **Vérifiez-le depuis un second conteneur** qui le joint par son nom (pas depuis votre machine, pas par le port publié) :

```bash
docker run --rm --network excuses-net postgres:16-alpine \
  psql "postgres://postgres:<votre-mot-de-passe>@db:5432/excuses" -c "select 1"
```

> 🔮 **Prédisez avant de lancer** : comment un second conteneur peut-il joindre `db` sans port publié ? que répondra `select 1` ?
> ✅ **Vérification** : `psql … -c "select 1"` depuis le second conteneur répond `1`. **Palier** : état du modèle `main`.

**Indices** (si bloqué) :
- **Niveau 1** : sur un réseau Docker, on joint un conteneur par **son nom** (`db`), pas par `localhost` ni par un port.
- **Niveau 2** : la variable pour nommer la base est `POSTGRES_DB` ; le port publié `-p` est pratique mais **pas exigé** pour ce point de contrôle.
- **Niveau 3** : doc Docker Hub `postgres` (variables d'environnement) + slide « Deux conteneurs qui se parlent ».

### A3 — Le Dockerfile de l'application (Chapitre 3)

📄 `Dockerfile` (à créer à la racine)

**Étape A3.1** — Écrivez le Dockerfile en partant du squelette. Il vous reste **deux lignes à écrire** : la compilation et le démarrage (le squelette s'arrête après `COPY . .`) :

```dockerfile
FROM node:24-alpine
WORKDIR /app

COPY package*.json ./
RUN npm ci

COPY . .

# TODO : compilez le code (npm run … → voir package.json)

EXPOSE 3000
# TODO : CMD — lancez le fichier compilé dans dist/
```

<details>
<summary>Indices progressifs</summary>

- **Niveau 1** : l'ordre qui compte : `COPY package*.json` → `RUN npm ci` → `COPY . .` → la compilation → `EXPOSE` → `CMD`. Le `package-lock.json` verrouille les versions.
- **Niveau 2** : `npm run build` produit `dist/` (TypeScript → JavaScript, voir `scripts` dans `package.json`) ; le point d'entrée compilé est `dist/main`.
- **Niveau 3** : doc Dockerfile reference (lien dans les Ressources du cours) — cherchez `RUN`, `EXPOSE`, `CMD` ; et `package.json` pour les scripts.

</details>

**Étape A3.2** — Construisez et lancez sur `excuses-net` :

```bash
docker build -t excuses:local .
docker run --rm -d --name excuses --network excuses-net \
  -e DATABASE_URL="postgres://postgres:<mdp>@db:5432/excuses" \
  -p 3000:3000 excuses:local
```

**Étape A3.3** — Testez : `curl localhost:3000/health`, `/version`, `/excuses/random`.

> 🔮 **Prédisez avant de lancer** : si `DATABASE_URL` contient `localhost`, l'appli conteneurisée répondra-t-elle ? pourquoi ?
> ✅ **Vérification** : les trois routes répondent. **Palier** : tag `s1-ch3-dockerfile` de la branche `reference`.

**Piège classique** : `localhost` dans le conteneur = le conteneur lui-même. Il faut `db` (le nom du conteneur sur `excuses-net`). Si `/health` ne répond pas : `docker logs excuses`.

**Test du cache** : modifiez une ligne de `README.md`, rebuild — `npm ci` doit être en cache (instantané). Si vous avez mis `COPY . .` avant `npm ci`, tout se réinstalle : corrigez l'ordre.

### A4 — L'image multi-étapes (Chapitre 4)

📄 `Dockerfile` + 📄 `.dockerignore` (à créer)

**Étape A4.1** — Mesurez d'abord : `docker images excuses` — notez la taille de l'image naïve.

**Étape A4.2** — Réécrivez le Dockerfile en **deux étapes** : une `AS build` qui installe tout et compile, une étape finale qui ne garde que les deps de prod + `dist/`. La structure est expliquée sur la slide (multi-étapes) et dans la doc « Multi-stage builds ».

**Étape A4.3** — Créez `.dockerignore`. **Question d'abord** : qu'est-ce qui ne devrait pas partir dans l'image de *cette* application ? Réfléchissez-y avant de lister.

**Étape A4.4** — Rebuild, re-mesurez : `docker images` + `docker history excuses`.

**Étape A4.5** — Vérifiez que ça tourne toujours (`/health` ok) et que le conteneur n'est pas root : `docker exec excuses whoami` → `node`.

> 🔮 **Prédisez avant de lancer** : quelle taille fera l'image finale ? pourquoi `npm ci --omit=dev` plutôt que `npm ci` ?
> ✅ **Vérification** : image allégée, `/health` ok, `whoami` = `node`. **Palier** : tag `s1-ch4-multi-stage`.

**Indices** (si bloqué) :
- **Niveau 1** : deux `FROM` — le premier `AS build` fait tout le travail, le second ne garde que le résultat.
- **Niveau 2** : `COPY --from=build /app/dist ./dist` récupère le code compilé ; `USER node` avant le `CMD` ; `npm ci --omit=dev` n'installe que les deps de prod.
- **Niveau 3** : doc « Multi-stage builds » (Ressources) ; pour `.dockerignore`, listez ce qui est lourd ou sensible (`node_modules`, `dist`, `.git`, `.env`, `coverage`…) et ce que le build régénère.

### A5 — Publier et mettre en ligne à la main (Chapitre 5)

📄 `Dockerfile` (ajout `ARG`/`ENV`/`LABEL`) — et vos comptes.

**Étape A5.1** — **GitHub PAT** : GitHub → Settings → Developer settings → Personal access tokens → Tokens (classic) → cochez `write:packages` (+ `read:packages`) → générez. **Gardez-le secret, ne le commitez jamais.**

**Étape A5.2** — **GIT_SHA au build** : ajoutez au Dockerfile les lignes qui rendent l'image traçable — **dans l'étape finale, juste après `COPY --from=build`** (un `ENV` dans l'étape build n'atteindrait pas l'image finale ; et une valeur qui change à chaque build, placée avant `npm ci`, casserait le cache de cette couche — chapitre 3). Les placeholders `<vous>`/`<dépôt>` sont à remplacer par l'URL de **votre** dépôt **avant le premier push** (sinon en S2 le workflow sera refusé au push) ; le mécanisme est sur la slide du chapitre :

```dockerfile
ARG GIT_SHA
ARG BUILD_DATE
ENV GIT_SHA=${GIT_SHA}
ENV BUILD_DATE=${BUILD_DATE}
LABEL org.opencontainers.image.source="https://github.com/<vous>/<dépôt>"
```

Puis construisez en passant les valeurs : `docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) --build-arg BUILD_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ) -t excuses:sha .`

**Étape A5.3** — **Push GHCR** : `docker login ghcr.io` (PAT via `--password-stdin`), `docker tag` vers `ghcr.io/<vous>/excuses-as-a-service:<sha>`, `docker push`.

**Étape A5.4** — **Paquet public** : GitHub → Packages → votre paquet → Package settings → **Change visibility → public**.

**Étape A5.5** — **Neon** : créez un projet (connexion GitHub), copiez la `DATABASE_URL` (`?sslmode=require` à la fin).

**Étape A5.6** — **Render** : New → Web Service → **Existing Image** → URL `ghcr.io/<vous>/excuses-as-a-service:<sha>`, plan **Free**, ajoutez `DATABASE_URL` en variable d'environnement.

**Étape A5.7** — Vérifiez : `https://<votre-service>.onrender.com/health` → ok, `/version` → votre sha.

> 🔮 **Prédisez avant de lancer** : pourquoi `docker push` échoue si le nom contient une majuscule ? pourquoi Render refuse une image privée ?
> ✅ **Vérification** : l'URL publique répond `/health` ok et `/version` affiche le sha. **Palier** : tag `s1-ch5-manual-release`.

> ⚠️ **À vérifier au test à blanc** (gestes d'interface non vérifiés en direct) : le formulaire exact « Existing Image » de Render, l'emplacement du réglage de visibilité du paquet GHCR, et le parcours d'inscription Neon/Render (délai e-mail, carte demandée ou non). En cas de doute, la doc officielle liée dans les Ressources du cours fait foi.

**Indices** (si bloqué) :
- **Niveau 1** : GHCR exige des **minuscules** ; le paquet naît **privé**.
- **Niveau 2** : `docker tag excuses:sha ghcr.io/<vous>/excuses-as-a-service:<sha>` — le nom complet est obligatoire.
- **Niveau 3** : docs « GitHub Packages — Container registry » (Ressources) pour login/push ; « Render — deploy an image » pour le service.

> ⚠️ **Instance Render gratuite** : sommeil après ~15 min — le premier `/health` peut mettre ≈ 1 min. Réessayez.

---

## Partie B — Sous le capot (à la maison, ≈ 45 min)

Répondez à ces questions **par écrit** dans `REPONSES.md` à la racine de votre dépôt (créez-le). Ce sont des questions de compréhension : relisez votre Dockerfile, `.dockerignore`, `docker history`, et la doc si besoin.

1. **Couches et cache** : votre Dockerfile a 5-6 instructions. Nommez celles qui changent rarement (donc qui devraient être en cache) et celles qui changent à chaque commit. Pourquoi `COPY package*.json` avant `COPY . .` ?
2. **`.dockerignore`** : que se passerait-il si vous le supprimiez ? Quels fichiers retomberaient dans l'image (pensez à `.env`, `node_modules`, `dist`) ?
3. **Image vs conteneur** : vous avez construit une image `excuses` et lancé des conteneurs `excuses`. Quelle est la différence ? que devient un conteneur arrêté ?
4. **`npm ci` vs `npm install`** : pourquoi `npm ci` dans le Dockerfile ? qu'est-ce que `package-lock.json` garantit que `package.json` seul ne garantit pas ?
5. **La taille** : pourquoi une image de 400 Mo est un problème en production (pensez à `docker push` vers GHCR et au téléchargement par Render) ?
6. **`localhost`** : pourquoi `localhost` dans `DATABASE_URL` échoue dans le conteneur mais marche en local ? que faut-il à la place ?

> ✅ **Vérification** : `REPONSES.md` commité et poussé sur votre dépôt. **Palier** : questions orales en début de S2.

---

## Pour aller plus loin (facultatif)

- **`docker compose`** : remplacez vos deux `docker run` par un `compose.yaml` (services `app` + `db` sur `excuses-net`). Doc : https://docs.docker.com/compose/
- **Vérifier l'utilisateur** : confirmez que le conteneur tourne en `node` (`docker exec excuses whoami`) — et essayez de comprendre ce qui se passerait en `root`.
- **`docker history`** : comparez les couches de votre image finale ; identifiez ce que `npm ci --omit=dev` a retiré.
- **Aller plus loin sur GHCR** : explorez les versions (`:latest` vs `:<sha>`).

---

## Critères de réussite (socle)

- [ ] Dépôt public créé depuis le modèle, `package.json` et `package-lock.json` repérés et leur rôle compris
- [ ] Réseau `excuses-net` + conteneur `db` (Postgres) opérationnels, vérifiés par un second conteneur (`select 1`)
- [ ] `Dockerfile` écrit, image construite, appli conteneurisée répond (`/health`, `/version`, `/excuses/random`)
- [ ] `DATABASE_URL` utilise `db:5432` (pas `localhost`) dans le conteneur
- [ ] `.dockerignore` présent, image multi-étapes allégée
- [ ] LABEL source pointant vers votre dépôt, posé avant le premier push
- [ ] Image poussée sur GHCR, paquet public
- [ ] Service Render « Existing image » déployé, `DATABASE_URL` Neon (`sslmode=require`)
- [ ] URL publique : `/health` ok, `/version` affiche le sha

---

## Dépannage rapide

| Symptôme | Cause probable | Solution |
|---|---|---|
| `docker ps` ne montre pas `db` | conteneur arrêté ou jamais lancé | `docker ps -a`, `docker logs db`, relancez `docker run` |
| `psql` ne joint pas `db` | mauvais réseau ou mauvais nom | `--network excuses-net` + adresse `db:5432` (pas `localhost`) |
| `ECONNREFUSED` dans `docker logs excuses` | `localhost` dans le conteneur | utilisez `db:5432` |
| `port is already allocated` | port déjà pris | changez `-p 5433:5432` ou arrêtez l'autre conteneur |
| Image énorme | pas de multi-étapes / `.dockerignore` | étape A4 |
| `denied` / `invalid reference format` sur push | majuscule dans le nom | minuscules uniquement |
| Render ne peut pas tirer l'image | paquet privé | Package settings → public |
| `/health` lent au premier appel | instance gratuite endormie | réessayez après ≈ 1 min |
| En S2, `docker push` du workflow refusé (`denied`) malgré `packages: write` | LABEL absent, faux, ou ajouté après le premier push | corrigez le LABEL ; pour un paquet déjà publié : Package settings → Manage Actions access → Add Repository (Write) |
