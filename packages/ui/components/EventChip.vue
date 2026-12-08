<script setup>
defineProps({
  text: {
    type: String,
    required: true
  },
  kind: {
    type: String,
    default: 'info',
    validator: (value) => ['ok', 'ko', 'info', 'muted'].includes(value)
  }
})
</script>

<template>
  <span class="event-chip" :class="`event-chip--${kind}`">{{ text }}</span>
</template>

<style scoped>
.event-chip {
  display: inline-flex;
  align-items: center;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8em;
  font-weight: 500;
  padding: 0.2em 0.7em;
  border-radius: 99px;
  border: 1.5px solid transparent;
  white-space: nowrap;
}
.event-chip--ok {
  background: color-mix(in srgb, #00a96e 14%, transparent);
  border-color: color-mix(in srgb, #00a96e 55%, transparent);
  color: #00a96e;
}
.event-chip--ko {
  background: color-mix(in srgb, #ff5861 12%, transparent);
  border-color: color-mix(in srgb, #ff5861 50%, transparent);
  color: #ff5861;
}
.event-chip--info {
  background: color-mix(in srgb, var(--slidev-theme-primary, #4f8ef7) 12%, transparent);
  border-color: color-mix(in srgb, var(--slidev-theme-primary, #4f8ef7) 55%, transparent);
  color: var(--slidev-theme-primary, #4f8ef7);
}
.event-chip--muted {
  background: color-mix(in srgb, #94a3b8 12%, transparent);
  border-color: color-mix(in srgb, #94a3b8 45%, transparent);
  color: #94a3b8;
}
</style>
