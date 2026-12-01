// Réduit des étapes { op: 'run' | 'write' | 'stop' | 'start' | 'rm', name,
// item?, message?, cmd? } en un état « modèle → instances ».
// Pur : ne mute ni `state` ni `step`, retourne toujours un nouvel objet.
// `message` / `cmd` se reportent d'une étape à l'autre quand l'étape
// ne les précise pas.

export function initialInstanceState() {
  return { instances: [], message: '', cmd: '' }
}

export function reduceInstanceSteps(state, step) {
  const instances = state.instances.slice()
  const index = instances.findIndex((instance) => instance.name === step.name)
  switch (step.op) {
    case 'run':
      if (index === -1)
        instances.push({ name: step.name, status: 'on', items: [] })
      break
    case 'write':
      if (index !== -1 && step.item && !instances[index].items.includes(step.item)) {
        const target = instances[index]
        instances[index] = { ...target, items: [...target.items, step.item] }
      }
      break
    case 'stop':
    case 'start':
      if (index !== -1)
        instances[index] = { ...instances[index], status: step.op === 'stop' ? 'off' : 'on' }
      break
    case 'rm':
      if (index !== -1)
        instances.splice(index, 1)
      break
  }
  return {
    instances,
    message: step.message ?? state.message,
    cmd: step.cmd ?? state.cmd
  }
}
