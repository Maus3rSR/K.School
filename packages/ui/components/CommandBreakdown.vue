<script setup>
import { computed } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialCommandState, reduceCommandSteps } from '../utils/reduceCommandSteps.js'
import StepCaption from './StepCaption.vue'
import StatusBadge from './StatusBadge.vue'

// Déroule une ligne de commande argument par argument : les puces
// s'allument une à une et chaque étape fait évoluer trois panneaux
// (terminal, navigateur, conteneur). Étapes : { key, chip? { text, kind },
// message?, term? [{ t, c?, late? }], page? { state, title?, sub? },
// ctr? 'hidden' | 'up' | 'stopped', name?, rand?, pipe?, badge?
// 'blocked' | 'free', focus? }. Les lignes `late` du terminal sont masquées
// quand showCommands vaut false.
const props = defineProps({
  command: {
    type: String,
    default: 'docker run'
  },
  args: {
    type: Array,
    required: true
  },
  steps: {
    type: Array,
    required: true
  },
  terminalLabel: {
    type: String,
    default: 'Terminal'
  },
  browserLabel: {
    type: String,
    default: 'Navigateur'
  },
  containerLabel: {
    type: String,
    default: 'Conteneur'
  },
  url: {
    type: String,
    default: 'localhost:8080'
  },
  hostPort: {
    type: String,
    default: '8080'
  },
  containerPort: {
    type: String,
    default: '80'
  },
  image: {
    type: String,
    default: ''
  },
  imageLabel: {
    type: String,
    default: 'créé depuis l\'image'
  },
  containerNote: {
    type: String,
    default: ''
  },
  runningLabel: {
    type: String,
    default: 'En marche'
  },
  stoppedLabel: {
    type: String,
    default: 'Arrêté'
  },
  blockedLabel: {
    type: String,
    default: 'Terminal bloqué'
  },
  freeLabel: {
    type: String,
    default: 'Terminal libre'
  },
  showCommands: {
    type: Boolean,
    default: true
  }
})

const { state } = useClickSteps(() => props.steps, reduceCommandSteps, initialCommandState())

const termLines = computed(() =>
  state.value.term.filter((line) => props.showCommands || !line.late)
)
const captionChips = computed(() =>
  state.value.chip ? [{ text: state.value.chip.text, kind: state.value.chip.kind }] : []
)
const pageState = computed(() => state.value.page.state)
const ctrClass = computed(() => ({
  'cb-ctr--hidden': state.value.ctr === 'hidden',
  'cb-ctr--stopped': state.value.ctr === 'stopped',
  'cb-ctr--focus': state.value.focus
}))
</script>

<template>
  <div class="cb-root">
    <div class="cb-cmd">
      <span class="cb-prompt">$</span>
      <span class="cb-command">{{ command }}</span>
      <span
        v-for="arg in args"
        :key="arg.key"
        class="cb-chip"
        :class="{
          'cb-chip--on': state.key === arg.key,
          'cb-chip--dim': !!state.key && state.key !== arg.key
        }"
      >{{ arg.label }}</span>
    </div>
    <div class="cb-scene">
      <div class="cb-col">
        <p class="cb-lbl">{{ terminalLabel }}</p>
        <div class="cb-term" aria-live="polite">
          <div
            v-for="(line, i) in termLines"
            :key="i"
            class="cb-tline"
            :class="`cb-tline--${line.c || 'plain'}`"
          >{{ line.t }}</div>
          <span
            v-if="state.badge"
            class="cb-badge"
            :class="`cb-badge--${state.badge}`"
          >{{ state.badge === 'blocked' ? blockedLabel : freeLabel }}</span>
        </div>
      </div>
      <div class="cb-col">
        <p class="cb-lbl">{{ browserLabel }}</p>
        <div class="cb-browser">
          <div class="cb-bar">{{ url }}</div>
          <div class="cb-page" :class="`cb-page--${pageState}`">
            <template v-if="pageState === 'idle'"><span>—</span></template>
            <template v-else><b>{{ state.page.title }}</b><span>{{ state.page.sub }}</span></template>
          </div>
        </div>
      </div>
      <div class="cb-link" :class="{ 'cb-link--ok': state.pipe }">
        <div class="cb-ports"><span>{{ hostPort }}</span><span>{{ containerPort }}</span></div>
        <div class="cb-pipe"></div>
      </div>
      <div class="cb-col">
        <p class="cb-lbl">{{ containerLabel }}</p>
        <div class="cb-ctr" :class="ctrClass">
          <div class="cb-from">{{ imageLabel }} <code v-if="image">{{ image }}</code></div>
          <div class="cb-name" :class="{ 'cb-name--rand': state.rand }">{{ state.name }}</div>
          <StatusBadge
            :status="state.ctr === 'stopped' ? 'off' : 'on'"
            :label="state.ctr === 'stopped' ? stoppedLabel : runningLabel"
          />
          <div v-if="containerNote" class="cb-note">{{ containerNote }}</div>
        </div>
      </div>
    </div>
    <StepCaption :message="state.message" :chips="captionChips" :show-commands="showCommands" />
  </div>
</template>

