---
layout: chapter
transition: slide-left | slide-right
number: 03
duration: 37 min
---

# Construire et publier depuis la CI

- Publier une image de conteneur depuis la CI
- Comprendre les droits du jeton automatique et des permissions
- Choisir un tag traçable plutôt qu'une étiquette mobile

<!--
Durée (37 min) = slides (≈ 12 min) + démo flash (≈ 5 min : job image, tag latest vs sha, paquet GHCR) + « À vous » A3 (≈ 20 min).
Le job image n'attend que les tests verts (needs:) et ne tourne que sur push main (if:).
Node absent des postes : docker build/push s'exécutent dans le runner (Docker préinstallé sur ubuntu-latest).
-->

---
transition: slide-up | slide-down
objective: 1
---

# Le build, encore une fois

<v-click>

La S1 a appris à construire l'image **à la main** : `docker build` → `tag` → `push`. Huit gestes, dont celui-ci.

</v-click>

<v-click>

La CI sait déjà faire `npm run build`. Pourquoi pas `docker build` ? Parce que le runner a **Docker préinstallé**. Il construit et pousse l'image exactement comme vous, sans que votre poste intervienne.

</v-click>

<v-click>

Un job `image` s'ajoute après `test` : **`needs: test`**. Il attend la fin de `test` et ne démarre que si les tests passent : pas de test vert, pas d'image.

</v-click>

<v-click>

Et **`if: github.event_name == 'push'`** : on ne publie une image que sur `main`, jamais sur une PR. Sinon, chaque proposition de changement remplirait le registre de brouillons.

</v-click>

<!--
needs: = ordre et condition (le job attend ET exige le succès du précédent) ;
if: = filtre d'événement (push main seulement). Deux mécanismes différents, tous deux nouveaux.
-->

---
transition: slide-up | slide-down
objective: 1
---

# PR ou push : quels jobs tournent ?

<script setup>
import { jobRunCi } from '/references/pipeline-jobs'
</script>

<JobRun
  :groups="jobRunCi.groups"
  :effects="jobRunCi.effects"
  :steps="jobRunCi.steps"
/>

<!--
Démontre <JobRun> : 5 clics — test puis image ; needs: fait attendre, if: push fait ignorer image sur une PR et la fait tourner sur un push. Les panneaux PR et GHCR montrent ce qui est touché à chaque étape.
Elle illustre needs: et if: tout juste énoncés dans « Le build, encore une fois » ; le panneau GHCR utilise des libellés génériques, les tags sha-… ne sont introduits que par les slides suivantes.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# S'authentifier auprès de GHCR

::left::

```yaml
image:
  needs: test
  if: github.event_name == 'push'
  runs-on: ubuntu-latest
  permissions:
    contents: read
    packages: write
  steps:
    - uses: actions/checkout@v5
    - name: Login to GHCR
      run: |
        echo "${{ secrets.GITHUB_TOKEN }}" \
          | docker login ghcr.io \
            -u "${{ github.actor }}" --password-stdin
```

<v-click>

**`GITHUB_TOKEN`** : un jeton que GitHub fournit **automatiquement** à chaque workflow. Pas de PAT à créer, pas de secret à configurer.

</v-click>

::right::

<v-click>

**`permissions: packages: write`** : le droit de **pousser** une image vers GHCR. Sans lui, le token est en lecture seule et `docker push` est refusé.

</v-click>

<v-click>

`--password-stdin` : le mot de passe arrive par l'entrée standard, **jamais en argument**, donc il n'apparaît ni dans `ps` ni dans les logs.

</v-click>

<v-click>

C'est la même commande `docker login` qu'en S1, sauf que le mot de passe est un jeton éphémère du run.

</v-click>

<!--
GITHUB_TOKEN = le secret le plus simple : fourni par GitHub, scopé au dépôt, expire avec le run.
permissions: packages:write = le droit minimal pour pousser sur GHCR (règle du cours : secrets GitHub).
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 3
---

# `latest`… ou `sha-…` ?

::left::

```yaml
- name: Build and push
  run: |
    IMAGE="ghcr.io/${GITHUB_REPOSITORY_OWNER,,}
    /excuses-as-a-service"
    
    docker build -t "${IMAGE}:latest" .
    docker push "${IMAGE}:latest"
```

<v-click>

**`latest`** : une étiquette **mobile**, que chaque build déplace sur la nouvelle image. Dans un mois, impossible de savoir quelle image tourne : `latest` d'hier ou d'aujourd'hui ?

</v-click>

::right::

```yaml
TAG="sha-${GITHUB_SHA:0:7}"
docker build \
  --build-arg GIT_SHA="${GITHUB_SHA:0:7}" \
  -t "${IMAGE}:${TAG}" .
docker push "${IMAGE}:${TAG}"
```

<v-click>

**`sha-…`** : une étiquette **figée**. `sha-1a2b3c4` correspond au commit `1a2b3c4`. Chaque image est **traçable** jusqu'au commit qui l'a produite.

</v-click>

<v-click>

`GITHUB_SHA` = le sha du commit déclencheur ; `${GITHUB_SHA:0:7}` = les 7 premiers caractères, le même format que `git rev-parse --short HEAD` en S1.

