// Étapes des slides « `latest` bouge, `sha-…` reste » (CI, 2 premières
// étapes seulement, sans pointeur prod) et « `latest`… ou `sha-…` ? En
// production » (cycle complet, 6 étapes) — <TagShelf>. Chaque étape = un
// clic Slidev ; `images` = les emplacements remplis, `latest`/`prod` = les
// étiquettes mobiles, `isNew`/`bug`/`anon` = mises en évidence,
// `event` = puce d'événement, `message`/`cmd` = légende.
// `tagCatalog` associe chaque id d'image à son sous-titre.
export const tagCatalog = {
  'sha-9f8e7d6': 'build de lundi',
  'sha-a1b2c3d': 'build de mardi',
  'sha-c3d4e5f': 'build de mercredi'
}

const A = 'sha-9f8e7d6'
const B = 'sha-a1b2c3d'
const C = 'sha-c3d4e5f'

const intro = {
  event: null,
  images: [A],
  latest: A,
  prod: A,
  isNew: null,
  bug: null,
  anon: false,
  cmd: '',
  message: 'Chaque image publiée sur GHCR porte une ou plusieurs étiquettes. Render lance l\'image qu\'on lui désigne.'
}

const buildPush = {
  event: 'job image · push sur main',
  images: [A, B],
  latest: B,
  prod: A,
  isNew: B,
  bug: null,
  anon: false,
  cmd: 'docker push …:sha-a1b2c3d · docker push …:latest',
  message: "Un build ajoute une image. Son étiquette sha-… ne bougera plus. L'étiquette latest, elle, se décolle de l'ancienne et se recolle sur la nouvelle."
}

// CI : uniquement le build qui déplace latest (pas de prod, le CD arrive au
// chapitre 4). Le message d'intro est adapté : Render n'est pas encore
// introduit.
export const tagsCi = [
  {
    ...intro,
    prod: null,
    message: 'Chaque image publiée sur GHCR porte une ou plusieurs étiquettes.'
  },
  {
    ...buildPush,
    prod: null
  }
]

// CD : cycle complet — build, déploiement par sha, version buggée,
// retour arrière, puis « et avec latest seulement ? ».
export default [
  intro,
  buildPush,
  {
    event: 'job deploy',
    images: [A, B],
    latest: B,
    prod: B,
    isNew: null,
    bug: null,
    anon: false,
    cmd: 'curl "$RENDER_DEPLOY_HOOK&imgURL=…%3Asha-a1b2c3d"',
    message: "Le déploiement désigne l'image par son sha : la prod lance exactement l'image du commit testé."
  },
  {
    event: 'push sur main, puis deploy',
    images: [A, B, C],
    latest: C,
    prod: C,
    isNew: C,
    bug: C,
    anon: false,
    cmd: 'imgURL=…%3Asha-c3d4e5f',
    message: 'Mercredi, une version avec un bug passe en prod. latest la suit, comme à chaque build.'
  },
  {
    event: 'retour arrière',
    images: [A, B, C],
    latest: C,
    prod: B,
    isNew: null,
    bug: C,
    anon: false,
    cmd: 'curl "$RENDER_DEPLOY_HOOK&imgURL=…%3Asha-a1b2c3d"',
    message: "Retour arrière : on relance le deploy hook avec l'image de mardi. Elle est toujours là, avec son nom. Aucun rebuild."
  },
  {
    event: 'et avec latest seulement ?',
    images: [A, B, C],
    latest: C,
    prod: C,
    isNew: null,
    bug: C,
    anon: true,
    cmd: 'imgURL=…%3Alatest',
    message: "Avec latest seulement, les anciennes images n'ont plus de nom utilisable : impossible de désigner celle de mardi."
  }
]
