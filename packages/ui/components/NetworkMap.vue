<script setup>
import { computed, onMounted, ref } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialNetworkState, reduceNetworkSteps } from '../utils/reduceNetworkSteps.js'
import StepCaption from './StepCaption.vue'

// Schéma « deux nœuds sur une machine hôte » : une zone réseau optionnelle,
// deux boîtes, un paquet animé le long d'un trajet et un badge de résultat.
// Étapes : { net?, path? 'peer' | 'self' | 'stub', label?,
// result? { state: 'ok' | 'ko', text }, mark? 'cross', message?, cmd? }.
// `net` se reporte tant qu'aucune étape ne le coupe ; `path`, `label`,
// `result`, `mark` décrivent le trajet affiché (null = aucun paquet) ;
// `message` / `cmd` se reportent quand l'étape ne les précise pas.
const props = defineProps({
  steps: {
    type: Array,
    required: true
  },
  nodes: {
    type: Object,
    required: true
  },
  network: {
    type: String,
    default: ''
  },
  zoneLabel: {
    type: String,
    default: 'réseau'
  },
  hostLabel: {
    type: String,
    default: 'Machine hôte'
  },
  ariaLabel: {
    type: String,
    default: 'Schéma réseau'
  },
  showCommands: {
    type: Boolean,
    default: true
  }
})

const { state } = useClickSteps(() => props.steps, reduceNetworkSteps, initialNetworkState())

const PATHS = {
  peer: 'M380,230 L615,230',
  stub: 'M380,230 L500,230',
  self: 'M300,160 C300,60 200,60 200,160'
}
const LABEL_POS = {
  peer: { x: 497, y: 214, anchor: 'middle' },
  stub: { x: 440, y: 214, anchor: 'middle' },
  self: { x: 318, y: 118, anchor: 'start' }
}
const RESULT_AT = {
  peer: [750, 345],
  self: [250, 345],
  stub: [512, 258]
}

const boxes = computed(() => [
  { node: props.nodes.left, x: 120 },
  { node: props.nodes.right, x: 620 }
])

const pathD = computed(() => (state.value.path ? PATHS[state.value.path] : ''))
const labelPos = computed(() => (state.value.path ? LABEL_POS[state.value.path] : null))
const resultAt = computed(() => (state.value.path ? RESULT_AT[state.value.path] : null))
const resultWidth = computed(() =>
  state.value.result ? state.value.result.text.length * 11 + 28 : 0
)
const sceneKey = computed(() =>
  `${state.value.path}|${state.value.label || ''}|${state.value.result ? state.value.result.text : ''}`
)

const reducedMotion = ref(false)
onMounted(() => {
  reducedMotion.value = window.matchMedia('(prefers-reduced-motion: reduce)').matches
})
</script>

<template>
  <div class="nm-root">
    <div class="nm-fig">
      <svg viewBox="0 0 1000 320" preserveAspectRatio="xMidYMid meet" role="img" :aria-label="ariaLabel">
        <rect class="nm-host" x="12" y="12" width="976" height="296" rx="22" />
        <text class="nm-lbl" x="36" y="46">{{ hostLabel }}</text>
        <template v-if="state.net">
          <rect class="nm-net" x="80" y="62" width="840" height="236" rx="18" />
          <text class="nm-netlbl" x="896" y="100" text-anchor="end">{{ zoneLabel }} {{ network }}</text>
        </template>
        <g transform="translate(0,-60)">
        <g v-for="(box, i) in boxes" :key="i">
          <rect
            class="nm-box"
            :class="i === 0
              ? (state.result ? `nm-box--${state.result.state}` : '')
              : (state.result?.state === 'ok' ? 'nm-box--ok' : '')"
            :x="box.x" y="160" width="260" height="140" rx="16"
          />
          <text class="nm-t" :x="box.x + 24" y="205">{{ box.node.name }}</text>
          <text class="nm-s" :x="box.x + 24" y="235">{{ box.node.sub }}</text>
          <text v-if="box.node.port" class="nm-m" :x="box.x + 24" y="275">{{ box.node.port }}</text>
        </g>
        <g v-if="state.path" :key="sceneKey">
          <path
            class="nm-path"
            :class="`nm-path--${state.result?.state || 'idle'}`"
            :d="pathD"
          />
          <text
            v-if="state.label && labelPos"
            class="nm-mlbl"
            :x="labelPos.x" :y="labelPos.y" :text-anchor="labelPos.anchor"
          >{{ state.label }}</text>
          <circle class="nm-pk" r="9">
            <animateMotion v-if="!reducedMotion" dur="1.1s" fill="freeze" :path="pathD" />
          </circle>
          <g v-if="state.mark === 'cross' && resultAt" class="nm-res nm-res--no">
            <text class="nm-cross" :x="resultAt[0] - 10" :y="resultAt[1] - 36">✕</text>
          </g>
          <g v-if="state.result && resultAt" class="nm-res" :class="`nm-res--${state.result.state}`">
            <rect
              :x="resultAt[0] - resultWidth / 2" :y="resultAt[1] - 18"
              :width="resultWidth" height="34" rx="8"
            />
            <text :x="resultAt[0]" :y="resultAt[1] + 5" text-anchor="middle">{{ state.result.text }}</text>
          </g>
        </g>
        </g>
      </svg>
    </div>
    <StepCaption :message="state.message" :cmd="state.cmd" :show-commands="showCommands" />
  </div>
