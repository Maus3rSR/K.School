<script setup>
import { computed } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialLayerState, reduceLayerSteps } from '../utils/reduceLayerSteps.js'
import StepCaption from './StepCaption.vue'

// Compare deux piles de couches (ex. deux ordres d'instructions de build) :
// chaque étape passe les couches en « construit », « CACHED » ou
// « reconstruit » et met à jour le temps de build affiché.
// `stacks` : [{ title, tone: 'ok' | 'warn' | 'ko' | 'info',
// layers: [{ text, files?, secs? }] }] — `files` = groupes de changements
// qui invalident la couche, `secs` = temps compté quand elle est (re)construite.
// Étapes : { event?, change?, mode? 'todo' | 'built' | 'rebuild', anim?,
// message?, cmd? } — voir reduceLayerSteps pour la sémantique exacte.
const props = defineProps({
  stacks: {
    type: Array,
    required: true
  },
  steps: {
    type: Array,
    required: true
  },
  timeLabel: {
    type: String,
    default: 'build'
  },
  labels: {
    type: Object,
    default: () => ({
      todo: 'à construire',
      built: 'construit',
      cached: 'CACHED',
      rebuilt: 'reconstruit'
    })
  },
  showCommands: {
    type: Boolean,
    default: true
  }
})

const { state } = useClickSteps(
  () => props.steps,
  (current, step) => reduceLayerSteps(current, step, props.stacks),
  initialLayerState(props.stacks)
)

const TONE_CLASS = {
  ok: 'ls-tone--ok',
  warn: 'ls-tone--warn',
  ko: 'ls-tone--ko',
  info: 'ls-tone--info'
}

const STATUS_CLASS = {
  todo: '',
  built: 'ls-layer--built',
  cached: 'ls-layer--cached',
  rebuilt: 'ls-layer--rebuilt'
}

function layerStatus(stackIndex, layerIndex) {
  return state.value.layers[stackIndex]?.[layerIndex] || { state: 'todo', changed: false }
}

function statusLabel(status) {
  return props.labels[status.state] || status.state
}

function stackTime(stackIndex) {
  const stack = props.stacks[stackIndex]
  const layers = state.value.layers[stackIndex] || []
  const total = stack.layers.reduce((sum, layer, j) => {
    const status = layers[j]?.state
    return sum + (status === 'built' || status === 'rebuilt' ? (layer.secs || 0) : 0)
  }, 0)
  if (layers.every((layer) => layer.state === 'todo')) return '—'
  if (total < 1) return '< 1 s'
  return `≈ ${Math.round(total)} s`
}

const captionChips = computed(() =>
  state.value.event ? [{ text: state.value.event, kind: 'info' }] : []
)
</script>

<template>
  <div class="ls-root">
    <div
      class="ls-cols"
      :style="{ gridTemplateColumns: `repeat(${stacks.length}, minmax(0, 1fr))` }"
    >
      <div v-for="(stack, i) in stacks" :key="i" class="ls-col">
        <div class="ls-head">
          <h3 class="ls-title" :class="TONE_CLASS[stack.tone] || ''">{{ stack.title }}</h3>
          <span class="ls-time"><small>{{ timeLabel }}</small>{{ stackTime(i) }}</span>
        </div>
        <div class="ls-stack">
          <div
            v-for="(layer, j) in stack.layers"
            :key="`${j}-${layerStatus(i, j).state}-${layerStatus(i, j).changed}`"
            class="ls-layer"
            :class="[
              STATUS_CLASS[layerStatus(i, j).state] || '',
              { 'ls-layer--changed': layerStatus(i, j).changed, 'ls-layer--anim': state.anim }
            ]"
            :style="state.anim ? { animationDelay: `${j * 0.18}s` } : null"
          >
            <span class="ls-n">{{ j + 1 }}</span>
            <span class="ls-t">{{ layer.text }}</span>
            <span class="ls-s">{{ statusLabel(layerStatus(i, j)) }}</span>
          </div>
        </div>
      </div>
    </div>
    <StepCaption :message="state.message" :cmd="state.cmd" :chips="captionChips" :show-commands="showCommands" />
  </div>
</template>

<style scoped>
.ls-root {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.ls-cols {
  display: grid;
  gap: 5%;
  min-height: 0;
}
.ls-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.ls-head {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 0.5em;
  margin-bottom: 0.5em;
}
.ls-title {
  margin: 0;
  font-size: 1.05em;
  font-weight: 600;
}
.ls-tone--ok {
  color: #00a96e;
}
.ls-tone--warn {
  color: #ffbe00;
}
.ls-tone--ko {
  color: #ff5861;
}
.ls-tone--info {
  color: var(--slidev-theme-primary, #00b5ff);
}
.ls-time {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1em;
  font-weight: 500;
  white-space: nowrap;
}
.ls-time small {
  font-family: Inter, system-ui, sans-serif;
  font-size: 0.7em;
  color: #94a3b8;
  margin-right: 0.4em;
}
.ls-stack {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.4em;
  min-height: 0;
}
.ls-layer {
  flex: 1;
  display: grid;
  grid-template-columns: 1.6em minmax(0, 1fr) auto;
  align-items: center;
  gap: 0.6em;
  padding: 0 0.8em;
  border: 1.5px solid color-mix(in srgb, #94a3b8 35%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 6%, transparent);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.85em;
  transition: background 0.3s, border-color 0.3s, color 0.3s;
  min-height: 0;
}
.ls-n {
  color: #94a3b8;
  font-family: Inter, system-ui, sans-serif;
}
.ls-s {
  font-family: Inter, system-ui, sans-serif;
  font-size: 0.85em;
  font-weight: 500;
  white-space: nowrap;
  color: #94a3b8;
}
.ls-layer--built {
  border-color: var(--slidev-theme-primary, #00b5ff);
}
.ls-layer--built .ls-s {
  color: var(--slidev-theme-primary, #00b5ff);
}
.ls-layer--cached {
  background: color-mix(in srgb, #00a96e 12%, transparent);
  border-color: #00a96e;
}
.ls-layer--cached .ls-s {
  color: #00a96e;
}
.ls-layer--rebuilt {
  background: color-mix(in srgb, #ffbe00 12%, transparent);
  border-color: #ffbe00;
}
.ls-layer--rebuilt .ls-s {
  color: #ffbe00;
}
.ls-layer--changed {
  box-shadow: 0 0 0 3px var(--slidev-theme-primary, #00b5ff);
}
.ls-layer--anim {
  animation: ls-fade 0.35s backwards;
}
@keyframes ls-fade {
  from {
    opacity: 0;
    transform: translateY(0.3em);
  }
}
@media (prefers-reduced-motion: reduce) {
  .ls-layer--anim {
    animation: none;
  }
}
</style>
