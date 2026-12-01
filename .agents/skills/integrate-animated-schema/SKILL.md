---
name: integrate-animated-schema
description: Intégrer un schéma animé externe (HTML/JS/SVG/Lottie autonome) dans un deck Slidev en le convertissant en composants réutilisables du design system. Invoquer quand on doit reprendre une animation ou un schéma interactif trouvé hors du deck (fichier HTML, CodePen, générateur…).
---

# Intégrer un schéma animé externe dans Slidev

Objectif : transformer une démo animée autonome en composant(s) `packages/ui`, piloté par les **clics Slidev** — jamais de minuteur, de boutons ni d'API `postMessage`/hash.

## 1. Auditer la source

- Lire le fichier en entier : relever le **scénario** (étapes, ordre, messages), les **données** (noms, libellés, constantes), le **rendu** (DOM/CSS) et la **mécanique** (timers, événements, état mutable).
- L'état mutable (`let C=[]`, `setTimeout`, `addEventListener`) doit devenir une **fonction pure du clic** : `state = reduce(initial, steps[0..n])`.

## 2. Tableau de correspondance (source → design system)

| Source HTML animée | Cible Slidev / addon |
|---|---|
| Palette, polices, `clamp()`, `vw`, `light-dark()` | `var(--slidev-theme-primary, #4f8ef7)`, palette `#00b5ff #00a96e #ffbe00 #a855f7 #ff5861 #94a3b8`, `color-mix(in srgb, …)`, rayons 10px, `rem`/`em` |
| Couleur « en marche » / « arrêté » | vert `#00a96e` / gris `#94a3b8` + opacité |
| Boutons « Étape suivante » / « Recommencer » | **supprimés** — navigation = clics |
| `setTimeout`, `setInterval`, `requestAnimationFrame` | supprimés — état recalculé par clic |
| `postMessage`, `hash #demo`, `window.*` | supprimés — l'état ne sort pas de la slide |
| `prefers-reduced-motion` | conservé (`@media` dans chaque composant) |
| Libellés, messages, commandes | **props** du composant (données, pas code en dur) |

## 3. Inventaire de réutilisation AVANT de créer

Chercher dans `packages/ui/components/` et `references/composants.md` : `Terminal`, `CommandLine`, `Steps`, `TableLinks`, `Panorama`… Réutiliser ou **extraire** une brique (ex. ligne de commande → `<CommandLine>`) plutôt que dupliquer. Critères pour un nouveau composant : ≥ 2 usages plausibles, libellés en props, pas de vocabulaire métier dans le nom.

## 4. Construire

- **Composable** `packages/ui/composables/useClickSteps.js` : `useClickSteps(steps, reducer, initial)` → `{ state, step }`. `steps` = tableau déclaratif `{ op, … }`, `reducer` **pur** (jamais de mutation). Enregistre `steps.length` clics via `$clicksContext.register` pendant `setup()` — les `v-click` déjà passés dans le document sont comptés avant, les suivants après.
- **Données** des étapes dans `courses/<Cours>/references/<sujet>.ts` (`export default [...]`) — importées par `<script setup>` dans la slide, jamais dans le package.
- **Composition** : petit composant par rôle (badge, carte modèle, carte instance) + un composant d'orchestration ; transitions CSS pour l'entrée/sortie des éléments.
- **Séquencement pédagogique** : si la démo montre des commandes/notions pas encore introduites, ajouter une prop style `showCommands` (défaut `true`, `false` sur la slide concernée) — ne pas retirer la donnée, juste la masquer.
- **a11y** : `aria-live="polite"` sur la légende, SVG décoratifs `aria-hidden`, `prefers-reduced-motion` sur chaque animation.

## 5. Checklist

- [ ] Scénario extrait en `steps` déclaratives + reducer pur (testable : rejouer depuis 0 donne le même état)
- [ ] Aucun timer / bouton / postMessage / hash résiduel
- [ ] Palette et unités du design system (clair **et** sombre vérifiés)
- [ ] `showCommands`-like si des commandes ne sont pas encore introduites
- [ ] Export dans `packages/ui/index.ts` + `files` de `package.json` (si nouveau dossier)
- [ ] Doc dans `references/composants.md` + tableau « Besoin → composant » du skill `slides` + démo `courses/Pilote`
- [ ] Build du cours + clic-through 0→N puis retour arrière, captures clair/sombre

## Cas d'école

`/mnt/c/Users/unfri/Downloads/Image et conteneurs.html` → `<ModelInstances>` (slide « Une image, des conteneurs » de `courses/Automation/sections/01-containers/02-image-conteneur.md`, données dans `references/image-conteneur.ts`, `showCommands=false` car `docker exec/stop/rm` arrivent plus tard dans le chapitre).
