---
layout: chapter
transition: slide-left | slide-right
number: 05
duration: 55 min
---

# Publier à la main

- Savoir quelle version exacte de l'application tourne en production
- Publier une image sur GHCR avec un jeton d'accès
- Déployer l'image sur Render, connectée à Neon

<!--
Durée (55 min) = slides (≈ 10 min) + démo flash GHCR/Render (≈ 6 min) + « À vous » A5 (≈ 39 min : PAT, push, paquet public, service Render, DATABASE_URL).
Tag de rattrapage : s1-ch5-manual-release.
C'est le chapitre le plus long : créations de comptes en séance (Neon, Render, PAT).
-->

---
transition: slide-up | slide-down
objective: 2
---

# Le registre : GHCR

<Definition term="Container registry">

Un service qui **stocke et distribue** des images : on y `push` ses images, n'importe quelle machine peut les `pull`.

</Definition>

<v-click>

**GHCR** (GitHub Container Registry) est le registre de GitHub, intégré au dépôt : `ghcr.io/<utilisateur>/<image>`.

</v-click>

<v-click>

Un registre rend l'image **transportable**. Le poste qui l'a construite n'a plus besoin de l'envoyer à la main : elle est disponible partout où on a les droits.

</v-click>

<!--
GHCR = ghcr.io. Le lien avec le dépôt GitHub (LABEL OCI, visibility) est dans les slides suivantes.
-->

---
layout: default
transition: slide-up | slide-down
---

# La chaîne complète

```mermaid
flowchart LR
    DEV["Votre poste<br/>docker build"] -->|"docker push"| GHCR[("GHCR<br/>ghcr.io/…")]
    GHCR -->|"docker pull"| REN["Render<br/>service sur image"]
    REN <-->|"DATABASE_URL"| NEON[("Neon<br/>PostgreSQL")]
    USER["visiteur"] -->|"https"| REN
```

<div class="grid grid-cols-3 gap-4 text-sm mt-4">
  <div><b>1. Construire</b> l'image avec le sha du commit</div>
  <div><b>2. Pousser</b> vers GHCR (authentifié par PAT)</div>
  <div><b>3. Déployer</b> : Render tire l'image, Neon fournit la base</div>
</div>

<!--
LA slide du chapitre : toute la chaîne en une image. La démo flash la parcourt en sens inverse (Render → GHCR → poste).
Ne pas empiler de v-click ici : le schéma est complet, les 3 étapes sont en dessous.
-->

---
transition: slide-up | slide-down
objective: 1
---

# `GIT_SHA` : l'image sait d'où elle vient

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'docker build --build-arg GIT_SHA=$(git rev-parse --short HEAD) -t excuses:sha .' },
    { cmd: 'curl localhost:3000/version', out: '{&quot;commit&quot;:&quot;deadbeef1234&quot;,&quot;builtAt&quot;:&quot;2026-01-15T10:00:00Z&quot;}' }
  ]"
/>

<v-click>

`--build-arg` passe une **variable de build** : `ARG GIT_SHA` dans le Dockerfile → `ENV` → lue par `/version` au runtime.

</v-click>

<v-click>

L'image embarque **sa provenance** : on saura quelle version exacte tourne en prod. C'est indispensable pour déboguer et pour revenir en arrière (S2).

</v-click>

<!--
Le Dockerfile ch5 ajoute ARG GIT_SHA / ARG BUILD_DATE → ENV + LABEL OCI source.
Démo : build avec --build-arg, curl /version affiche le sha.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Le jeton d'accès : PAT GitHub

<v-click>

`docker push` vers GHCR demande une **authentification** : un *Personal Access Token* (PAT), pas le mot de passe GitHub.

</v-click>

<v-click>

Création : GitHub → Settings → Developer settings → Personal access tokens → **Tokens (classic)** → cocher `write:packages` (+ `read:packages`).

</v-click>

<v-click>

⚠️ **Le PAT est un secret** : il se stocke dans un gestionnaire, jamais dans un fichier, jamais commité. La S3 apprendra à détecter les secrets commités (gitleaks).

</v-click>

<!--
Pratique A5 : l'étudiant crée SON PAT en séance. Décrire le chemin GitHub au niveau de la doc officielle.
Ne pas montrer le token à l'écran : --password-stdin évite de le laisser dans l'historique.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# Pousser l'image vers GHCR

::left::

```bash
# S'authentifier (le PAT passe par stdin, pas en argument)
echo $PAT | docker login ghcr.io -u <utilisateur> --password-stdin

# Nommer l'image pour le registre
docker tag excuses:sha \
  ghcr.io/<utilisateur>/excuses-as-a-service:<sha>

# Pousser
docker push ghcr.io/<utilisateur>/excuses-as-a-service:<sha>
```

::right::

<div v-click="1">

`docker login` mémorise l'authentification ; `--password-stdin` évite que le secret apparaisse dans la ligne de commande.

</div>

<div v-click="2">

`docker tag` associe un **nouveau nom** à l'image existante : le nom complet `ghcr.io/user/image:tag` est exigé par le registre.

</div>

<div v-click="3">

`docker push` envoie les couches : seules les nouvelles sont transférées (le cache du registre).

</div>

