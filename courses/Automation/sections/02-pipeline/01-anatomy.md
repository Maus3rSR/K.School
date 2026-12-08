---
layout: chapter
transition: slide-left | slide-right
number: 01
duration: 32 min
---

# Anatomie d'un workflow

- Reconnaître les quatre briques d'un workflow
- Écrire le plus petit workflow possible
- Lire les logs d'un run dans l'onglet Actions

<!--
Accroche : la S1 a automatisé le build et la mise en ligne À LA MAIN ; la S2 les fait faire par un robot.
Durée (32 min) = slides (≈ 12 min) + démo flash (≈ 5 min : workflow hello sur push, PR, indentation cassée) + « À vous » A1 (≈ 15 min).
Node absent des postes : tout se passe sur github.com (éditeur web ou git pour pousser les YAML).
-->

---
layout: two-cols-bottom
class: '!grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-6'
transition: slide-up | slide-down
---

# À la main, puis par un robot

::left::

**En S1, à la main, à chaque commit**

<Steps
  direction="vertical" :clicks="true"
  :items="[
    { title: 'Construire', desc: 'docker build, docker tag' },
    { title: 'Publier', desc: 'docker login, docker push vers GHCR' },
    { title: 'Déployer', desc: 'lancer le déploiement sur Render' },
    { title: 'Vérifier et prévenir', desc: 'curl /version, puis un message à l\'équipe' }
  ]"
/>

::right::

**En S2, par le pipeline, à chaque push**

<Steps
  direction="vertical" :clicks="true"
  :items="[
    { title: 'test', desc: 'le robot vérifie d\'abord que le code est bon', icon: '🧪' },
    { title: 'image', desc: 'il construit et publie l\'image', icon: '📦' },
    { title: 'deploy', desc: 'il déploie et attend la bonne version', icon: '🚀' },
    { title: 'notify', desc: 'il prévient l\'équipe', icon: '💬' }
  ]"
/>

::bottom::

<v-click>

Le **pipeline** : un enchaînement d'étapes déclenché par un événement (un push, une PR), exécuté sur une machine louée. Il refait les mêmes gestes, plus une vérification que la S1 n'avait pas : les tests.

</v-click>

<!--
Rappel S1 ch5 : la douleur finale = compter les commandes faites à la main (8 en tout, regroupées ici en 4 gestes).
Colonne gauche puis colonne droite : chaque geste manuel a son job, sauf « test », qui est nouveau.
Le pipeline répond : tests → image → déploiement → notification, sans main humaine.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 1
---

# Un workflow, quatre briques

::left::

<Definition term="Workflow">
Un fichier YAML dans `.github/workflows/` qui décrit des jobs exécutés par GitHub Actions quand un événement se produit.
</Definition>

<v-click>

- **`on:`** : le déclencheur, `push`, `pull_request` (une **PR** = une proposition de changement à fusionner, chapitre 2)…
- **`jobs:`** : les blocs de travail, chacun sur sa machine
- **`steps:`** : les commandes d'un job
- **`runs-on:`** : le **runner**, la machine Ubuntu louée par GitHub

</v-click>

::right::

```mermaid {scale: 0.8}
flowchart TD
    E(["push sur main"]) --> GH["GitHub Actions"]
    GH --> R["runner ubuntu-latest<br/>machine jetable"]
    R --> S1["step 1 : checkout"]
    R --> S2["step 2 : run…"]
    R --> S3["step 3 : run…"]
    S3 --> L["logs + ✓ ou ✗"]
```

<v-click>

Le runner est **jetable** : il est créé pour le job et détruit après. Rien n'y est conservé : tout ce qui compte est dans le dépôt.

</v-click>

<!--
Schéma animé : l'événement déclenche, GitHub attribue un runner, les steps s'exécutent, les logs restent.
Point clé : le runner n'est PAS le poste de l'étudiant ni le serveur de prod, c'est une VM éphémère.
-->

---
layout: two-cols-bottom
class: '!grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-x-6'
transition: slide-up | slide-down
objective: 2
---

# Le plus petit workflow qui existe

::left::

```yaml {all|4|6-8|9-10}
# .github/workflows/ci.yml
name: hello

on: push

jobs:
  hello:
    runs-on: ubuntu-latest
    steps:
      - run: echo "Hello depuis GitHub Actions"
```

::right::

<div v-click="1">

`on: push` → **l'événement**. Chaque push sur le dépôt lance un **run**, visible dans l'onglet **Actions**.

</div>

<div v-click="2">

`jobs:` et `runs-on:` → **un job, un runner**. GitHub démarre une machine Ubuntu neuve pour ce job.

</div>

<div v-click="3">

`run:` → **une étape**. La commande s'exécute sur le runner et sa sortie s'affiche dans les **logs** du run.

</div>

::bottom::

Un workflow = un fichier. Un job = un runner. Une étape = une commande ou une **action**.

