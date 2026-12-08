<script setup>
import CommandLine from './CommandLine.vue'
import EventChip from './EventChip.vue'

defineProps({
  message: {
    type: String,
    default: ''
  },
  cmd: {
    type: String,
    default: ''
  },
  showCommands: {
    type: Boolean,
    default: true
  },
  chips: {
    type: Array,
    default: () => []
  }
})
</script>

<template>
  <div class="step-caption" aria-live="polite">
    <div v-if="chips.length" class="step-chips">
      <EventChip v-for="(chip, i) in chips" :key="i" :text="chip.text" :kind="chip.kind || 'info'" />
    </div>
    <p class="step-message">{{ message }}</p>
    <div v-if="showCommands && cmd" class="step-command">
      <Transition name="step-cmd" mode="out-in">
        <CommandLine :key="cmd" :cmd="cmd" />
      </Transition>
    </div>
  </div>
</template>

<style scoped>
.step-caption {
  display: flex;
  flex-direction: column;
  gap: 0.15em;
}
.step-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4em;
}
.step-message {
  margin: 0;
  min-height: 2.6em;
  font-size: 1.05em;
  line-height: 1.35;
}
.step-command {
  min-height: 2.4em;
  display: flex;
  align-items: center;
  padding: 0.35em 0.9em;
  border-radius: 10px;
  background: #0f172a;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
}
.step-cmd-enter-active,
.step-cmd-leave-active {
  transition: opacity 0.2s ease, transform 0.2s ease;
}
.step-cmd-enter-from {
  opacity: 0;
  transform: translateY(0.4em);
}
.step-cmd-leave-to {
  opacity: 0;
  transform: translateY(-0.4em);
}
@media (prefers-reduced-motion: reduce) {
  .step-cmd-enter-active,
  .step-cmd-leave-active {
    transition: none;
  }
}
</style>
