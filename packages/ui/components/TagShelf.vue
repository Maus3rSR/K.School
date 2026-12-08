<script setup>
import { computed } from 'vue'
import { useClickSteps } from '../composables/useClickSteps.js'
import { initialTagState, reduceTagSteps } from '../utils/reduceTagSteps.js'
import StepCaption from './StepCaption.vue'

// Étagère d'images étiquetées : chaque emplacement montre une image avec ses
// étiquettes mobiles (`latest`, pointeur `prod`…) ; les builds font arriver de
// nouvelles images et déplacent les étiquettes.
// Étapes : { event?, images? [id…], latest? id, prod? id, isNew? id, bug? id,
// anon? bool, message?, cmd? } — voir reduceTagSteps pour la sémantique.
// `catalog` associe chaque id à son sous-titre (ex. 'build de mardi') ;
// `slots` = nombre d'emplacements de l'étagère.
const props = defineProps({
  steps: {
    type: Array,
    required: true
  },
  catalog: {
    type: Object,
    required: true
  },
  slots: {
    type: Number,
    default: 4
  },
  shelfLabel: {
    type: String,
    default: 'Images publiées'
  },
  latestLabel: {
    type: String,
    default: 'latest'
  },
  prodLabel: {
    type: String,
    default: 'prod'
  },
  anonLabel: {
    type: String,
    default: 'sans nom'
  },
  bugSuffix: {
    type: String,
    default: '· bug'
  },
  showCommands: {
    type: Boolean,
    default: true
  }
})

const { state } = useClickSteps(() => props.steps, reduceTagSteps, initialTagState())

const cells = computed(() =>
  Array.from({ length: props.slots }, (_, k) => {
    const id = state.value.images[k]
    if (!id) return { id: null }
    const anon = state.value.anon && id !== state.value.latest
    const sub = props.catalog[id] || ''
    return {
      id,
      isLatest: id === state.value.latest,
      isProd: id === state.value.prod,
      isNew: id === state.value.isNew,
      isBug: id === state.value.bug,
      anon,
      title: anon ? props.anonLabel : (state.value.anon ? props.latestLabel : id),
      sub: sub + (id === state.value.bug ? ` ${props.bugSuffix}` : '')
    }
  })
)

const captionChips = computed(() =>
  state.value.event ? [{ text: state.value.event, kind: 'info' }] : []
)
</script>

<template>
  <div class="tg-root">
    <div class="tg-shelf">
      <p class="tg-lbl">{{ shelfLabel }}</p>
      <div
        class="tg-row"
        :style="{ gridTemplateColumns: `repeat(${slots}, minmax(0, 1fr))` }"
      >
        <div v-for="(cell, k) in cells" :key="k" class="tg-slot">
          <div class="tg-tags">
            <span v-if="cell.isLatest" class="tg-chip tg-chip--latest">{{ latestLabel }}</span>
            <span v-if="cell.isProd" class="tg-chip tg-chip--prod">▶ {{ prodLabel }}</span>
          </div>
          <div
            v-if="cell.id"
            class="tg-box"
            :class="{
              'tg-box--new': cell.isNew,
              'tg-box--bug': cell.isBug,
              'tg-box--anon': cell.anon
            }"
          >
            <b>{{ cell.title }}</b>
            <small>{{ cell.sub }}</small>
          </div>
          <div v-else class="tg-box tg-box--empty"></div>
        </div>
      </div>
    </div>
    <StepCaption :message="state.message" :cmd="state.cmd" :chips="captionChips" :show-commands="showCommands" />
  </div>
</template>

<style scoped>
.tg-root {
  display: flex;
  flex-direction: column;
  gap: 0.6em;
}
.tg-shelf {
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 0.6em;
  min-height: 0;
}
.tg-lbl {
  margin: 0;
  font-size: 0.75em;
  color: #94a3b8;
}
.tg-row {
  display: grid;
  gap: 3%;
  align-items: end;
  border-bottom: 6px solid color-mix(in srgb, #94a3b8 40%, transparent);
  padding: 0 2% 0.8em;
}
.tg-slot {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.4em;
  min-height: 11em;
  justify-content: flex-end;
}
.tg-tags {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 0.3em;
  min-height: 4.2em;
  justify-content: flex-end;
}
.tg-chip {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.8em;
  font-weight: 500;
  padding: 0.2em 0.7em;
  border-radius: 99px;
  white-space: nowrap;
  animation: tg-drop 0.45s ease-out;
}
.tg-chip--latest {
  background: color-mix(in srgb, #ffbe00 15%, transparent);
  color: #ffbe00;
  border: 1.5px solid color-mix(in srgb, #ffbe00 60%, transparent);
}
.tg-chip--prod {
  background: color-mix(in srgb, #00a96e 14%, transparent);
  color: #00a96e;
  border: 1.5px solid color-mix(in srgb, #00a96e 55%, transparent);
}
.tg-box {
  width: 100%;
  aspect-ratio: 1.6;
  border: 2px solid color-mix(in srgb, #94a3b8 40%, transparent);
  border-radius: 10px;
  background: color-mix(in srgb, #94a3b8 8%, transparent);
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 0.2em;
  transition: border-color 0.3s, opacity 0.3s;
}
.tg-box b {
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.95em;
  font-weight: 500;
}
.tg-box small {
  font-size: 0.72em;
  color: #94a3b8;
}
.tg-box--new {
  border-color: var(--slidev-theme-primary, #00b5ff);
  animation: tg-in 0.5s ease-out;
}
.tg-box--bug {
  border-color: #ff5861;
}
.tg-box--bug small {
  color: #ff5861;
}
.tg-box--anon b {
  color: #94a3b8;
  font-style: italic;
}
.tg-box--empty {
  border-style: dashed;
  background: none;
}
@keyframes tg-drop {
  from {
    opacity: 0;
    transform: translateY(-0.8em);
  }
}
@keyframes tg-in {
  from {
    opacity: 0;
    transform: translateY(0.8em) scale(0.95);
  }
}
@media (prefers-reduced-motion: reduce) {
  .tg-chip,
  .tg-box--new {
    animation: none;
  }
}
</style>