<!--
Fragments à trous dans l'exercice : <utilisateur> et <sha> sont les placeholders.
Règles GHCR (minuscules, paquet privé par défaut) : slide suivante + démo.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Les règles de GHCR

<v-click>

**Minuscules uniquement** : `ghcr.io/MonUser/…` est refusé (`invalid reference format`). Le nom du dépôt fait foi.

</v-click>

<v-click>

**Privé par défaut** : un paquet GHCR naît privé. Render ne peut pas tirer une image privée sans identifiants → on le passe **public** dans GitHub → Packages → Package settings.

</v-click>

<v-click>

Le `LABEL org.opencontainers.image.source` doit pointer vers **votre** dépôt **avant le premier push** : le paquet hérite alors des droits du dépôt, et la CI de la S2 pourra y pousser. Lié après coup ou vers un autre dépôt → pas d'héritage.

</v-click>

<!--
Démo flash : push avec majuscule → refus ; puis paquet privé → Render KO → passage public → OK.
Ce sont les deux erreurs provoquées du chapitre.
-->

---
transition: slide-up | slide-down
objective: 3
---

# Déployer sur Render, brancher Neon

<Steps
  :clicks="true"
  :items="[
    { title: 'Render → New → Web Service → Existing Image', desc: 'Collez l\'URL ghcr.io/&lt;utilisateur&gt;/excuses-as-a-service:&lt;sha&gt;' },
    { title: 'Plan Free', desc: 'L\'instance gratuite se met en veille après ~15 min sans trafic' },
    { title: 'Variable DATABASE_URL', desc: 'La chaîne Neon postgres://…@….neon.tech/…?sslmode=require (Neon exige SSL)' },
    { title: 'Deploy', desc: 'Render tire l\'image du registre et la lance : il ne construit rien' }
  ]"
/>

<v-click>

Le déploiement = un `docker pull` + `docker run` managés par Render. `DATABASE_URL` vient de **Neon** (Postgres managé).

</v-click>

<v-click>

⚠️ Instance gratuite : **mise en veille après ~15 min**, et le premier appel peut mettre ≈ 1 min à répondre. C'est normal.

</v-click>

<!--
Ne pas inventer les écrans : décrire les gestes (New → Web Service → Existing Image, plan Free, variable d'env).
Le squelette complet est dans l'exercice A5. Ici, on montre le chemin, pas le formulaire.
Doc : render.com/docs/deploying-an-image (Existing Image, credential pour images privées).
-->

---
layout: statement
transition: slide-up | slide-down
---

# La douleur finale

> Combien de commandes avez-vous tapées pour mettre en ligne ?
> **8**, et vous les referez **30 fois par jour**, pour chaque correctif.

<v-click>

C'est exactement le genre de tâche qu'un **pipeline** fait en 3 minutes, sans erreur humaine. Une PR peut même bloquer un changement avant qu'il n'arrive en prod.

</v-click>

<!--
Transition vers la S2 : on a fait à la main ce que GitHub Actions automatisera.
Le « 30 fois par jour » est volontairement exagéré pour marquer la douleur : c'est le propos.
Formuler en note si besoin : la S2 remplace ces 8 commandes par un fichier YAML.
-->

---
layout: statement
transition: slide-up | slide-down
---

# À vous : votre appli est en ligne

<Exercise
  title="Excuses-as-a-Service : release manuelle"
  duration="39 min" level="guidé"
  :criteria="[
    'PAT GitHub créé (write:packages) et utilisé via --password-stdin',
    'LABEL org.opencontainers.image.source pointé vers votre dépôt avant le premier push',
    'Image poussée sur ghcr.io/<utilisateur>/excuses-as-a-service:<sha>',
    'Paquet GHCR passé en public',
    'Service Render « Existing image » déployé, DATABASE_URL Neon (sslmode=require) définie',
    'https://<service>.onrender.com/health → ok et /version affiche le sha'
  ]"
  :hints="[
    'Prédisez avant de lancer : pourquoi le push échoue si le nom contient une majuscule ?',
    'Le PAT se crée dans GitHub → Settings → Developer settings → Tokens (classic) → write:packages',
    'Le LABEL source doit pointer vers VOTRE dépôt et être posé AVANT le premier push, sinon pas d\'héritage des droits',
    'Render refuse une image privée : passez le paquet en public dans Package settings',
    'Instance gratuite : /health peut mettre ≈ 1 min à répondre au premier appel, réessayez'
  ]">

**Où reprendre** : ouvrez `exercices/automation/01-containerize/README.md`, section « A5 — Publier et mettre en ligne à la main ». Point de départ : votre image multi-étapes de l'étape A4 ; en cas de blocage, tag `s1-ch4-multi-stage` de la branche `reference`.

**Consigne** : créez votre PAT, poussez l'image sur GHCR, passez le paquet en public, déployez-la sur Render (service « Existing image », plan Free, `DATABASE_URL` Neon). Vérifiez `/health` et `/version` sur votre URL publique.

**Point de contrôle** : l'appli répond sur `https://<service>.onrender.com`. Palier de rattrapage : tag `s1-ch5-manual-release`.

</Exercise>

<!--
Renvoie à l'étape A5, la plus longue (créations de comptes). Si le compte Render n'est pas prêt, montrer le push GHCR et finir chez soi.
Transition orale vers la S2 dans les notes : ces 8 commandes deviendront un workflow.
-->
