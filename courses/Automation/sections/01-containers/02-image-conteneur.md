---
layout: chapter
transition: slide-left | slide-right
number: 02
duration: 25 min
---

# Image et conteneur

- Distinguer une image (le moule) d'un conteneur (l'instance)
- Lancer un service en conteneur, publier un port et passer des variables d'environnement
- Relier deux conteneurs sur un réseau Docker et les joindre par leur nom

<!--
Durée (25 min) = slides (≈ 9 min) + démo flash (≈ 3 min : nginx, mariadb, curl par nom) + « À vous » A2 (≈ 13 min : postgres sur excuses-net, vérif par un 2e conteneur).
Le quiz du ch1 est confirmé ici : la base tourne à côté de l'appli, dans un conteneur.
Les exemples des slides (nginx, mariadb, curl) diffèrent de la pratique (postgres) : diversité des étapes.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Image ≠ conteneur

<Definition term="Container image">

Un **modèle en lecture seule** qui décrit tout ce qu'il faut pour exécuter un programme : système, runtime, dépendances.

</Definition>

<v-click>

<Definition term="Running container">

Une **instance en cours d'exécution** de cette image : un processus isolé, avec son propre système de fichiers et son propre réseau.

</Definition>

</v-click>

<v-click>

<Analogy title="Comme un moule à tarte" icon="🧁">

L'image est le **moule** : on peut en couler autant de tartes (conteneurs) qu'on veut, et les jeter sans abîmer le moule. Un conteneur arrêté n'est pas supprimé : il devient un objet qu'on peut relancer ou détruire.

</Analogy>

</v-click>

<!--
Piège classique : confondre image et conteneur. Insister : on CONSTRUIT une image, on LANCE des conteneurs.
-->

---
transition: slide-up | slide-down
objective: 1
---

# Une image, des conteneurs

<script setup>
import imageConteneurSteps from '/references/image-conteneur'
</script>

<ModelInstances
  :model="{ label: 'Image = le modèle', name: 'serveur-minecraft', note: 'Ne change jamais' }"
  :steps="imageConteneurSteps"
  emptyLabel="Pas encore de conteneur"
/>

<!--
Démontre <ModelInstances> : l'état de l'animation est une fonction pure du nombre de clics ($clicks) ; avancer ou reculer recalcule tout, sans minuteur ni boutons. 8 clics ≈ 1 min de slides en plus.
Commandes affichées sous la légende : docker run est vu juste après ; stop/start/rm/exec sont montrés ici en avant-première puis détaillés dans « Le cycle de vie ». Ne pas s'y attarder.
Fil conducteur : l'analogie moule/tartes. Les fichiers restent chez l'instance, l'image ne change jamais.
-->

---
transition: slide-up | slide-down
objective: 2
---

# `docker run` : la commande centrale

<script setup>
import dockerRunArgs from '/references/docker-run-args'
</script>

Une seule commande : **télécharge l'image** (si absente), **crée** le conteneur, **démarre** le processus.

<CommandBreakdown
  command="docker run"
  :args="[
    { key: 'rm', label: '--rm' },
    { key: 'd', label: '-d' },
    { key: 'p', label: '-p 8080:80' },
    { key: 'name', label: '--name web' },
    { key: 'img', label: 'nginx' }
  ]"
  :steps="dockerRunArgs"
  terminal-label="Votre terminal"
  browser-label="Votre navigateur"
  container-label="Le conteneur"
  url="localhost:8080"
  host-port="8080"
  container-port="80"
  image="nginx"
  image-label="créé depuis l'image"
  container-note="serveur web sur le port 80"
  blocked-label="Terminal bloqué"
  free-label="Terminal libre"
/>

<!--
Démontre <CommandBreakdown> : 10 clics, un par morceau de la commande — chaque puce allume l'argument en cours et les trois panneaux (terminal, navigateur, conteneur) montrent l'effet « sans » puis « avec ». Sorties inspirées des captures réelles (docker ps, curl 200 → « Welcome to nginx! »).
Les terminaux internes montrent docker ps / stop / ps -a « en avant-première » (comme <ModelInstances>) : ils sont explicités par la légende puis formalisés à la slide « Le cycle de vie ».
Insister sur 8080:80 = hôte:conteneur (toujours dans cet ordre). Démo flash : reproduire la commande en vrai, ouvrir localhost:8080.
-->

---
transition: slide-up | slide-down
objective: 2
---

# Le cycle de vie d'un conteneur

<Steps
  :clicks="true"
  :items="[
    { title: 'docker run', desc: 'Crée et démarre (image téléchargée si besoin)' },
    { title: 'docker ps', desc: 'Conteneurs en cours ; docker ps -a inclut les arrêtés' },
    { title: 'docker logs <nom>', desc: 'La sortie du processus (erreurs, migrations…)' },
    { title: 'docker stop / start', desc: 'Pause et reprise, l\'état est conservé' },
    { title: 'docker rm', desc: 'Suppression définitive (docker rmi pour l\'image)' }
  ]"
/>

<v-click>

Un conteneur est **jetable** : on le recrée à volonté depuis l'image. C'est ce qui rend Docker réversible.

</v-click>

<!--
Pas de diaporama de commandes : renvoyer au Panorama docker en fin de ch4 pour la liste complète.
-->

---
layout: two-cols-header
layoutClass: gap-x-6
transition: slide-up | slide-down
objective: 2
---

# Passer des variables : `-e`

::left::

```bash
docker run --rm \
  -e MARIADB_ROOT_PASSWORD=secret \
  -e MARIADB_DATABASE=blog \
  --entrypoint env mariadb:11
```

