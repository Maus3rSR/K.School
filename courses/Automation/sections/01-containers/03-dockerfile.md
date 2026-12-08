---
layout: chapter
transition: slide-left | slide-right
number: 03
duration: 45 min
---

# Le Dockerfile

- Écrire le Dockerfile d'une application : image de base, dépendances, code, démarrage
- Comprendre pourquoi l'ordre des instructions pilote le cache
- Faire tourner l'application dans un conteneur, connectée à sa base sur le réseau Docker

<!--
Durée (45 min) = slides (≈ 12 min) + démo flash (≈ 5 min : localhost → ECONNREFUSED, cache cassé) + « À vous » A3 (≈ 28 min : transposer à l'appli).
Tag de rattrapage : s1-ch3-dockerfile.
DIVERSITÉ : les slides montrent hello.js puis un serveur express ; l'étudiant transpose au Dockerfile de l'appli (avec son étape de build).
-->

---
transition: slide-up | slide-down
objective: 1
---

# Décrire l'environnement dans un fichier

<v-click>

On sait lancer Postgres en conteneur. Maintenant : **containeriser l'application elle-même**, c'est-à-dire emporter Node, les dépendances et le code dans une image.

</v-click>

<v-click>

Le **Dockerfile** est la recette : une liste d'instructions lues de haut en bas, chaque ligne produisant une **couche** de l'image.

</v-click>

<v-click>

L'image obtenue contient **tout ce qu'il faut** pour démarrer : plus rien à installer, nulle part.

</v-click>

<!--
Accroche : la promesse du cours. « Ça marche partout » commence par « tout est dans l'image ».
-->

---
transition: slide-up | slide-down
objective: 1
---

# `hello.js` : le cas le plus simple

```js
const http = require('http');

http.createServer((req, res) => {
  res.end('Hello depuis un conteneur !');
}).listen(3000);
```

<v-click>

```dockerfile
FROM node:24-alpine
COPY hello.js .
EXPOSE 3000
CMD ["node", "hello.js"]
```

</v-click>

<v-click>

`docker build -t hello .` puis `docker run -p 3000:3000 hello` → `localhost:3000` répond. **Quatre instructions**, aucune dépendance à installer : Node pur suffit.

</v-click>

<!--
DIVERSITÉ : exemple minimal vérifié pour de vrai (image 172 Mo, répond « Hello depuis un conteneur ! »).
-->

---
transition: slide-up | slide-down
objective: 1
---

# Un cran au-dessus : une dépendance

```js
const express = require('express');
const app = express();

app.get('/', (req, res) => {
  res.send('Hello depuis express, dans un conteneur !');
});

app.listen(8080);
```

<v-click>

Express n'est **pas** dans Node : il faut l'installer. Le projet a alors un `package.json` + un `package-lock.json`… et un Dockerfile qui les utilise.

</v-click>

<v-click>

C'est **exactement** la situation de l'application Excuses-as-a-Service, avec une étape de compilation en plus.

</v-click>

<!--
Le passage de hello.js (0 dep) à express (1 dep) motive package.json/package-lock.json/npm ci, sans montrer encore le Dockerfile de l'appli.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 1
---

# Le Dockerfile, ligne par ligne

::left::

```dockerfile {all|1-2|3-4|5-6|7}
FROM node:24-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
EXPOSE 8080
CMD ["node", "server.js"]
```

::right::

<div v-click="1">

`FROM` : **partir d'une image existante**. `node:24-alpine` = Node 24 sur Alpine. `WORKDIR` fixe le dossier de travail.

</div>

<div v-click="2">

`COPY package*.json` + `RUN npm ci` : copier **seulement** les fichiers de dépendances et les installer **strictement** depuis le lockfile.

</div>

<div v-click="3">

`COPY . .` : le reste du code source ; `EXPOSE` documente le port.

</div>

<div v-click="4">

`CMD` : la commande lancée au démarrage du conteneur.

</div>

<!--
L'exemple est server.js (express), PAS l'appli : l'étudiant devra transposer + ajouter l'étape de build.
L'ordre COPY deps → npm ci → COPY code est la clé du cache (slide suivante).
-->

---
transition: slide-up | slide-down
objective: 1
---

# `npm ci` : l'install reproductible

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'npm ci', out: 'added 68 packages, and audited 69 packages in 1s' },
    { cmd: 'npm ci', out: 'npm error `npm ci` can only install packages when your package.json and package-lock.json are in sync. Please update your lock file with `npm install` before continuing.' }
  ]"
/>

<v-click>

`npm ci` installe **exactement** ce que dit `package-lock.json`, comme un `deno.lock`. Si `package.json` et le lock divergent, il **refuse** (erreur réelle ci-dessus).

</v-click>

<v-click>

`npm install`, lui, **modifie** le lockfile : deux machines peuvent finir avec des versions différentes. En image, on veut le contraire.

</v-click>

<!--
Sorties réelles (express-demo). Analogie corrigée : le lock = deno.lock, pas « deno task ».
Le package-lock.json fige les versions : c'est pour ça que COPY package*.json vient avant le code.
-->

---
transition: slide-up | slide-down
objective: 2
---

# L'ordre des instructions = le cache

<script setup>
import cacheSteps, { layerStacks } from '/references/dockerfile-cache'
</script>

<LayerStacks
  :stacks="layerStacks"
  :steps="cacheSteps"
  time-label="build"
/>

<v-click>

Docker **met en cache chaque couche** : ce qui change rarement en haut, ce qui change souvent en bas. La preuve, en sortie réelle, à la slide suivante.

</v-click>

