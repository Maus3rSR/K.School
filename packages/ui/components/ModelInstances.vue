<script setup>
import { computed } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialInstanceState, reduceInstanceSteps } from '../utils/reduceInstanceSteps.js'
import ModelCard from './ModelCard.vue'
import InstanceCard from './InstanceCard.vue'
import CommandLine from './CommandLine.vue'

const props = defineProps({
  model: {
    type: Object,
    required: true
  },
  steps: {
    type: Array,
    required: true
  },
  slots: {
    type: Number,
    default: 3
  },
  showCommands: {
    type: Boolean,
    default: true
  },
  emptyLabel: {
    type: String,
    default: 'Emplacement libre'
  },
  itemsLabel: {
    type: String,
    default: 'Ses fichiers'
  },
  onLabel: {
    type: String,
    default: 'En marche'
  },
  offLabel: {
    type: String,
    default: 'Arrêté'
  }
})

const { state, step } = useClickSteps(() => props.steps, reduceInstanceSteps, initialInstanceState())

const columns = computed(() => Math.max(props.slots, state.value.instances.length))
const emptyCount = computed(() => Math.max(0, columns.value - state.value.instances.length))
const pulse = computed(() => step.value > 0 && props.steps[step.value - 1]?.op === 'run')
</script>

<template>
  <div class="mi-root">
    <div class="mi-bench">
      <ModelCard
        :label="model.label"
        :name="model.name"
        :note="model.note"
        :pulse="pulse"
      />
      <div class="mi-arrow" aria-hidden="true">→</div>
      <div class="mi-slots" :style="{ '--mi-cols': columns }">
        <TransitionGroup name="mi" tag="div" class="mi-track">
          <div v-for="instance in state.instances" :key="instance.name" class="mi-cell">
            <InstanceCard
              :name="instance.name"
              :status="instance.status"
              :items="instance.items"
              :items-label="itemsLabel"
              :on-label="onLabel"
              :off-label="offLabel"
              :inactive="instance.status !== 'on'"
            />
          </div>
        </TransitionGroup>
        <div
          v-for="i in emptyCount"
          :key="`empty-${i}`"
          class="mi-cell mi-cell--empty"
        >{{ state.instances.length === 0 && i === 1 ? emptyLabel : '' }}</div>
      </div>
    </div>
    <div class="mi-legend" aria-live="polite">
      <p class="mi-message">{{ state.message }}</p>
      <div v-if="showCommands" class="mi-command">
        <Transition name="mi-cmd" mode="out-in">
          <CommandLine v-if="state.cmd" :key="state.cmd" :cmd="state.cmd" />
        </Transition>
      </div>
    </div>
  </div>
</template>

<style scoped>
.mi-root {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.mi-bench {
  height: 11.5rem;
  min-height: 0;
  display: grid;
  grid-template-columns: minmax(0, 28%) minmax(0, 6%) minmax(0, 1fr);
  align-items: center;
  gap: 0;
}
.mi-arrow {
  text-align: center;
  font-size: 1.8em;
  color: #94a3b8;
}
.mi-slots {
  position: relative;
  display: grid;
  grid-template-columns: repeat(var(--mi-cols, 3), minmax(0, 1fr));
  gap: 4%;
  height: 100%;
  min-height: 0;
}
.mi-track {
  display: contents;
}
.mi-cell {
  min-width: 0;
  min-height: 0;
  display: flex;
}
.mi-cell--empty {
  align-items: center;
  justify-content: center;
  padding: 6%;
  border: 1.5px dashed color-mix(in srgb, #94a3b8 45%, transparent);
  border-radius: 10px;
  color: #94a3b8;
  font-size: 0.85em;
  text-align: center;
}
.mi-enter-active {
  transition: opacity 0.5s ease-out, transform 0.5s ease-out;
}
.mi-enter-from {
  opacity: 0;
  transform: translateX(-30%) scale(0.9);
}
.mi-leave-active {
  position: absolute;
  transition: opacity 0.35s ease-in, transform 0.35s ease-in;
}
.mi-leave-to {
  opacity: 0;
  transform: scale(0.85);
}
.mi-move {
  transition: transform 0.3s ease;
}
.mi-legend {
  display: flex;
  flex-direction: column;
  gap: 0.15em;
}
.mi-message {
  margin: 0;
  min-height: 2.6em;
  font-size: 1.05em;
  line-height: 1.35;
}
.mi-command {
  min-height: 2.4em;
  display: flex;
  align-items: center;
  padding: 0.35em 0.9em;
  border-radius: 10px;
  background: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
}
.mi-cmd-enter-active,
.mi-cmd-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.mi-cmd-enter-from {
  opacity: 0;
  transform: translateY(0.4em);
}
.mi-cmd-leave-to {
  opacity: 0;
  transform: translateY(-0.4em);
}
@media (prefers-reduced-motion: reduce) {
  .mi-enter-active,
  .mi-leave-active,
  .mi-move,
  .mi-cmd-enter-active,
  .mi-cmd-leave-active {
    transition: none;
  }
}
</style>
