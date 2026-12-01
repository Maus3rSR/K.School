<script setup>
defineProps({
  label: {
    type: String,
    default: 'Image = le modèle'
  },
  name: {
    type: String,
    required: true
  },
  note: {
    type: String,
    default: ''
  },
  pulse: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div class="model-card" :class="{ 'model-card--pulse': pulse }">
    <p class="model-label">{{ label }}</p>
    <h3 class="model-name">{{ name }}</h3>
    <div v-if="note" class="model-note">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="5" y="11" width="14" height="10" rx="2" /><path d="M8 11V7a4 4 0 0 1 8 0v4" /></svg>{{ note }}
    </div>
  </div>
</template>

<style scoped>
.model-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.4em;
  padding: 8%;
  border: 2px solid color-mix(in srgb, var(--slidev-theme-primary, #4f8ef7) 45%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, var(--slidev-theme-primary, #4f8ef7) 7%, transparent);
}
.model-card--pulse {
  animation: model-pulse 0.5s ease-out;
}
@keyframes model-pulse {
  from {
    box-shadow: 0 0 0 10px color-mix(in srgb, var(--slidev-theme-primary, #4f8ef7) 22%, transparent);
  }
  to {
    box-shadow: 0 0 0 10px transparent;
  }
}
.model-label {
  margin: 0;
  font-size: 0.8em;
  color: #94a3b8;
}
.model-name {
  margin: 0.2em 0 0.4em;
  font-size: 1.4em;
  font-weight: 600;
  line-height: 1.15;
  color: var(--slidev-theme-primary, #4f8ef7);
}
.model-note {
  display: flex;
  align-items: center;
  gap: 0.4em;
  font-size: 0.85em;
  font-weight: 500;
}
.model-note svg {
  width: 1.1em;
  height: 1.1em;
  flex: none;
}
@media (prefers-reduced-motion: reduce) {
  .model-card--pulse {
    animation: none;
  }
}
</style>
