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
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# L'ordre des instructions = le cache

::left::

<div class="flex flex-col gap-2 text-sm">
  <div class="border rounded p-2 bg-green-900/30">① FROM node:24-alpine <span class="opacity-60">: toujours en cache</span></div>
  <div class="border rounded p-2 bg-green-900/30">② COPY package*.json <span class="opacity-60">: change rarement</span></div>
  <div class="border rounded p-2 bg-green-900/30">③ RUN npm ci <span class="opacity-60">: réutilisé tant que ② ne bouge pas</span></div>
  <div class="border rounded p-2 bg-yellow-900/30">④ COPY . . <span class="opacity-60">: change à chaque commit</span></div>
  <div class="border rounded p-2 bg-yellow-900/30">⑤ EXPOSE / CMD</div>
</div>

::right::

<div v-click="1">

Docker **met en cache chaque couche** : si une instruction et tout ce qui la précède n'ont pas changé, elle est réutilisée.

</div>

<div v-click="2">

`COPY package*.json` ne change que quand les dépendances changent → `npm ci` (le plus long) reste en cache.

</div>

<div v-click="3">

Si on mettait `COPY . .` **avant** `npm ci`, chaque modif de code invaliderait l'installation → rebuild complet à chaque fois. **On le prouve à la slide suivante.**

</div>

<!--
Concept seul : la preuve (vraie sortie --progress=plain) est la slide suivante.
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
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 3
---

# `localhost` dans un conteneur

::left::

```mermaid {scale: 0.85}
flowchart TD
    subgraph machine["Votre machine"]
        APP["Conteneur excuses"]
        DB[("Conteneur db")]
    end
    APP -.->|"❌ localhost:5432 = lui-même"| APP
    APP ==>|"✅ db:5432"| DB
```

::right::

<div v-click="1">

Un conteneur a **son propre réseau** : `localhost` y désigne le conteneur, pas la machine ni ses voisins.

</div>

<div v-click="2">

`DATABASE_URL` avec `localhost` dans le conteneur → `ECONNREFUSED` : rien n'écoute sur SON port 5432.

</div>

<div v-click="3">

Sur `excuses-net`, on adresse `db` **par son nom** : `postgres://…@db:5432/excuses`. **La panne la plus fameuse de Docker.**

</div>

<Terminal
  title="docker logs excuses" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'docker logs excuses' },
    { out: 'ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...\nAggregateError [ECONNREFUSED]:' }
  ]"
/>

<!--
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
