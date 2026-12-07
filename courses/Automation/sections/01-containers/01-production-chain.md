---
layout: chapter
transition: slide-left | slide-right
number: 01
duration: 15 min
---

# La chaîne de production

- Décrire le chemin du code jusqu'à la production
- Lancer l'application avec npm
- Distinguer CI, CD et inspection continue

<!--
Accroche : le running gag « ça marche sur ma machine ». L'excuse que l'appli sert est aussi le sujet du cours.
Durée (15 min) = slides (≈ 8 min) + démo flash (≈ 3 min : npm start qui plante, côté formateur) + « À vous » A1 (≈ 4 min).
Node n'est PAS installé chez les étudiants : npm start est une démo formateur, la pratique = dépôt + lecture de package.json.
-->

---
layout: two-cols-header
transition: slide-up | slide-down
objective: 1
---

# « Ça marche sur ma machine »

::left::

<quote>

Ça marche sur ma machine.

</quote>

<v-click>

C'est **l'excuse la plus entendue** des développeurs… et la plus coûteuse. La réponse historique : « alors on livre ta machine ». **C'est de cette idée qu'est né Docker.**

</v-click>

<v-click>

Aujourd'hui, on va changer de méthode : prendre une application qui « marche » et la faire marcher **partout**, puis **toute seule**, puis **sans casser la prod**.

</v-click>

::right::

<img src="/works-on-my-machine.png" class="max-h-105 m-auto object-contain" />

<!--
Moment léger : l'appli sert des excuses de développeur ; celle-ci est la nôtre.
Fil rouge des 3 séances : conteneuriser → pipeline → garde-fous.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 1
---

# Le même code, trois machines

::left::

```mermaid {scale: 0.85}
flowchart TD
    A["Ma machine<br/>Node 24 + Postgres installé"] -->|"npm start"| OK1["✅ Ça marche"]
    B["Le serveur de prod<br/>rien d'installé"] -->|"npm start"| KO1["❌ node: introuvable"]
    C["Le PC d'un collègue<br/>Postgres v14, Node 20"] -->|"npm start"| KO2["❌ migration refuse"]
```

::right::

<div v-click="1">

**Le problème n'est pas le code**, c'est tout ce qu'il faut installer autour : versions de Node, de Postgres, variables d'environnement, dossiers attendus.

</div>

<div v-click="2">

Chaque machine a **son** environnement, et personne ne les a écrits.

</div>

<div v-click="3">

La solution : **décrire l'environnement dans un fichier**… qu'on va construire aujourd'hui.

</div>

<!--
Faire réagir : qui a déjà eu « marche chez moi mais pas chez toi » ?
La démo flash montrera npm start qui plante (formateur a Node, pas les étudiants).
-->

---
transition: slide-up | slide-down
objective: 2
---

# npm : deux commandes suffisent

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'npm ci', out: 'added 656 packages, and audited 657 packages in 30s' },
    { cmd: 'npm start', out: 'Nest application successfully started' }
  ]"
/>

<v-click>

Vous connaissez **`deno task`** : ici, l'équivalent en deux commandes.

</v-click>

<v-click>

- `npm ci` : installe **exactement** les versions du `package-lock.json` (comme un `deno.lock`)
- `npm start` : lance l'application

</v-click>

<v-click>

`package.json` décrit les scripts et les dépendances ; `package-lock.json` fige les versions exactes. On les reverra dans le Dockerfile.

</v-click>

<!--
Sorties réelles (npm ci sur l'appli : 656 packages ; npm start : Nest started).
Node n'est pas chez les étudiants : c'est une démo formateur, ils lisent package.json à la place.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Et quand la base manque…

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'DATABASE_URL=&quot;postgres://…@localhost:5432/excuses&quot; npm start' },
    { out: 'ERROR [TypeOrmModule] Unable to connect to the database. Retrying (1)...\nError: connect ECONNREFUSED 127.0.0.1:5432\nERROR [TypeOrmModule] Unable to connect to the database. Retrying (3)...' }
  ]"
/>

<v-click>

L'appli **essaie** de joindre Postgres… qui n'existe pas. Elle réessaie, indéfiniment.

</v-click>

<v-click>

Sur la machine du dev, Postgres tourne depuis des années. Ici : rien. **C'est le running gag.**

</v-click>

<!--
Sortie réelle : TypeORM retente la connexion (ECONNREFUSED) pendant le démarrage, sans aucune réponse HTTP.
Démo flash formateur : même commande, on laisse tourner 10 s puis Ctrl+C.
-->

