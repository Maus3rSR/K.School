<script setup>
import { computed } from 'vue'
import { useNav } from '@slidev/client'
import Breadcrumb from './components/Breadcrumb.vue'

const nav = useNav()

const hiddenLayouts = ['cover', 'chapter', 'section', 'end']

const chapter = computed(() => {
  const list = nav.slides.value || []
  for (let i = nav.currentSlideNo.value - 1; i >= 0; i--) {
    const s = list[i]
    if (s?.meta?.layout === 'chapter' || s?.meta?.slide?.frontmatter?.layout === 'chapter')
      return s
  }
  return null
})

const show = computed(() => !!chapter.value && !hiddenLayouts.includes(nav.currentLayout.value))

const segments = computed(() => {
  const slide = chapter.value?.meta?.slide
  const fm = slide?.frontmatter || {}
  const title = slide?.title || fm.title || ''
  const num = fm.number != null && fm.number !== ''
    ? `Chapitre ${String(fm.number).padStart(2, '0')}`
    : 'Chapitre'
  const parts = title ? [num, title] : [num]

  const current = nav.slides.value?.[nav.currentSlideNo.value - 1]
  const objective = current?.meta?.slide?.frontmatter?.objective ?? current?.meta?.objective
  const objectives = fm.objectives
  const index = Number(objective)
  if (Number.isInteger(index) && index >= 1 && Array.isArray(objectives) && index <= objectives.length)
    parts.push(String(objectives[index - 1]))

  return parts
})
</script>

<template>
  <footer v-if="show" class="chapter-footer">
    <Breadcrumb :segments="segments" />
  </footer>
</template>

<style scoped>
.chapter-footer {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 0.6rem 1rem;
  font-size: 0.75rem;
  z-index: 10;
  pointer-events: none;
}
</style>
