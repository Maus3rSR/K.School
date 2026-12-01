---
name: ui-package
description: Conventions du package packages/ui (@k.school/slidev-addon-ui) — design system, anatomie d'un composant Vue, règles de dépendances et checklist d'ajout. Invoquer quand on crée ou modifie un composant, un composable ou un utilitaire dans packages/ui.
---

# packages/ui — conventions du design system Slidev

Package `@k.school/slidev-addon-ui` : composants Vue réutilisables des decks K.School. Doc d'usage pour les auteurs de slides : `.agents/skills/slides/references/composants.md`.

## Design system

- **Couleurs** : palette `#00b5ff #00a96e #ffbe00 #a855f7 #ff5861 #94a3b8` ; la couleur « métier » vient de `var(--slidev-theme-primary, #4f8ef7)` ; « actif/en marche » = `#00a96e`, « inactif/arrêté » = `#94a3b8` + opacité.
- **Fonds teintés** : `color-mix(in srgb, <couleur> N%, transparent)` — jamais de hex de fond opaque.
- **Géométrie** : rayons `10px` (petits éléments `6px`/`99px` pilule), unités `rem`/`em` (la slide est un canvas mis à l'échelle — **jamais** `px` pour les tailles de contenu, `vw`/`vh`/`clamp`).
- **Clair/sombre** : pas de couleur de texte en dur sur fond clair ; préférer `currentColor` et les teintes de la palette qui passent dans les deux thèmes. Vérifier les deux.
- **Mouvement** : animations CSS courtes ; `@media (prefers-reduced-motion: reduce)` dans chaque composant animé.

## Anatomie d'un composant

- `<script setup>` en **JS** (pas de TS), `defineProps` avec `type` + `default`/`validator`.
- Styles **`scoped`** ; une exception documentée : `styles/index.css` pour les styles partagés (ex. `.tok-*` des commandes).
- Libellés et messages = **props** ; jamais de vocabulaire métier (Docker, HTTP…) dans les noms — composant générique.
- a11y : `aria-live` sur les zones qui changent au clic, décorations SVG `aria-hidden`.
- États pilotés par les clics : `<script setup>` + `useClickSteps` (composable maison), état = fonction pure du clic — pas de `setTimeout`.

## Dépendances (règles strictes)

- Imports **relatifs uniquement** à l'intérieur du package : `../components/X.vue`, `../composables/…`, `../utils/…`. Rien ne doit importer vers `courses/` (les données métier arrivent par props depuis la slide).
- **Aucun cycle** : composants → composants/utilitaires/composables ; `utils/` et `composables/` ne doivent pas importer de `components/`.
- `@slidev/client` est utilisé sans être déclaré (résolution par le deck hôte, comme `TableLinks`) — ne pas l'ajouter aux deps sans besoin.
- `shiki` est la seule dépendance npm (coloration `lang` de `CommandLine`/`Terminal`, chargée à la demande).

## Checklist d'ajout

- [ ] Créer `components/<Nom>.vue` (ou `composables/` / `utils/` selon le rôle)
- [ ] Export dans `index.ts` (ordre logique) ; si nouveau dossier → `files` de `package.json`
- [ ] Doc dans `.agents/skills/slides/references/composants.md` (format `### \`<Nom>\` — tagline` + exemple + props + « Quand »)
- [ ] Ligne dans le tableau « Besoin → composant » de `.agents/skills/slides/SKILL.md`
- [ ] Slide de démo dans `courses/Pilote` (données en ligne ou `references/` du cours)
- [ ] `rtk pnpm --filter @k.school/<cours> build` + vérif clair/sombre au clic

## Commandes de vérification

```bash
export PATH="$HOME/.vite-plus/js_runtime/node/24.22.1/bin:$PATH"
rtk pnpm --filter @k.school/automation build:containers   # build d'un deck
rtk pnpm --filter @k.school/pilote build                  # build du cours de démo
cd courses/Automation && rtk pnpm dev:containers          # dev server :3030
```

Graphe d'imports : imports relatifs entre `components/`, `composables/`, `utils/` ; aucun cycle ; aucun import vers `courses/`.
