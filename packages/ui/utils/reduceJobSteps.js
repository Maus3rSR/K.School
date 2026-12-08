// Réduit des étapes { ev?, states?, why?, hl?, fx?, message?, cmd? } en un
// état « jobs + effets ». Pur : ne mute ni `state` ni `step`, retourne
// toujours un nouvel objet.
// `jobIds` = identifiants de tous les jobs affichés (cartes du composant) ;
// `states` = { jobId: 'idle' | 'run' | 'ok' | 'fail' | 'skip' } (défaut idle) ;
// `why` = { jobId: raison } affichée sur les jobs sautés ;
// `hl` = ['jobId:cléDeCondition'] pour surligner une condition ;
// `fx` = { cléDePanneau: [[texte, classes?], …] }, fusionnée panneau par
// panneau (un panneau absent garde son contenu, [] l'efface).
// `ev` est remplacé (null = pas de puce) ; `message` / `cmd` se reportent.

const STATUSES = ['idle', 'run', 'ok', 'fail', 'skip']

export function initialJobState() {
  return { ev: null, states: {}, why: {}, hl: [], fx: {}, message: '', cmd: '' }
}

export function reduceJobSteps(state, step, jobIds) {
  const states = {}
  for (const id of jobIds || []) {
    const value = step.states?.[id]
    states[id] = STATUSES.includes(value) ? value : 'idle'
  }
  return {
    ev: step.ev ?? null,
    states,
    why: step.why ?? {},
    hl: step.hl ?? [],
    fx: { ...state.fx, ...(step.fx || {}) },
    message: step.message ?? state.message,
    cmd: step.cmd ?? state.cmd
  }
}
