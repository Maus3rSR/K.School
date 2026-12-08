<script setup>
import { computed } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialJobState, reduceJobSteps } from '../utils/reduceJobSteps.js'
import StepCaption from './StepCaption.vue'

// Fait défiler des jobs conditionnels (needs / if) et leurs effets : chaque
// job passe par les états « en attente », « en cours… », « réussi »,
// « échec » ou « ignoré » (hachuré, avec la raison), et les panneaux
// d'effets reflètent ce qui a été touché (PR, registre, prod, messagerie…).
// `groups` : cellules de jobs affichées côte à côte, chaque cellule =
// [{ id, conds: [{ key, value }] }] ; `effects` : panneaux
// [{ key, title, lines? [[texte, classes?]…] }] — `lines` = contenu par
// défaut quand l'étape ne fournit rien pour la clé.
// Étapes : { ev?, states? { jobId: état }, why? { jobId: raison },
// hl? ['jobId:cléDeCondition'], fx? { cléPanneau: [[texte, classes?]…] },
// message?, cmd? } — voir reduceJobSteps pour la sémantique exacte.
const props = defineProps({
  steps: {
    type: Array,
    required: true
  },
  groups: {
    type: Array,
    required: true
  },
  effects: {
    type: Array,
    required: true
  },
  labels: {
    type: Object,
    default: () => ({
      idle: 'en attente',
      run: 'en cours…',
      ok: '✓ réussi',
      fail: '✗ échec',
      skip: 'ignoré'
    })
  },
  showCommands: {
    type: Boolean,
    default: true
  }
})

const jobIds = computed(() =>
  props.groups.flatMap((cell) => cell.map((job) => job.id))
)

const { state } = useClickSteps(
  () => props.steps,
  (current, step) => reduceJobSteps(current, step, jobIds.value),
  initialJobState()
)

function jobStatus(jobId) {
  return state.value.states[jobId] || 'idle'
}

function statusLabel(jobId) {
  const status = jobStatus(jobId)
  if (status === 'skip') {
    const why = state.value.why[jobId]
    return why ? `${props.labels.skip} : ${why}` : props.labels.skip
  }
  return props.labels[status] || status
}

function isHighlighted(jobId, key) {
  return state.value.hl.includes(`${jobId}:${key}`)
}

function panelLines(effect) {
  const lines = state.value.fx[effect.key]
  return lines && lines.length ? lines : (effect.lines || [])
}

const captionChips = computed(() =>
  state.value.ev ? [{ text: state.value.ev, kind: 'info' }] : []
)
</script>

<template>
  <div class="jr-root">
    <div
      class="jr-row jr-row--jobs"
      :style="{ gridTemplateColumns: `repeat(${groups.length}, minmax(0, 1fr))` }"
    >
      <div v-for="(cell, ci) in groups" :key="ci" class="jr-cell">
        <div
          v-for="job in cell"
          :key="job.id"
          class="jr-job"
          :class="`jr-job--${jobStatus(job.id)}`"
        >
          <div class="jr-name">{{ job.id }}</div>
          <div class="jr-cond">
            <div v-for="cond in job.conds" :key="cond.key" class="jr-condline">
              <b :class="{ 'jr-hl': isHighlighted(job.id, cond.key) }">{{ cond.key }}:</b> {{ cond.value }}
            </div>
          </div>
          <span class="jr-st">{{ statusLabel(job.id) }}</span>
        </div>
      </div>
    </div>
    <div
      class="jr-row jr-row--fx"
      :style="{ gridTemplateColumns: `repeat(${effects.length}, minmax(0, 1fr))` }"
    >
      <div v-for="effect in effects" :key="effect.key" class="jr-fx">
        <h3 class="jr-fx-title">{{ effect.title }}</h3>
        <div
          v-for="(line, li) in panelLines(effect)"
          :key="`${li}-${line[0]}`"
          class="jr-line"
          :class="line[1] || ''"
        >{{ line[0] }}</div>
      </div>
    </div>
    <StepCaption :message="state.message" :cmd="state.cmd" :chips="captionChips" :show-commands="showCommands" />
  </div>
</template>

