---
layout: chapter
transition: slide-left | slide-right
number: 04
duration: 30 min
---

# L'image multi-étapes

- Comprendre ce qui alourdit une image : compilation, dépendances de développement, cache
- Écrire un Dockerfile multi-étapes : une étape de build, puis ne garder que le runtime
- Alléger le contexte de build en excluant fichiers et secrets inutiles

<!--
Durée (30 min) = slides (≈ 8 min) + démo flash docker images avant/après (≈ 3 min) + « À vous » A4 (≈ 19 min).
Tag de rattrapage : s1-ch4-multi-stage.
-->

---
layout: fact
transition: slide-up | slide-down
objective: 1
---

# La douleur : la taille de l'image

<Stat label="Image naïve (étape 3)" value="396 Mo" />

<Stat label="… avec node_modules dans le contexte" value="573 Mo" />

<Stat label="Après multi-étapes" value="269 Mo" />

<v-click>

… et ce n'est qu'une application de ce size : sur un projet réel, l'image naïve dépasse facilement le giga-octet.

</v-click>

<v-click>

L'image finale embarque le code compilé, les **dépendances de prod**… et tout le reste : compilateur TypeScript, outillage de build, dépendances de dev, cache npm.

</v-click>

<!--
Chiffres réels mesurés sur l'appli (contextes propres). Le « >1 Go » est la variante avec node_modules, à confirmer au test à blanc.
Pourquoi la taille compte : push GHCR, téléchargement Render, surface d'attaque (slides suivantes).
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# Multi-étapes : deux FROM

::left::

```mermaid {scale: 0.85}
flowchart TD
    subgraph build["Étape build (jetable)"]
        B1["node:24-alpine"] --> B2["npm ci complet"] --> B3["npm run build → dist/"]
    end
    subgraph run["Étape runtime (l'image finale)"]
        R1["node:24-alpine"] --> R2["npm ci --omit=dev"] --> R3["dist/ copié"]
    end
    B3 -.->|"COPY --from=build"| R3
```

::right::

<div v-click="1">

On nomme la première étape `AS build` : elle installe **tout** (devDeps comprises) et compile, puis elle est **jetée**.

</div>

<div v-click="2">

La deuxième `FROM` repart d'une base propre : on n'y installe que les **deps de prod** (`--omit=dev`) et on copie `dist/` depuis l'étape build.

</div>

<div v-click="3">

L'image finale = base + deps prod + `dist/` : le compilateur et les outils de build n'y figurent plus.

</div>

<!--
Le schéma est la clé : l'étape build n'apparaît JAMAIS dans l'image finale, seules ses sorties (dist/) sont copiées.
-->

---
transition: slide-up | slide-down
objective: 2
---

# `hello.ts` : la même idée en miniature

```ts
const message: string = 'Hello depuis TypeScript';
console.log(message);
```

<v-click>

```dockerfile
FROM node:24-alpine AS build
WORKDIR /app
RUN npm install -g typescript
COPY hello.ts .
RUN tsc hello.ts --outDir dist

FROM node:24-alpine
WORKDIR /app
COPY --from=build /app/dist ./dist
CMD ["node", "dist/hello.js"]
```

</v-click>

<v-click>

L'étape build compile TypeScript → JavaScript ; l'étape finale ne garde que le `.js` produit. **Identique** à ce qu'on va faire sur l'appli.

</v-click>

<!--
DIVERSITÉ : slides = hello.ts + tsc, pratique = l'appli NestJS (npm run build → dist/).
Dockerfile vérifié pour de vrai (build + run → « Hello depuis TypeScript, compilé en multi-étapes ! »).
Le hello.ts n'est pas donné à l'étudiant : exemple de démonstration seulement.
-->

---
transition: slide-up | slide-down
objective: 3
---

# `.dockerignore` : le contexte allégé

```text
node_modules
.git
```

<v-click>

`docker build` envoie **tout le dossier** au démon comme *contexte*, y compris `node_modules`, `dist`, `.git`, et pire : `.env` avec ses secrets.

