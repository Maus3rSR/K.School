// Étapes des slides « Deux conteneurs qui se parlent » et
// « `localhost` dans un conteneur » (<NetworkMap>). Chaque étape = un clic
// Slidev ; `net` affiche la zone réseau (se reporte), `path` ('peer' |
// 'self' | 'stub') trace le paquet, `label`/`result`/`mark` décrivent le
// trajet et son issue, `message`/`cmd` alimentent la légende.

// web + curl sur demo-net (slide du chapitre 2) : sans réseau, puis appel
// par nom. Pas d'étape localhost : le piège est provoqué au chapitre 3.
export const demoNet = [
  {
    message: 'Deux conteneurs sur la même machine hôte : un client curl et le serveur web nginx.',
    cmd: ''
  },
  {
    net: false,
    path: 'stub',
    label: 'web:80 ?',
    result: { state: 'ko', text: 'ENOTFOUND web' },
    mark: 'cross',
    message: "Par défaut, ils ne se voient pas : curl ne sait même pas ce que « web » veut dire.",
    cmd: 'curl http://web'
  },
  {
    net: true,
    path: null,
    message: 'On crée un réseau Docker et on y branche les deux conteneurs.',
    cmd: 'docker network create demo-net · docker run --network demo-net …'
  },
  {
    net: true,
    path: 'peer',
    label: 'web:80',
    result: { state: 'ok', text: 'connecté' },
    message: "Sur le réseau, on appelle le conteneur par son nom : Docker traduit « web » en adresse.",
    cmd: 'curl http://web'
  }
]

// excuses + db sur excuses-net (slide du chapitre 3) : la panne
// localhost (ECONNREFUSED, paquet qui rebondit sur lui-même) puis db:5432.
export const excusesNet = [
  {
    message: "Deux conteneurs sur la même machine hôte : l'appli excuses et sa base de données db.",
    cmd: ''
  },
  {
    net: false,
    path: 'stub',
    label: 'db:5432 ?',
    result: { state: 'ko', text: 'ENOTFOUND db' },
    mark: 'cross',
    message: "Par défaut, ils ne se voient pas : excuses ne sait même pas ce que « db » veut dire.",
    cmd: 'DATABASE_URL=postgres://…@db:5432/excuses'
  },
  {
    net: true,
    path: null,
    message: 'On crée un réseau Docker et on y branche les deux conteneurs.',
    cmd: 'docker network create excuses-net · docker run --network excuses-net …'
  },
  {
    net: true,
    path: 'self',
    label: 'localhost:5432',
    result: { state: 'ko', text: 'ECONNREFUSED' },
    message: 'Piège : dans un conteneur, localhost désigne le conteneur lui-même. Et rien n\'y écoute sur le port 5432.',
    cmd: 'DATABASE_URL=postgres://…@localhost:5432/excuses'
  },
  {
    net: true,
    path: 'peer',
    label: 'db:5432',
    result: { state: 'ok', text: 'connecté' },
    message: "Sur le réseau, on appelle le conteneur par son nom : Docker traduit « db » en adresse.",
    cmd: 'DATABASE_URL=postgres://…@db:5432/excuses'
  }
]
