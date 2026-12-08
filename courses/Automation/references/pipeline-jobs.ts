// Scénarios des slides <JobRun> (« Un push, un job », « Une PR, un test »,
// « PR ou push : quels jobs tournent ? », « Sur une PR, la prod ne bouge pas »,
// « Quel job notifie, et quand ? »), un par chapitre, cumulatifs : ch1 hello,
// ch2 test, ch3 + image, ch4 + deploy, ch5 + notify — `groups` = cellules de
// jobs (needs/if), `effects` = panneaux d'effets avec leur contenu par défaut,
// `steps` = les clics.
// Chaque étape = { ev, states { jobId: 'idle'|'run'|'ok'|'fail'|'skip' },
// why { jobId: raison }, hl ['jobId:clé'], fx { cléPanneau: [[texte, classes?]] },
// message } — un job absent de `states` est « idle », un panneau d'effet
// absent ou vide reprend son contenu par défaut.
const OLD = 'sha-9f8e7d6'
const NEW = 'sha-a1b2c3d'
const PR = 'pull_request · fix-typo'
const PUSH = 'push · main'
const PR2 = 'pull_request · votes-x2'
const PR_FIX = 'pull_request · fix-typo (corrigée)'
const P0 = [['—']]
const R0 = [[OLD]]
const D0 = [[`en ligne : ${OLD}`]]
const MERGED = [['fusionnée dans main', 'ok']]

const JOBS = {
  hello: { id: 'hello', conds: [{ key: 'on', value: 'push' }] },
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

// Chapitre 1 (anatomie) : un seul job hello — on: push.
export const jobRunHello = {
  groups: [cell('hello')],
  effects: [{ key: 'actions', title: "L'onglet Actions", lines: [['aucun run']] }],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { actions: [] },
      message: "Un workflow, un job : hello. Il se déclenche quand l'événement on: arrive."
    },
    {
      ev: PUSH,
      states: { hello: 'run' },
      why: {},
      fx: { actions: [['run en cours…', 'wait']] },
      message: 'Un push sur main : GitHub lance le job hello.'
    },
    {
      ev: PUSH,
      states: { hello: 'ok' },
      why: {},
      fx: { actions: [['✓ hello · 12 s', 'ok']] },
      message: "Le run apparaît dans l'onglet Actions, avec ses logs."
    }
  ]
}

// Chapitre 2 (CI) : un seul job test — on: pull_request, push.
export const jobRunTest = {
  groups: [cell('test')],
  effects: [pr],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { pr: [] },
      message: 'Le job test se lance sur chaque pull request.'
    },
    {
      ev: PR,
      states: { test: 'run' },
      why: {},
      fx: { pr: [['check test en cours…', 'wait']] },
      message: 'La pull request est ouverte : le job test démarre.'
    },
    {
      ev: PR,
      states: { test: 'fail' },
      why: {},
      fx: { pr: [['✗ fusion bloquée', 'no']] },
      message: 'Test rouge : la PR ne peut pas être fusionnée.'
    },
    {
      ev: PR_FIX,
      states: { test: 'ok' },
      why: {},
      fx: { pr: [['✓ fusion possible', 'ok']] },
      message: 'On corrige, le test repasse : la fusion est possible.'
    }
  ]
}

// Chapitre 3 (CI) : test puis image — needs + if: push.
// Les tags sha-… ne sont pas encore introduits : le panneau GHCR de ce
// scénario utilise des libellés génériques (OLD/NEW restent pour ch4-ch5).
const PREV_IMG = 'image précédente'
const NEW_IMG = 'nouvelle image'
const R0_CI = [[PREV_IMG]]
const regCi = { key: 'reg', title: 'GHCR (les images)', lines: R0_CI }

export const jobRunCi = {
  groups: [cell('test'), cell('image')],
  effects: [pr, regCi],
  steps: [
    {
      ev: null,
      states: {},
      why: {},
      fx: { pr: [], reg: R0_CI },
      message: 'Deux jobs : test, puis image. image attend test (needs) et ne tourne que sur un push (if).'
    },
    {
      ev: PR,
      states: { test: 'run' },
      why: {},
      fx: { pr: [['check test en cours…', 'wait']], reg: R0_CI },
      message: 'On ouvre une pull request : le job test démarre.'
    },
    {
      ev: PR,
      states: { test: 'ok', image: 'skip' },
      hl: ['image:if'],
      why: { image: 'pas un push' },
      fx: { pr: [['✓ fusion possible', 'ok']], reg: R0_CI },
      message: "Tests verts, mais une PR n'est pas un push : image est ignoré. Aucune image n'est publiée pour une simple proposition."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'run' },
      hl: ['image:if'],
      why: {},
      fx: { pr: MERGED, reg: R0_CI },
      message: "On fusionne : c'est un push sur main. test repasse, puis image démarre."
    },
    {
      ev: PUSH,
      states: { test: 'ok', image: 'ok' },
      why: {},
      fx: { pr: MERGED, reg: [[PREV_IMG], [NEW_IMG, 'new']] },
      message: 'Une nouvelle image est publiée sur GHCR.'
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
