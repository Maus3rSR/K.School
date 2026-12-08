// Réduit des étapes { key, chip?, message?, term?, page?, ctr?, name?, rand?,
// pipe?, badge? } en un état « ligne de commande → scène ».
// Pur : ne mute ni `state` ni `step`, retourne toujours un nouvel objet.
// `key` = puce d'argument allumée ; `chip` = étiquette de légende
// ({ text, kind }) ; `term` = lignes du terminal ({ t, c?, late? }) ;
// `page` = contenu du navigateur ({ state, title?, sub? }) ;
// `ctr` = visibilité de la carte ('hidden' | 'up' | 'stopped') ;
// `badge` = pastille terminal ('blocked' | 'free').
// Seul `message` se reporte quand l'étape ne la précise pas.

export function initialCommandState() {
  return {
    key: null,
    chip: null,
    message: '',
    term: [],
    page: { state: 'idle' },
    ctr: 'hidden',
    name: '',
    rand: false,
    pipe: false,
    badge: null,
    focus: false
  }
}

export function reduceCommandSteps(state, step) {
  return {
    key: step.key ?? null,
    chip: step.chip ?? null,
    message: step.message ?? state.message,
    term: step.term ?? [],
    page: step.page ?? { state: 'idle' },
    ctr: step.ctr ?? 'hidden',
    name: step.name ?? '',
    rand: step.rand ?? false,
    pipe: step.pipe ?? false,
    badge: step.badge ?? null,
    focus: step.focus ?? false
  }
}
