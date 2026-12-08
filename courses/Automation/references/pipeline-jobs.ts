// Scénarios des slides <JobRun> (« PR ou push », « Sur une PR, la prod ne bouge pas »,
// « Quel job notifie »), un par chapitre : `groups` = cellules de jobs (needs/if), `effects` = panneaux
// d'effets avec leur contenu par défaut, `steps` = les clics.
// Chaque étape = { ev, states { jobId: 'idle'|'run'|'ok'|'fail'|'skip' },
// why { jobId: raison }, hl ['jobId:clé'], fx { cléPanneau: [[texte, classes?]] },
// message } — un job absent de `states` est « idle », un panneau d'effet
// absent ou vide reprend son contenu par défaut.
const OLD = 'sha-9f8e7d6'
const NEW = 'sha-a1b2c3d'
const PR = 'pull_request · fix-typo'
const PUSH = 'push · main'
const PR2 = 'pull_request · votes-x2'
const P0 = [['—']]
const R0 = [[OLD]]
const D0 = [[`en ligne : ${OLD}`]]
const MERGED = [['fusionnée dans main', 'ok']]

const JOBS = {
  test: { id: 'test', conds: [{ key: 'on', value: 'pull_request, push' }] },
  image: { id: 'image', conds: [{ key: 'needs', value: 'test' }, { key: 'if', value: 'push' }] },
  deploy: { id: 'deploy', conds: [{ key: 'needs', value: 'image' }] },
  'notify-ok': { id: 'notify-ok', conds: [{ key: 'needs', value: 'deploy' }] },
  'notify-ko': {
    id: 'notify-ko',
    conds: [
      { key: 'needs', value: '[test, image, deploy]' },
      { key: 'if', value: 'failure()' }
    ]
  }
}

const cell = (...ids) => ids.map((id) => JOBS[id])

const pr = { key: 'pr', title: 'La pull request', lines: P0 }
const reg = { key: 'reg', title: 'GHCR (les images)', lines: R0 }
const prod = { key: 'prod', title: 'Render (la prod)', lines: D0 }
const disc = { key: 'disc', title: 'Discord', lines: P0 }

// Chapitre 3 (CI) : test puis image — needs + if: push.
export const jobRunCi = {
  groups: [cell('test'), cell('image')],
  effects: [pr, reg],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { pr: [], reg: R0 },
      message: 'Deux jobs : test, puis image. image attend test (needs) et ne tourne que sur un push (if).'
    },
    {
      ev: PR,
      states: { test: 'run' },
      why: {},
      fx: { pr: [['check test en cours…', 'wait']], reg: R0 },
      message: 'On ouvre une pull request : le job test démarre.'
    },
    {
      ev: PR,
      states: { test: 'ok', image: 'skip' },
      hl: ['image:if'],
      why: { image: 'pas un push' },
      fx: { pr: [['✓ fusion possible', 'ok']], reg: R0 },
      message: "Tests verts, mais une PR n'est pas un push : image est ignoré. Aucune image n'est publiée pour une simple proposition."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'run' },
      hl: ['image:if'],
      why: {},
      fx: { pr: MERGED, reg: R0 },
      message: "On fusionne : c'est un push sur main. test repasse, puis image démarre."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'ok' },
      why: {},
      fx: { pr: MERGED, reg: [[OLD], [NEW, 'new']] },
      message: "L'image sha-a1b2c3d est publiée sur GHCR. Son nom donne le commit qui l'a produite."
    }
  ]
}

// Chapitre 4 (CD) : + deploy — needs: image, la prod ne bouge pas sur une PR.
export const jobRunCd = {
  groups: [cell('test'), cell('image'), cell('deploy')],
  effects: [pr, reg, prod],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { pr: [], reg: R0, prod: D0 },
      message: 'On ajoute deploy, qui attend image (needs). Il demande à Render de lancer la nouvelle image.'
    },
    {
      ev: PR,
      states: { test: 'ok', image: 'skip', deploy: 'skip' },
      hl: ['deploy:needs'],
      why: { image: 'pas un push', deploy: 'image ignorée' },
      fx: { pr: [['✓ fusion possible', 'ok']], reg: R0, prod: D0 },
      message: "Sur une PR, image est ignoré, donc deploy aussi : un job ignoré entraîne ceux qui l'attendent. La prod ne bouge pas."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'run' },
      why: {},
      fx: { pr: MERGED, reg: R0, prod: D0 },
      message: 'On fusionne dans main : test passe, image construit et publie l\'image.'
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'ok', deploy: 'run' },
      hl: ['deploy:needs'],
      why: {},
      fx: {
        pr: MERGED,
        reg: [[OLD], [NEW, 'new']],
        prod: [[`en ligne : ${OLD}`], ['/version → 9f8e7d6 : on attend', 'wait']]
      },
      message: 'deploy appelle Render avec sha-a1b2c3d, puis interroge /version jusqu\'à voir le nouveau sha.'
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'ok', deploy: 'ok' },
      why: {},
      fx: { pr: MERGED, reg: [[OLD], [NEW]], prod: [[`en ligne : ${NEW}`, 'new ok']] },
      message: 'La prod répond a1b2c3d : deploy passe au vert. Le commit fusionné est en ligne, sans geste manuel.'
    }
  ]
}

// Chapitre 5 (notifications) : + notify-ok / notify-ko — if: failure().
export const jobRunNotify = {
  groups: [cell('test'), cell('image'), cell('deploy'), cell('notify-ok', 'notify-ko')],
  effects: [pr, reg, prod, disc],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { pr: [], reg: R0, prod: D0, disc: [] },
      message: "On ajoute deux jobs de notification : notify-ok après un déploiement réussi, notify-ko si quelque chose échoue."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'ok', deploy: 'ok', 'notify-ok': 'ok', 'notify-ko': 'skip' },
      hl: ['notify-ok:needs'],
      why: { 'notify-ko': 'aucun échec' },
      fx: {
        pr: MERGED,
        reg: [[OLD], [NEW, 'new']],
        prod: [[`en ligne : ${NEW}`, 'new ok']],
        disc: [['✅ déployé (a1b2c3d)', 'new ok msg']]
      },
      message: "Push sur main, tout est vert : notify-ok poste le message de succès. notify-ko est ignoré, il n'y a pas d'échec."
    },
    {
      ev: PR2,
      states: { test: 'run' },
      why: {},
      fx: {
        pr: [['check test en cours…', 'wait']],
        reg: [[OLD], [NEW]],
        prod: [[`en ligne : ${NEW}`]],
        disc: [['✅ déployé (a1b2c3d)', 'ok msg']]
      },
      message: 'Nouvelle PR, avec un bug : les votes comptent double.'
    },
    {
      ev: PR2,
      states: { test: 'fail', image: 'skip', deploy: 'skip', 'notify-ok': 'skip', 'notify-ko': 'ok' },
      hl: ['notify-ko:if'],
      why: { image: 'test en échec', deploy: 'image ignorée', 'notify-ok': 'deploy ignoré' },
      fx: {
        pr: [['✗ fusion bloquée', 'no']],
        reg: [[OLD], [NEW]],
        prod: [[`en ligne : ${NEW}`]],
        disc: [['✅ déployé (a1b2c3d)', 'ok msg'], ['❌ échec (c3d4e5f) · lien du run', 'new no msg']]
      },
      message: "Test rouge : tout s'arrête, la prod ne bouge pas. Seul notify-ko, avec if: failure(), se déclenche."
    }
  ]
}