<!--
Exemple VOISIN de la pratique : celui-ci se déclenche sur push et dit bonjour ;
la consigne demandera un déclencheur pull_request et l'affichage de la version de Node.
Valide par actionlint ; la syntaxe on/jobs/steps/runs-on est la même dans les deux.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Un push, un job

<script setup>
import { jobRunHello } from '/references/pipeline-jobs'
</script>

<JobRun
  :groups="jobRunHello.groups"
  :effects="jobRunHello.effects"
  :steps="jobRunHello.steps"
/>

<!--
Démontre <JobRun> : 3 clics — un seul job hello ; on: push le déclenche, le run apparaît dans l'onglet Actions avec ses logs.
Le scénario complet du plus petit workflow : un événement, un job, un run visible.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# `uses:` ou `run:` ?

::left::

```yaml
steps:
  - uses: actions/checkout@v5
  - uses: actions/setup-node@v6
    with:
      node-version: 24
  - run: npm ci
```

<v-click>

- **`uses:`** : une **action**, un morceau de workflow réutilisable (checkout clone le dépôt, setup-node installe Node)
- **`run:`** : une commande shell libre, exécutée telle quelle sur le runner

</v-click>

::right::

<v-click>

**Cette séance, deux actions seulement** : `actions/checkout` et `actions/setup-node`. Tout le reste s'écrit en `run:` (`docker login`, `docker build`, `curl`…).

</v-click>

<v-click>

Pourquoi si restrictif ? Une action tierce exécute du code sur votre runner avec vos secrets. On apprendra à les évaluer et à les épingler à la séance 3.

</v-click>

<!--
Règle du cours : S1-S2 n'autorise que checkout et setup-node ; tout le pipeline s'écrit en run:.
Le « pourquoi » (surface d'attaque, secrets) prépare la S3 « de la commande à l'action ».
-->

---
transition: slide-up | slide-down
objective: 3
---

# Où sont les logs ?

<Steps
  :clicks="true"
  :items="[
    { title: 'github.com → votre dépôt → onglet Actions', desc: 'La liste des runs, un par événement' },
    { title: 'Ouvrir un run', desc: 'Les jobs en haut (✓ vert / ✗ rouge / en cours), les étapes en dessous' },
    { title: 'Cliquer une étape', desc: 'Le log complet : chaque commande et sa sortie, comme dans un terminal' },
    { title: 'Annotation en haut du job', desc: 'La première erreur est résumée (ex. « Invalid workflow file »)' }
  ]"
/>

<v-click>

Un run **rouge** n'est pas une catastrophe. Le pipeline a fait son travail : il a refusé un changement cassé. On lit le log, on corrige, on pousse à nouveau.

</v-click>

<!--
Gestes d'interface GitHub : pas de terminal ici, tout se passe dans le navigateur.
L'étudiant n'a ni Node ni Docker côté Actions : le runner fournit Node via setup-node et Docker est préinstallé sur ubuntu-latest.
-->

---
transition: slide-up | slide-down
---

# À vous : un workflow sur les PR

<Exercise
  title="Excuses-as-a-Service : workflow sur pull_request"
  duration="15 min" level="guidé"
  :criteria="[
    'Fichier .github/workflows/ci.yml créé sur une branche',
    'Déclencheur pull_request : le run part à l’ouverture de la PR',
    'Le run affiche la version de Node (v24.x) dans les logs',
    'Un run provoqué avec une indentation cassée a été vu en échec'
  ]"
  :hints="[
    'Sur github.com : votre dépôt → Add file → Create new file → .github/workflows/ci.yml, ou git en local',
    'Reprenez la structure de la slide « plus petit workflow » : on:, jobs:, runs-on:, steps:',
    'actions/setup-node avec node-version: 24 installe Node sur le runner : c’est lui qui a Node, pas votre poste',
    'Lancez le workflow en ouvrant une pull request depuis votre branche'
  ]">

**Où reprendre** : ouvrez `exercices/automation/02-pipeline/README.md`, section « A1 — Un workflow sur les pull requests ». Point de départ : votre dépôt S1 terminé (image sur GHCR, service Render en ligne) ; en cas de blocage, tag `s1-ch5-manual-release` de la branche `reference`.

**Consigne** : écrivez `.github/workflows/ci.yml` pour qu'il se déclenche sur les **pull requests** et affiche la version de Node du runner. Seules actions permises : `actions/checkout` et `actions/setup-node`. Poussez le fichier sur une branche, ouvrez la PR : le run doit apparaître dans Actions.

**Point de contrôle** : run vert sur la PR avec `v24.x` dans les logs ; puis cassez volontairement l'indentation du YAML, repoussez, et voyez le run refusé. Palier de rattrapage : tag `reference` `s2-ch1-workflow`.

</Exercise>

<!--
Renvoie à l'étape A1.1-A1.3 de la Partie A.
Différence clé avec la slide : déclencheur pull_request (pas push) et contenu node --version (pas echo).
L'échec d'indentation est provoqué par l'étudiant : annoncé, ce n'est pas un point de contrôle « pipeline vert ».
-->