</template>

<style scoped>
.nm-root {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.nm-fig {
  position: relative;
  min-height: 0;
}
.nm-fig svg {
  display: block;
  width: 100%;
  height: auto;
}
.nm-host {
  fill: none;
  stroke: color-mix(in srgb, #94a3b8 55%, transparent);
  stroke-width: 2;
  stroke-dasharray: 8 6;
}
.nm-net {
  fill: color-mix(in srgb, var(--slidev-theme-primary, #00b5ff) 8%, transparent);
  stroke: var(--slidev-theme-primary, #00b5ff);
  stroke-width: 2;
  stroke-dasharray: 8 6;
  animation: nm-fade 0.5s;
}
.nm-lbl,
.nm-netlbl {
  font-family: Inter, system-ui, sans-serif;
  font-size: 17px;
  fill: #94a3b8;
}
.nm-netlbl {
  fill: var(--slidev-theme-primary, #00b5ff);
  font-weight: 500;
}
.nm-box {
  fill: color-mix(in srgb, #94a3b8 8%, transparent);
  stroke: color-mix(in srgb, #94a3b8 45%, transparent);
  stroke-width: 2;
  transition: stroke 0.3s;
}
.nm-box--ok {
  stroke: #00a96e;
}
.nm-box--no {
  stroke: #ff5861;
}
.nm-t {
  font-family: "Space Grotesk", Inter, system-ui, sans-serif;
  font-size: 26px;
  font-weight: 600;
  fill: currentColor;
}
.nm-s {
  font-family: Inter, system-ui, sans-serif;
  font-size: 17px;
  fill: #94a3b8;
}
.nm-m {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 18px;
  font-weight: 500;
  fill: #94a3b8;
}
.nm-path {
  fill: none;
  stroke: #94a3b8;
  stroke-width: 2;
  stroke-dasharray: 6 6;
}
.nm-path--ok {
  stroke: #00a96e;
}
.nm-path--ko {
  stroke: #ff5861;
}
.nm-mlbl {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 18px;
  font-weight: 500;
  fill: currentColor;
}
.nm-pk {
  fill: var(--slidev-theme-primary, #00b5ff);
}
.nm-res {
  animation: nm-fade 0.4s 1.2s backwards;
}
.nm-res rect {
  stroke: none;
}
.nm-res text {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 17px;
  font-weight: 500;
}
.nm-res--ok rect {
  fill: color-mix(in srgb, #00a96e 14%, transparent);
}
.nm-res--ok text {
  fill: #00a96e;
}
.nm-res--no rect {
  fill: color-mix(in srgb, #ff5861 12%, transparent);
}
.nm-res--no text {
  fill: #ff5861;
}
.nm-cross {
  font-family: Inter, system-ui, sans-serif;
  font-size: 30px;
  font-weight: 600;
  fill: #ff5861;
}
@keyframes nm-fade {
  from {
    opacity: 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .nm-net,
  .nm-res {
    animation: none;
  }
}
</style>