---
layout: default
transition: slide-up | slide-down
objective: 3
---

# Et ensuite ? Des robots qui travaillent pour vous

<Steps
  :clicks="true"
  :items="[
    { title: 'CI : intégration continue', desc: 'À chaque modification, un robot vérifie automatiquement que tout tient (tests, build).', icon: '🔧' },
    { title: 'CD : déploiement continu', desc: 'Si la CI est verte, le robot met en ligne tout seul.', icon: '🚀' },
    { title: 'Inspection continue', desc: 'Le robot scanne en permanence code et image (failles, secrets) et bloque ce qui sent le problème.', icon: '🛡️' }
  ]"
/>

<v-click>

Aujourd'hui on fait **à la main** ce que ces robots feront : construire, publier, mettre en ligne.

</v-click>

<!--
Définitions courtes, pas de détail : S2 = CI/CD, S3 = inspection.
Le « à la main » pose le suspense du ch5 (et la douleur finale).
-->

---
layout: center
transition: slide-up | slide-down
---

# Les 3 séances du module

<div class="grid grid-cols-3 gap-6 text-center">
  <div class="border rounded-xl p-6">
    <div class="text-3xl mb-2">🐳</div>
    <div class="font-bold">S1 · Aujourd'hui</div>
    <div class="text-sm opacity-70">Conteneuriser l'appli,<br/>image multi-étapes,<br/>mise en ligne à la main</div>
  </div>
  <div class="border rounded-xl p-6">
    <div class="text-3xl mb-2">⚙️</div>
    <div class="font-bold">S2 · Pipeline</div>
    <div class="text-sm opacity-70">GitHub Actions :<br/>tester, construire, publier,<br/>déployer sans main</div>
  </div>
  <div class="border rounded-xl p-6">
    <div class="text-3xl mb-2">🛡️</div>
    <div class="font-bold">S3 · Garde-fous</div>
    <div class="text-sm opacity-70">Trivy, gitleaks,<br/>test de fumée</div>
  </div>
</div>

<!--
Carte des 3 séances : l'étudiant voit le chemin complet avant de l'emprunter.
Chaque carte = un livrable concret ; la S3 finit par le QCM.
-->

---
transition: slide-up | slide-down
---

# Avant de commencer : que savez-vous ?

<Quiz
  question="Pour que l'appli réponde, il faut une base Postgres. Où la fait-on tourner ?"
  :options="[
    'Sur le même serveur que l’appli',
    'Sur une machine différente, accessible par le réseau',
    'Dans le navigateur de l’utilisateur',
    'Postgres n’est pas nécessaire'
  ]"
  :answer="0"
>

</Quiz>

<!--
Pré-test : vérifie l'intuition « base de données = service à côté de l'appli », pas une notion du cours.
La réponse est confirmée au chapitre 2 (le conteneur db sur excuses-net) : ne pas la donner ici.
-->

---
layout: statement
transition: slide-up | slide-down
---

# À vous : votre dépôt et ses fichiers

<Exercise
  title="Excuses-as-a-Service : point de départ"
  duration="5 min" level="guidé"
  :criteria="[
    'Dépôt public créé depuis le modèle IUT-Metz-Kevin/Excuses-as-a-Service',
    'package.json et package-lock.json repérés, leur rôle compris',
    'Docker répond : docker version OK'
  ]"
  :hints="[
    'GitHub → New repository → « Use this template » sur le modèle',
    'docker info doit répondre sans erreur avant de continuer',
    'Dans package.json : repérez les scripts (start, build) et les dépendances ; dans package-lock.json : les versions figées'
  ]">

**Où reprendre** : ouvrez `exercices/automation/01-containerize/README.md`, section « A1 — Votre dépôt et ses fichiers ». Point de départ : le dépôt créé depuis le modèle `IUT-Metz-Kevin/Excuses-as-A-Service` (branche `main`).

**Consigne** : créez votre dépôt public à partir du modèle, clonez-le. Node n'est pas installé : l'appli ne tournera que dans un conteneur. À la place, lisez `package.json` (scripts, dépendances) et `package-lock.json` (versions figées) : ce sont eux que le Dockerfile utilisera.

**Point de contrôle** : dépôt cloné, fichiers de dépendances identifiés. Palier de rattrapage : état du modèle `main`.

</Exercise>

<!--
Renvoie à l'étape A1 de la Partie A. Node absent des postes : la pratique ch1 = dépôt + lecture, pas d'exécution.
-->