<style scoped>
.cb-root {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.cb-cmd {
  display: flex;
  flex-wrap: wrap;
  gap: 0.45em;
  align-items: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.95em;
  font-weight: 500;
  background: #0f172a;
  color: #e8ecff;
  border-radius: 10px;
  padding: 0.55em 0.8em;
}
.cb-prompt {
  color: #7f9bff;
}
.cb-chip {
  padding: 0.1em 0.4em;
  border-radius: 8px;
  transition: background 0.3s, color 0.3s, opacity 0.3s;
}
.cb-chip--on {
  background: var(--slidev-theme-primary, #00b5ff);
  color: #fff;
}
.cb-chip--dim {
  opacity: 0.4;
}
.cb-scene {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 1fr) minmax(0, 9%) minmax(0, 1fr);
  gap: 2%;
  align-items: stretch;
  min-height: 15em;
}
.cb-col {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}
.cb-lbl {
  margin: 0 0 0.4em;
  font-size: 0.75em;
  color: #94a3b8;
}
.cb-term {
  position: relative;
  flex: 1;
  min-height: 0;
  background: #0f172a;
  color: #d6ddff;
  border-radius: 10px;
  padding: 0.7em 0.8em;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
  line-height: 1.6;
  overflow: hidden;
}
.cb-tline {
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  animation: cb-fade 0.3s;
}
.cb-tline--dim {
  color: #7d86a8;
}
.cb-tline--cur::after {
  content: "▌";
  animation: cb-blink 1s infinite;
}
.cb-badge {
  position: absolute;
  right: 0.6em;
  bottom: 0.6em;
  font-family: Inter, system-ui, sans-serif;
  font-size: 0.95em;
  font-weight: 500;
  padding: 0.15em 0.6em;
  border-radius: 99px;
}
.cb-badge--blocked {
  background: color-mix(in srgb, #ff5861 14%, transparent);
  color: #ff5861;
}
.cb-badge--free {
  background: color-mix(in srgb, #00a96e 14%, transparent);
  color: #00a96e;
}
.cb-browser {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  border: 2px solid color-mix(in srgb, #94a3b8 35%, transparent);
  border-radius: 10px;
  overflow: hidden;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
}
.cb-bar {
  padding: 0.35em 0.6em;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72em;
  color: #94a3b8;
  border-bottom: 1px solid color-mix(in srgb, #94a3b8 30%, transparent);
  background: color-mix(in srgb, #94a3b8 10%, transparent);
}
.cb-page {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  text-align: center;
  gap: 0.3em;
  padding: 0.6em;
  font-size: 0.85em;
  animation: cb-fade 0.4s;
}
.cb-page--idle {
  color: #94a3b8;
}
.cb-page--no {
  color: #ff5861;
}
.cb-page--ok b {
  color: #00a96e;
}
.cb-page b {
  font-size: 1.15em;
  font-weight: 600;
}
.cb-page span {
  font-size: 0.9em;
}
.cb-link {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.3em;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8em;
  font-weight: 500;
  color: #94a3b8;
}
.cb-ports {
  display: flex;
  justify-content: space-between;
  width: 100%;
}
.cb-pipe {
  width: 100%;
  height: 0;
  border-top: 2px dashed color-mix(in srgb, #94a3b8 50%, transparent);
}
.cb-link--ok .cb-ports {
  color: #00a96e;
}
.cb-link--ok .cb-pipe {
  height: 0.45em;
  border: none;
  border-radius: 99px;
  background: repeating-linear-gradient(90deg, #00a96e 0 0.6em, transparent 0.6em 1.2em);
  background-size: 1.2em 100%;
  animation: cb-flow 0.8s linear infinite;
}
.cb-ctr {
  flex: 1;
  min-height: 0;
  display: flex;
  flex-direction: column;
  gap: 0.5em;
  padding: 0.8em;
  border: 2px solid color-mix(in srgb, #94a3b8 35%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
  transition: opacity 0.4s, transform 0.4s, filter 0.4s, border-color 0.3s;
}
.cb-ctr--hidden {
  opacity: 0;
  transform: scale(0.85);
}
.cb-ctr--stopped {
  filter: grayscale(1);
  opacity: 0.5;
}
.cb-ctr--focus {
  border-color: var(--slidev-theme-primary, #00b5ff);
}
.cb-from {
  font-size: 0.75em;
  color: #94a3b8;
}
.cb-from code {
  color: var(--slidev-theme-primary, #00b5ff);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
}
.cb-name {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 1.3em;
  font-weight: 600;
  transition: color 0.3s;
}
.cb-name--rand {
  color: #94a3b8;
  font-style: italic;
}
.cb-note {
  margin-top: auto;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.75em;
  color: #94a3b8;
}
@keyframes cb-fade {
  from {
    opacity: 0;
    transform: translateY(0.3em);
  }
}
@keyframes cb-blink {
  50% {
    opacity: 0.2;
  }
}
@keyframes cb-flow {
  to {
    background-position: 1.2em 0;
  }
}
@media (prefers-reduced-motion: reduce) {
  .cb-tline,
  .cb-page,
  .cb-tline--cur::after,
  .cb-link--ok .cb-pipe {
    animation: none;
  }
  .cb-ctr {
    transition: none;
  }
}
</style>