::right::

<Terminal
  title="sortie" prompt="" :clicks="true"
  :lines="[
    { out: 'MARIADB_ROOT_PASSWORD=secret\nMARIADB_DATABASE=blog\nMARIADB_VERSION=1:11.8.9+maria~ubu2404' }
  ]"
/>

<div v-click="1">

`-e NOM=VALEUR` injecte une **variable d'environnement** dans le conteneur.

</div>

<div v-click="2">

L'image MariaDB lit `MARIADB_ROOT_PASSWORD` et `MARIADB_DATABASE` à son premier démarrage pour initialiser le serveur.

</div>

<div v-click="3">

Sans `-e`, le conteneur démarre… mais sans mot de passe ni base : il ne sait pas quoi créer. **Chaque image documente ses variables** (page Docker Hub).

</div>

<!--
Sortie réelle (env de mariadb:11). L'exemple est MariaDB exprès : la pratique utilise Postgres (POSTGRES_PASSWORD, POSTGRES_DB), donc l'étudiant lit la page Docker Hub.
-->

---
transition: slide-up | slide-down
objective: 3
---

# Deux conteneurs qui se parlent

<script setup>
import { demoNet } from '/references/network-containers'
</script>

Sur un réseau Docker, on joint un conteneur par **son nom**. Voyons ce qui se passe sans réseau, puis avec.

<NetworkMap
  :steps="demoNet"
  :nodes="{
    left: { name: 'curl', sub: 'curlimages/curl' },
    right: { name: 'web', sub: 'nginx', port: ':80' }
  }"
  network="demo-net"
  zone-label="réseau"
  host-label="Machine hôte"
  aria-label="Machine hôte avec les conteneurs curl et web sur le réseau demo-net"
/>

<v-click>

Sur un réseau, on joint un conteneur par **son nom** : `http://web` résout vers le conteneur `web`, car le DNS de Docker traduit le nom en adresse.

</v-click>

<v-click>

`localhost` dans un conteneur, c'est **le conteneur lui-même**. On y reviendra au chapitre 3 : c'est la panne la plus célèbre de Docker.

</v-click>

<!--
Démontre <NetworkMap> : 4 clics — sans réseau (ENOTFOUND, paquet qui s'arrête), création de demo-net, puis appel par nom. Le paquet animé et le badge de résultat racontent la résolution DNS.
Choix de synchro : la légende du composant narre chaque étape ; les deux v-click en bas sont la synthèse après la démo (mécanisme DNS, tease localhost). L'étape localhost est volontairement absente : le piège est provoqué au ch3.
Démo flash : nginx web sur demo-net + curlimages/curl http://web → page nginx (nom résolu).
-->

---
transition: slide-up | slide-down
objective: 3
---

# La preuve : `curl` joint `web` par son nom

<Terminal
  title="bash" prompt="$" :clicks="true"
  :lines="[
    { cmd: 'docker network create demo-net' },
    { cmd: 'docker run -d --name web --network demo-net nginx' },
    { cmd: 'docker run --rm --network demo-net curlimages/curl -s http://web', out: '<!DOCTYPE html>\n<html>\n<head>\n<title>Welcome to nginx!</title>' }
  ]"
/>

<v-click>

Le second conteneur (`curlimages/curl`, sans port publié) demande `http://web` : Docker résout `web` vers l'adresse du premier conteneur **sur `demo-net`**.

</v-click>

<v-click>

Aucun port publié, aucun `localhost` : la communication reste **à l'intérieur du réseau Docker**. C'est ce qu'on veut pour une base de données.

</v-click>

<!--
Sortie réelle (page nginx via curl par nom). C'est le mécanisme exact qu'utilisera l'appli pour joindre db au ch3.
-->

---
layout: statement
transition: slide-up | slide-down
---

# À vous : Postgres tourne sur `excuses-net`

<Exercise
  title="Excuses-as-a-Service : base en conteneur"
  duration="13 min" level="guidé"
  :criteria="[
    'Réseau excuses-net créé',
    'Conteneur db Up sur excuses-net (postgres:16-alpine)',
    'Un second conteneur joint db par son nom : psql « select 1 » répond 1'
  ]"
  :hints="[
    'Prédisez avant de lancer : comment un second conteneur peut-il joindre db sans port publié ?',
    'Les variables POSTGRES_PASSWORD et POSTGRES_DB sont documentées sur la page Docker Hub de postgres',
    'Vérification : docker run --rm --network excuses-net postgres:16-alpine psql &quot;postgres://…@db:5432/excuses&quot; -c &quot;select 1&quot;'
  ]">

**Où reprendre** : ouvrez `exercices/automation/01-containerize/README.md`, section « A2 — Postgres en conteneur ». Point de départ : votre dépôt de l'étape A1 (état du modèle `main`, sans tag `reference` pour les chapitres 1-2).

**Consigne** : créez le réseau `excuses-net` et lancez dessus un Postgres en conteneur nommé `db`. Les variables d'initialisation sont sur la page Docker Hub de `postgres`. Puis **vérifiez-le depuis un second conteneur** qui le joint par son nom, et non depuis votre machine.

**Point de contrôle** : `psql … -c "select 1"` depuis un second conteneur répond `1`. Palier de rattrapage : état du modèle `main` (les chapitres 1-2 n'ont pas de tag).

</Exercise>

<!--
Renvoie à l'étape A2. L'étudiant reproduit la démo ch2 dans SON terminal, avec SES valeurs.
Le port publié (-p) est expliqué sur les slides mais pas exigé ici : la vérif se fait par le réseau.
-->
