<script setup>
defineProps({
  status: {
    type: String,
    required: true,
    validator: (value) => ['on', 'off'].includes(value)
  },
  label: {
    type: String,
    required: true
  }
})
</script>

<template>
  <span class="status-badge" :class="`status-badge--${status}`">
    <span class="status-dot" aria-hidden="true"></span>{{ label }}
  </span>
</template>

<style scoped>
.status-badge {
  display: inline-flex;
  align-items: center;
  gap: 0.4em;
  font-size: 0.75em;
  font-weight: 500;
  padding: 0.15em 0.7em;
  border-radius: 99px;
  white-space: nowrap;
}
.status-badge--on {
  background: color-mix(in srgb, #00a96e 14%, transparent);
  color: #00a96e;
}
.status-badge--off {
  background: color-mix(in srgb, #94a3b8 16%, transparent);
  color: #94a3b8;
}
.status-dot {
  width: 0.55em;
  height: 0.55em;
  border-radius: 50%;
  background: currentColor;
  flex: none;
}
.status-badge--on .status-dot {
  animation: status-blink 1.4s infinite;
}
@keyframes status-blink {
  50% {
    opacity: 0.25;
  }
}
@media (prefers-reduced-motion: reduce) {
  .status-badge--on .status-dot {
    animation: none;
  }
}
</style>
