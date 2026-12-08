// Réduit des étapes { event?, images?, latest?, prod?, isNew?, bug?, anon?,
// message?, cmd? } en un état « étagère d'images étiquetées ».
// Pur : ne mute ni `state` ni `step`, retourne toujours un nouvel objet.
// `images` = identifiants des images présentes, dans l'ordre des emplacements ;
// `latest` / `prod` = identifiant portant chaque étiquette mobile (null =
// aucune) ; `isNew` / `bug` = mise en évidence ; `anon` = mode « seuls les
// noms mobiles restent lisibles ». `event` est remplacé (null = pas de puce) ;
// `message` / `cmd` se reportent quand l'étape ne les précise pas.

export function initialTagState() {
  return {
    event: null,
    images: [],
    latest: null,
    prod: null,
    isNew: null,
    bug: null,
    anon: false,
    message: '',
    cmd: ''
  }
}

export function reduceTagSteps(state, step) {
  return {
    event: step.event ?? null,
    images: step.images ?? [],
    latest: step.latest ?? null,
    prod: step.prod ?? null,
    isNew: step.isNew ?? null,
    bug: step.bug ?? null,
    anon: step.anon ?? false,
    message: step.message ?? state.message,
    cmd: step.cmd ?? state.cmd
  }
}
