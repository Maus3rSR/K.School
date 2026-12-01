<script setup>
import StatusBadge from './StatusBadge.vue'

defineProps({
  name: {
    type: String,
    required: true
  },
  status: {
    type: String,
    default: 'on',
    validator: (value) => ['on', 'off'].includes(value)
  },
  items: {
    type: Array,
    default: () => []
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
  },
  entering: {
    type: Boolean,
    default: false
  },
  leaving: {
    type: Boolean,
    default: false
  },
  inactive: {
    type: Boolean,
    default: false
  }
})
</script>

<template>
  <div
    class="instance-card"
    :class="{
      'instance-card--inactive': inactive,
      'instance-card--entering': entering,
      'instance-card--leaving': leaving
    }"
  >
    <h4 class="instance-name">{{ name }}</h4>
    <StatusBadge :status="status" :label="status === 'on' ? onLabel : offLabel" />
    <div class="instance-items">
      <span class="instance-items-label">{{ itemsLabel }}</span>
      <span v-for="item in items" :key="item" class="instance-item">{{ item }}</span>
    </div>
  </div>
</template>

<style scoped>
.instance-card {
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0.35em;
  padding: 0.6em 0.8em;
  border: 1.5px solid color-mix(in srgb, #94a3b8 40%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
  transition: opacity 0.35s, filter 0.35s, transform 0.35s;
}
.instance-card--inactive {
  filter: grayscale(1);
  opacity: 0.55;
}
.instance-card--entering {
  animation: instance-stamp 0.5s ease-out;
}
.instance-card--leaving {
  animation: instance-leave 0.35s ease-in forwards;
}
@keyframes instance-stamp {
  from {
    opacity: 0;
    transform: translateX(-30%) scale(0.9);
  }
}
@keyframes instance-leave {
  to {
    opacity: 0;
    transform: scale(0.85);
  }
}
.instance-name {
  margin: 0;
  font-size: 1.1em;
  font-weight: 600;
  line-height: 1.15;
  text-align: left;
  text-transform: capitalize;
}
.instance-items {
  flex: 1;
  min-height: 3em;
  display: flex;
  flex-wrap: wrap;
  gap: 0.35em;
  align-content: flex-start;
  padding: 0.5em;
  border: 1.5px dashed color-mix(in srgb, #00a96e 55%, transparent);
  border-radius: 10px;
}
.instance-items-label {
  width: 100%;
  font-size: 0.72em;
  color: #94a3b8;
  text-align: left;
}
.instance-item {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.72em;
  padding: 0.15em 0.5em;
  border-radius: 6px;
  background: color-mix(in srgb, #00a96e 12%, transparent);
  color: #00a96e;
  animation: instance-item-pop 0.35s;
}
@keyframes instance-item-pop {
  from {
    opacity: 0;
    transform: scale(0.4);
  }
}
@media (prefers-reduced-motion: reduce) {
  .instance-card,
  .instance-card--entering,
  .instance-card--leaving,
  .instance-item {
    animation: none;
    transition: none;
  }
}
</style>
