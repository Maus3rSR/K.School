// Réduit des étapes { net?, path?, label?, result?, mark?, message?, cmd? }
// en un état « hôte + deux nœuds + paquet ».
// Pur : ne mute ni `state` ni `step`, retourne toujours un nouvel objet.
// `net` = zone réseau visible (se reporte tant qu'aucune étape ne la coupe) ;
// `path` = trajet du paquet ('peer' | 'self' | 'stub' | null) ;
// `label` = libellé sur le trajet ; `result` = badge résultat
// ({ state: 'ok' | 'ko', text }) ; `mark` = marqueur ('cross') ;
// `message` / `cmd` se reportent quand l'étape ne les précise pas.

export function initialNetworkState() {
  return {
    net: false,
    path: null,
    label: null,
    result: null,
    mark: null,
    message: '',
    cmd: ''
  }
}

export function reduceNetworkSteps(state, step) {
  return {
    net: step.net ?? state.net,
    path: step.path ?? null,
    label: step.label ?? null,
    result: step.result ?? null,
    mark: step.mark ?? null,
    message: step.message ?? state.message,
    cmd: step.cmd ?? state.cmd
  }
}