</v-click>

<v-click>

**Retour arrière = repointer sur un ancien `sha-…`** : l'image est toujours là, figée.

</v-click>

<!--
DIVERSITÉ : la slide montre latest (le cas le plus simple) ; la consigne demande sha-… (l'artefact utile).
GIT_SHA en build-arg → ENV dans l'image → /version l'affiche : la chaîne commit→image→version est vérifiable.
-->

---
transition: slide-up | slide-down
objective: 3
---

# `latest` bouge, `sha-…` reste

<script setup>
import { tagsCi, tagCatalog } from '/references/image-tags'
</script>

<TagShelf
  :steps="tagsCi"
  :catalog="tagCatalog"
  :slots="4"
  shelf-label="GHCR : les images publiées"
  latest-label="latest"
/>

<!--
Démontre <TagShelf> : 2 clics — l'étiquette latest (ambre) se décolle de l'ancienne image et se recolle sur la nouvelle à chaque build, pendant que sha-… reste figé. Pas de pointeur prod : le CD arrive au chapitre 4 (prod=null dans les données → la puce ne s'affiche pas).
Le message d'intro est adapté (pas de mention de Render, pas encore introduit).
-->

---
transition: slide-up | slide-down
objective: 1
---

# Le paquet GHCR, encore une fois

<v-click>

Le job `image` reproduit **exactement** le geste manuel de la S1 ch5 : `docker login` → `docker build` (avec `GIT_SHA`/`BUILD_DATE`) → `docker push` vers `ghcr.io/<owner>/excuses-as-a-service:<tag>`.

</v-click>

<v-click>

Le paquet est **le même** qu'en S1 : déjà public, et lié à votre dépôt par le LABEL de la S1, donc la CI hérite du droit d'y pousser. Elle ajoute juste des tags `sha-…` à chaque merge sur `main`.

</v-click>

<v-click>

`GITHUB_REPOSITORY_OWNER` = le propriétaire du dépôt ; `${…,,}` le met en minuscules, car **GHCR exige des minuscules**, comme on l'a vu en S1 avec le nom d'image.

</v-click>

<v-click>

Après le push, l'image est visible dans **Packages** du compte : `ghcr.io/<owner>/excuses-as-a-service` avec ses tags `sha-…`.

</v-click>

<!--
Continuité S1 : même paquet, même image, même contrainte des minuscules. La CI automatise le geste manuel.
Le ${VAR,,} minuscules est un détail réel : les logins GitHub peuvent avoir des majuscules, GHCR non.
-->

---
transition: slide-up | slide-down
---

# À vous : le job `image`

<Exercise
  title="Excuses-as-a-Service : image depuis la CI"
  duration="20 min" level="guidé"
  :criteria="[
    'Job image avec needs: test et if: github.event_name == push',
    'permissions: packages: write sur le job',
    'docker login ghcr.io avec secrets.GITHUB_TOKEN',
    'docker build avec --build-arg GIT_SHA et tag sha-…',
    'docker push du tag sha-… vers ghcr.io/<owner>/excuses-as-a-service'
  ]"
  :hints="[
    'Reprenez les fragments des slides : needs:, if:, permissions:, le bloc docker login',
    'IMAGE=ghcr.io/${GITHUB_REPOSITORY_OWNER,,}/excuses-as-a-service (le ,, met en minuscules)',
    'TAG=sha-${GITHUB_SHA:0:7} : le sha court du commit, comme git rev-parse --short HEAD',
    'docker build --build-arg GIT_SHA=${GITHUB_SHA:0:7} --build-arg BUILD_DATE=$(date -u +%Y-%m-%dT%H:%M:%SZ), avec les mêmes ARG que le Dockerfile de la S1',
    'Poussez sur main : le run test→image doit être vert, le tag sha-… visible dans Packages'
  ]">

**Où reprendre** : ouvrez `exercices/automation/02-pipeline/README.md`, section « A3 — Construire et publier l'image ». Point de départ : `ci.yml` avec le job `test` mergé sur `main` ; en cas de blocage, tag `s2-ch2-ci` de la branche `reference`.

**Consigne** : ajoutez un job `image` à `.github/workflows/ci.yml` : `needs: test`, `if: github.event_name == 'push'`, `permissions: packages: write`, `docker login` avec `secrets.GITHUB_TOKEN`, `docker build` avec `GIT_SHA`/`BUILD_DATE`, `docker push` du tag `sha-…`. Mergez une PR sur `main` : le job doit publier l'image.

**Point de contrôle** : pipeline vert complet (test → image) sur `main` ; tag `sha-…` visible dans Packages ; `/version` de l'image CI affiche le bon sha. Palier de rattrapage : tag `reference` `s2-ch3-image-ci`.

</Exercise>

<!--
Renvoie à l'étape A3.1-A3.2. Le squelette à trous donne needs:/if:/permissions:/docker login ;
l'étudiant écrit le build/push et le tag sha-….
DIVERSITÉ : slide = latest, consigne = sha-…, donc l'étudiant doit choisir le bon tag au lieu de copier.
-->
