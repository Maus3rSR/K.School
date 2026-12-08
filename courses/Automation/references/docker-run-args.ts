// Étapes de la slide « `docker run` : la commande centrale »
// (<CommandBreakdown>). Chaque étape = un clic Slidev ; `key` allume la puce
// d'argument correspondante, `chip` est l'étiquette « sans/avec » de la
// légende, `term`/`page`/`ctr`/`name`/`rand`/`pipe`/`badge`/`focus` décrivent
// les trois panneaux. Les lignes `late` du terminal anticipent les commandes
// du cycle de vie (introduites à la slide suivante) : visibles par défaut,
// masquables via showCommands="false".
const LOGS = [
  { t: '… start worker process 29', c: 'dim' },
  { t: '… start worker process 30', c: 'dim' },
  { t: '… start worker process 31', c: 'dim' }
]

export default [
  {
    key: null,
    chip: null,
    message: 'Une commande, cinq morceaux. On les regarde un par un.',
    ctr: 'hidden',
    term: [{ t: '$ ', c: 'cur' }],
    page: { state: 'idle' }
  },
  {
    key: 'img',
    chip: null,
    message: "nginx : l'image à utiliser. Si elle n'est pas sur la machine, Docker la télécharge, puis crée le conteneur.",
    ctr: 'up',
    name: 'quirky_turing',
    rand: true,
    term: [
      { t: '$ docker run nginx' },
      { t: "Image 'nginx' introuvable en local", c: 'dim' },
      { t: 'Téléchargement… terminé', c: 'dim' },
      ...LOGS
    ],
    badge: 'blocked',
    page: { state: 'idle' }
  },
  {
    key: 'name',
    chip: { text: 'sans --name', kind: 'ko' },
    message: "Sans --name, Docker invente un nom au hasard. Pas pratique pour s'en servir ensuite.",
    ctr: 'up',
    name: 'quirky_turing',
    rand: true,
    focus: true,
    term: [
      { t: '$ docker ps', late: true },
      { t: 'NAMES', c: 'dim' },
      { t: 'quirky_turing' },
      { t: '$ ', c: 'cur' }
    ],
    page: { state: 'idle' }
  },
  {
    key: 'name',
    chip: { text: 'avec --name', kind: 'ok' },
    message: 'Avec --name web, on choisit le nom. On pourra écrire docker stop web, docker logs web…',
    ctr: 'up',
    name: 'web',
    focus: true,
    term: [
      { t: '$ docker ps', late: true },
      { t: 'NAMES', c: 'dim' },
      { t: 'web' },
      { t: '$ ', c: 'cur' }
    ],
    page: { state: 'idle' }
  },
  {
    key: 'd',
    chip: { text: 'sans -d', kind: 'ko' },
    message: 'Sans -d, le terminal affiche les messages du serveur et reste bloqué : on ne peut plus rien taper.',
    ctr: 'up',
    name: 'web',
    term: [
      { t: '$ docker run --name web nginx' },
      ...LOGS,
      { t: '… ready for start up', c: 'dim' }
    ],
    badge: 'blocked',
    page: { state: 'idle' }
  },
  {
    key: 'd',
    chip: { text: 'avec -d', kind: 'ok' },
    message: 'Avec -d, le conteneur tourne en arrière-plan. On récupère la main tout de suite.',
    ctr: 'up',
    name: 'web',
    term: [
      { t: '$ docker run -d --name web nginx' },
      { t: 'a3f9c1e27b04…', c: 'dim' },
      { t: '$ ', c: 'cur' }
    ],
    badge: 'free',
    page: { state: 'idle' }
  },
  {
    key: 'p',
    chip: { text: 'sans -p', kind: 'ko' },
    message: "Sans -p, le serveur tourne, mais il est enfermé : le navigateur ne peut pas l'atteindre.",
    ctr: 'up',
    name: 'web',
    term: [{ t: '$ ', c: 'cur' }],
    page: { state: 'no', title: 'Connexion impossible', sub: 'rien ne répond sur 8080' }
  },
  {
    key: 'p',
    chip: { text: 'avec -p', kind: 'ok' },
    message: '-p 8080:80 ouvre un passage : le port 8080 de votre machine mène au port 80 du conteneur.',
    ctr: 'up',
    name: 'web',
    term: [{ t: '$ ', c: 'cur' }],
    page: { state: 'ok', title: 'Welcome to nginx!', sub: 'la page du conteneur' },
    pipe: true
  },
  {
    key: 'rm',
    chip: { text: 'sans --rm', kind: 'ko' },
    message: "Sans --rm, un conteneur arrêté reste là. Il faudra le supprimer soi-même avec docker rm.",
    ctr: 'stopped',
    name: 'web',
    term: [
      { t: '$ docker stop web', late: true },
      { t: '$ docker ps -a', late: true },
      { t: 'web   Exited' },
      { t: '$ ', c: 'cur' }
    ],
    page: { state: 'no', title: 'Connexion impossible', sub: 'rien ne répond sur 8080' }
  },
  {
    key: 'rm',
    chip: { text: 'avec --rm', kind: 'ok' },
    message: "Avec --rm, il disparaît dès qu'il s'arrête. Pratique pour un essai rapide.",
    ctr: 'hidden',
    term: [
      { t: '$ docker stop web', late: true },
      { t: '$ docker ps -a', late: true },
      { t: '(rien)', c: 'dim' },
      { t: '$ ', c: 'cur' }
    ],
    page: { state: 'idle' }
  }
]
