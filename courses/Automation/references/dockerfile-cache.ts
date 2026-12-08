// Étapes de la slide « L'ordre des instructions = le cache »
// (<LayerStacks>). `layerStacks` décrit les deux piles comparées ; chaque
// étape = un clic Slidev. `event` est la puce d'événement de la légende,
// `mode` pilote les états des couches ('todo' | 'built' | 'rebuild'),
// `change` = groupe de fichiers modifié ('code' | 'pkg'), `anim` rejoue
// l'apparition en cascade des couches, `message`/`cmd` = légende.
// `files` d'une couche = les groupes de changements qui l'invalident ;
// `secs` = temps de build comptabilisé quand elle est construite ou
// reconstruite.
export const layerStacks = [
  {
    title: 'Bon ordre',
    tone: 'ok',
    layers: [
      { text: 'FROM node:24-alpine', files: [], secs: 0 },
      { text: 'COPY package*.json ./', files: ['pkg'], secs: 0.1 },
      { text: 'RUN npm ci', files: [], secs: 45 },
      { text: 'COPY . .', files: ['code'], secs: 0.3 },
      { text: 'CMD ["node","dist/main.js"]', files: [], secs: 0 }
    ]
  },
  {
    title: 'Mauvais ordre',
    tone: 'warn',
    layers: [
      { text: 'FROM node:24-alpine', files: [], secs: 0 },
      { text: 'COPY . .', files: ['code', 'pkg'], secs: 0.3 },
      { text: 'RUN npm ci', files: [], secs: 45 },
      { text: 'CMD ["node","dist/main.js"]', files: [], secs: 0 }
    ]
  }
]

export default [
  {
    event: null,
    mode: 'todo',
    change: null,
    message: 'Les mêmes instructions, dans deux ordres différents. Chaque instruction produit une couche.'
  },
  {
    event: 'docker build .',
    mode: 'built',
    change: null,
    message: 'Premier build : tout est construit des deux côtés. npm ci prend presque tout le temps.'
  },
  {
    event: 'modifié : src/excuses.service.ts',
    mode: 'built',
    change: 'code',
    message: 'On modifie une ligne de code, puis on relance le build. Que va réutiliser Docker ?'
  },
  {
    event: 'docker build .',
    mode: 'rebuild',
    change: 'code',
    anim: true,
    message: 'Une couche qui change entraîne toutes celles du dessous. À droite, npm ci repart pour une ligne de code.'
  },
  {
    event: 'modifié : package.json',
    mode: 'rebuild',
    change: 'pkg',
    anim: true,
    message: "Si on ajoute une dépendance, npm ci repart des deux côtés : c'est normal, il y a vraiment quelque chose à installer."
  },
  {
    event: null,
    mode: 'rebuild',
    change: 'code',
    message: 'La règle : ce qui change rarement en haut, ce qui change souvent en bas.'
  }
]