</v-click>

<v-click>

`.dockerignore` exclut ces chemins du contexte : build plus rapide, image plus propre, **secrets qui ne partent pas dans l'image**.

</v-click>

<v-click>

**Question** : qu'est-ce qui ne devrait pas partir dans l'image de *votre* application ? (`dist`, `.env`, `coverage`…)

</v-click>

<!--
La slide montre le principe sur 2 exemples, pas la liste complète : l'étudiant choisit les entrées pour l'appli (question guidée).
Sans .dockerignore, COPY . . ramasserait node_modules (des centaines de Mo) et un éventuel .env.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 1
---

# `docker history` : voir les couches

::left::

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'docker history excuses-ch4', out: 'SIZE       CREATED BY\n31kB      COPY /app/dist ./dist\n96.4MB    RUN npm ci --omit=dev\n351kB     COPY package*.json' }
  ]"
/>

::right::

<div v-click="1">

Chaque instruction du Dockerfile = une **couche**. `docker history` les liste avec leur taille.

</div>

<div v-click="2">

L'image naïve garde `npm ci` **complet** (devDeps : Jest, ESLint, TypeScript…) ; la multi-étapes ne garde que `--omit=dev`, d'où l'écart de taille.

</div>

<div v-click="3">

`USER node` : le conteneur tourne en utilisateur non-root (principe du moindre privilège), ce qu'on vérifie avec `docker exec excuses whoami` → `node`.

</div>

<!--
Sortie réelle (docker history excuses-ch4). whoami→node vérifié sur une exécution réelle.
Démo flash : docker images avant/après + docker history + docker exec whoami.
-->

---
transition: slide-up | slide-down
---

# Panorama : les commandes Docker

<script setup>
import dockerCommands from '/references/docker-commands'
</script>

<Panorama :items="dockerCommands" doc="https://docs.docker.com/reference/cli/docker/" at="s1-ch4" />

<!--
Survol de 30 s, pas d'explication : montrer ce qui a été vu (badges « vu ») et où trouver le reste.
Pendant le « À vous », les apprenants peuvent revenir ici comme aide-mémoire.
-->

---
layout: statement
transition: slide-up | slide-down
---

# À vous : l'image allégée

<Exercise
  title="Excuses-as-a-Service : multi-étapes"
  duration="19 min" level="guidé"
  :criteria="[
    'Dockerfile réécrit en 2 étapes (build puis runtime)',
    '.dockerignore créé avec les bonnes exclusions pour cette appli',
    'docker images : taille avant/après mesurée et notée',
    'Image runtime répond toujours (/health ok) et tourne en node (docker exec whoami)'
  ]"
  :hints="[
    'Prédisez avant de lancer : quelle taille fera l’image finale ?',
    'La structure : FROM … AS build → npm ci + build ; FROM propre → npm ci --omit=dev + COPY --from=build dist',
    'Pour .dockerignore : qu’est-ce qui ne doit pas partir dans l’image ? (dist, .env, coverage, node_modules…)',
    'docker exec <conteneur> whoami doit afficher node, pas root'
  ]">

**Où reprendre** : ouvrez `exercices/automation/01-containerize/README.md`, section « A4 — L'image multi-étapes ». Point de départ : votre `Dockerfile` mono-étape de l'étape A3 ; en cas de blocage, tag `s1-ch3-dockerfile` de la branche `reference`.

**Consigne** : transformez votre Dockerfile en multi-étapes, créez un `.dockerignore` adapté à cette application, reconstruisez et comparez les tailles (`docker images`, `docker history`). Vérifiez que l'appli répond toujours et tourne en `node`.

**Point de contrôle** : image allégée qui répond sur `localhost:3000`. Palier de rattrapage : tag `s1-ch4-multi-stage`.

</Exercise>

<!--
Renvoie à l'étape A4. .dockerignore : l'étudiant choisit les entrées (indices niveau 2/3 donnent la piste, pas la liste).
-->
