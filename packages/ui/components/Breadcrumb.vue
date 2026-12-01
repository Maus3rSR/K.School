<script setup>
defineProps({
  segments: {
    type: Array,
    required: true,
  },
})
</script>

<template>
  <span class="breadcrumb">
    <template v-for="(segment, index) in segments" :key="index">
      <span v-if="index > 0" class="sep">/</span>
      <span class="segment" :class="{ 'segment-last': index === segments.length - 1 }">{{ segment }}</span>
    </template>
  </span>
</template>

<style scoped>
.breadcrumb {
  display: inline-flex;
  align-items: baseline;
  max-width: 100%;
  min-width: 0;
  white-space: nowrap;
  overflow: hidden;
}
.segment {
  opacity: 0.55;
}
.sep {
  color: var(--slidev-theme-primary, #4f8ef7);
  opacity: 0.9;
  margin: 0 0.45em;
  font-weight: 900;
}
.segment-last {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
}
</style>