<!--
Démontre <LayerStacks> : 6 clics — deux ordres du même Dockerfile ; au rebuild, les couches touchées et tout ce qui est dessous passent en « reconstruit » et le chrono de build le montre (≈ 45 s à droite vs < 1 s à gauche).
Choix de synchro : la légende du composant narre chaque étape ; un seul v-click final garde la règle + le renvoi vers la preuve réelle (« CACHED ou rebuild complet », slide suivante — concept animé vs sortie --progress=plain, pas un doublon).
Concept ici, preuve en sortie réelle juste après : ne pas mélanger les deux registres.
-->

---
transition: slide-up | slide-down
objective: 2
---

# La preuve : `CACHED` ou rebuild complet

<div class="grid grid-cols-2 gap-4">

<div>

**Ordre correct** : on modifie `server.js`, puis on reconstruit :

<Terminal
  title="--progress=plain" prompt="" :clicks="true"
  :lines="[
    { out: '#8 CACHED\n#9 [4/5] RUN npm ci\n#9 CACHED' }
  ]"
/>

</div>

<div>

**Ordre cassé** (`COPY . .` avant `npm ci`), même modification :

<Terminal
  title="--progress=plain" prompt="" :clicks="true"
  :lines="[
    { out: '#9 [5/5] RUN npm ci\n#9 2.852 added 68 packages, and audited 69 packages in 2s\n#9 DONE 3.0s' }
  ]"
/>

</div>

</div>

<v-click>

À gauche, `npm ci` est **CACHED** malgré la modif du code : les dépendances n'ont pas changé. À droite, `COPY . .` a tout invalidé → `npm ci` **rejoue** (3 s ici, ~12 s sur l'appli).

</v-click>

<!--
Sorties réelles capturées (express-demo, --progress=plain). Durées réelles.
Démo flash : montrer le Dockerfile, inverser les COPY, rebuild → npm ci réexécuté, puis remettre dans l'ordre.
-->

---
transition: slide-up | slide-down
objective: 3
---

# `localhost` dans un conteneur

<script setup>
import { excusesNet } from '/references/network-containers'
</script>

<div class="grid grid-cols-[minmax(0,3fr)_minmax(0,2fr)] gap-6 items-start">

<NetworkMap
  :steps="excusesNet"
  :nodes="{
    left: { name: 'excuses', sub: 'l’appli' },
    right: { name: 'db', sub: 'PostgreSQL', port: ':5432' }
  }"
  network="excuses-net"
  zone-label="réseau"
  host-label="Machine hôte"
  aria-label="Machine hôte avec les conteneurs excuses et db sur le réseau excuses-net"
/>

<div>

<Terminal
  title="docker logs excuses" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'docker logs excuses' },
    { out: 'ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...\nAggregateError [ECONNREFUSED]:' }
  ]"
/>

<v-click>

`localhost` dans un conteneur = **le conteneur lui-même** : `db:5432` par son nom, sur `excuses-net`. **La panne la plus fameuse de Docker.**

</v-click>

</div>

</div>

<!--
Démontre <NetworkMap> (5 clics) : sans réseau (ENOTFOUND db), excuses-net créé, localhost → ECONNREFUSED avec le paquet qui rebondit sur excuses lui-même, puis db:5432 joint par son nom.
Choix de synchro : la légende du composant narre chaque étape ; le Terminal docker logs (sortie réelle) et le v-click final complètent — le texte de conclusion arrive après la preuve, pas en doublon des messages.
Sortie réelle (docker logs du conteneur avec DATABASE_URL=localhost). Démo flash : run avec localhost → ECONNREFUSED, puis correction vers db.
-->

---
layout: statement
transition: slide-up | slide-down
---

# À vous : l'application dans un conteneur

<Exercise
  title="Excuses-as-a-Service : Dockerfile"
  duration="28 min" level="guidé"
  :criteria="[
    'Dockerfile écrit : deps installées, code copié, build lancé, port exposé, bon CMD',
    'Image excuses construite, conteneur lancé sur excuses-net',
    'DATABASE_URL pointe sur db:5432 (pas localhost) → /health ok, /version, /excuses/random',
    'Cache vérifié : rebuild après modif de code = npm ci en cache'
  ]"
  :hints="[
    'Prédyez avant de lancer : que va afficher docker logs excuses si DATABASE_URL contient localhost ?',
    'Parti du squelette à trous : il manque l’étape de build et le bon CMD. Cherchez les scripts dans package.json',
    'docker logs excuses montre l’erreur ; relisez la slide « localhost dans un conteneur »',
    'Testez le cache : modifiez un commentaire dans src/, rebuild, regardez si npm ci est réexécuté'
  ]">

**Où reprendre** : ouvrez `exercices/automation/01-containerize/README.md`, section « A3 — Le Dockerfile de l'application ». Point de départ : Postgres `db` qui tourne sur `excuses-net` (étape A2) ; le `Dockerfile` part d'un squelette à trous fourni dans la section.

**Consigne** : écrivez le `Dockerfile` de l'application à partir du squelette. Il manque l'étape de build et le bon `CMD` : voyez `package.json`. Construisez l'image, puis lancez-la sur `excuses-net` avec la bonne `DATABASE_URL`. Faites répondre `/health`, `/version` et `/excuses/random`.

**Point de contrôle** : l'appli conteneurisée répond sur `localhost:3000`. Palier de rattrapage : tag `s1-ch3-dockerfile` de la branche `reference`.

</Exercise>

<!--
Renvoie à l'étape A3 : transposition du pattern server.js à l'appli (étape build + dist/main en plus).
C'est l'étape la plus longue de la séance : le Dockerfile + l'erreur localhost + le cache.
-->