<style scoped>
.jr-root {
  display: flex;
  flex-direction: column;
  gap: 0.55em;
}
.jr-row {
  display: grid;
  gap: 3.2%;
  min-height: 0;
}
.jr-row--jobs {
  align-items: stretch;
}
.jr-row--fx {
  align-items: start;
}
.jr-cell {
  display: flex;
  flex-direction: column;
  gap: 0.4em;
  min-width: 0;
  min-height: 0;
}
.jr-job {
  position: relative;
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.15em;
  padding: 0.45em 0.7em;
  border: 2px solid color-mix(in srgb, #94a3b8 40%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
  transition: background 0.3s, border-color 0.3s, opacity 0.3s;
}
.jr-row--jobs > .jr-cell:not(:last-child) > .jr-job::after {
  content: "→";
  position: absolute;
  right: -1.05em;
  top: 50%;
  transform: translateY(-50%);
  color: #94a3b8;
  font-size: 1.2em;
}
.jr-name {
  font-size: 1em;
  font-weight: 600;
}
.jr-cond {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.74em;
  line-height: 1.35;
  color: #94a3b8;
}
.jr-condline b {
  font-weight: 500;
  padding: 0 0.2em;
  border-radius: 4px;
  transition: background 0.3s, color 0.3s;
}
.jr-condline b.jr-hl {
  background: var(--slidev-theme-primary, #00b5ff);
  color: #fff;
}
.jr-st {
  margin-top: auto;
  align-self: flex-start;
  display: inline-flex;
  align-items: center;
  gap: 0.35em;
  font-size: 0.74em;
  font-weight: 500;
  padding: 0.1em 0.55em;
  border-radius: 99px;
  background: color-mix(in srgb, #94a3b8 14%, transparent);
  color: #94a3b8;
  white-space: nowrap;
}
.jr-job--run {
  border-color: var(--slidev-theme-primary, #00b5ff);
  animation: jr-pulse 1.2s infinite;
}
.jr-job--run .jr-st {
  background: var(--slidev-theme-primary, #00b5ff);
  color: #fff;
}
.jr-job--ok {
  border-color: #00a96e;
  background: color-mix(in srgb, #00a96e 12%, transparent);
}
.jr-job--ok .jr-st {
  background: #00a96e;
  color: #fff;
}
.jr-job--fail {
  border-color: #ff5861;
  background: color-mix(in srgb, #ff5861 10%, transparent);
}
.jr-job--fail .jr-st {
  background: #ff5861;
  color: #fff;
}
.jr-job--skip {
  border-style: dashed;
  background: repeating-linear-gradient(135deg, color-mix(in srgb, #94a3b8 10%, transparent) 0 0.5em, transparent 0.5em 1em);
  opacity: 0.75;
}
.jr-job--skip .jr-name {
  color: #94a3b8;
}
.jr-fx {
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 10%, transparent);
  padding: 0.45em 0.7em;
  display: flex;
  flex-direction: column;
  gap: 0.25em;
  overflow: hidden;
  min-width: 0;
}
.jr-fx-title {
  margin: 0;
  font-size: 0.74em;
  font-weight: 500;
  color: #94a3b8;
}
.jr-line {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.76em;
  padding: 0.15em 0.45em;
  border-radius: 6px;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
  overflow-wrap: anywhere;
}
.jr-line.msg {
  font-family: Inter, system-ui, sans-serif;
}
.jr-line.new {
  animation: jr-pop 0.4s;
  outline: 2px solid var(--slidev-theme-primary, #00b5ff);
}
.jr-line.ok {
  color: #00a96e;
}
.jr-line.no {
  color: #ff5861;
}
.jr-line.wait {
  color: var(--slidev-theme-primary, #00b5ff);
}
@keyframes jr-pop {
  from {
    opacity: 0;
    transform: translateY(0.4em);
  }
}
@keyframes jr-pulse {
  50% {
    box-shadow: 0 0 0 5px color-mix(in srgb, var(--slidev-theme-primary, #00b5ff) 20%, transparent);
  }
}
@media (prefers-reduced-motion: reduce) {
  .jr-job--run,
  .jr-line.new {
    animation: none;
  }
}
</style>
