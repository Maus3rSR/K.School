// Réduit des étapes { event?, change?, mode?, message?, cmd? } en un état
// « deux piles de couches + chrono de build ». Pur : ne mute ni `state` ni
// `step`, retourne toujours un nouvel objet.
// `stacks` (prop du composant) décrit chaque pile :
// { title, tone, layers: [{ text, files, secs }] } — `files` = groupes de
// changements qui invalident la couche ('code', 'pkg'…), `secs` = temps de
// build compté quand la couche est 'built' ou 'rebuilt'.
// `mode` : 'todo' (rien construit) | 'built' (premier build) | 'rebuild'
// (recalcul après `change`). En 'built', `change` ne fait que cerner les
// couches concernées ; en 'rebuild', la première couche touchée et toutes
// celles dessous passent en 'rebuilt', les autres en 'cached'.
// `event` / `message` / `cmd` : 'event' est remplacé (null = pas de puce),
// `message` / `cmd` se reportent quand l'étape ne les précise pas.

const EMPTY = { state: 'todo', changed: false }

function layerStates(stack, step) {
  if (step.mode === 'built')
    return stack.layers.map((layer) => ({
      state: 'built',
      changed: !!step.change && (layer.files || []).includes(step.change)
    }))
  if (step.mode === 'rebuild' && step.change) {
    const first = stack.layers.findIndex((layer) => (layer.files || []).includes(step.change))
    if (first === -1)
      return stack.layers.map(() => ({ state: 'cached', changed: false }))
    return stack.layers.map((layer, j) => ({
      state: j < first ? 'cached' : 'rebuilt',
      changed: j === first
    }))
  }
  if (step.mode === 'rebuild')
    return stack.layers.map(() => ({ state: 'cached', changed: false }))
  return stack.layers.map(() => ({ ...EMPTY }))
}

export function initialLayerState(stacks) {
  return {
    event: null,
    message: '',
    cmd: '',
    anim: false,
    layers: (stacks || []).map((stack) => stack.layers.map(() => ({ ...EMPTY })))
  }
}

export function reduceLayerSteps(state, step, stacks) {
  return {
    event: step.event ?? null,
    message: step.message ?? state.message,
    cmd: step.cmd ?? state.cmd,
    anim: step.anim ?? false,
    layers: (stacks || []).map((stack) => layerStates(stack, step))
  }
}
