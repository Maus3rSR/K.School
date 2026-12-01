<script setup>
import { computed, onMounted, ref } from 'vue'
import { tokenizeCommand } from '../utils/tokenizeCommand.js'

const props = defineProps({
  cmd: {
    type: String,
    required: true
  },
  prompt: {
    type: String,
    default: '$'
  },
  codePrompt: {
    type: String,
    default: '>>>'
  },
  lang: {
    type: String,
    default: ''
  },
  highlight: {
    type: Boolean,
    default: true
  },
  variant: {
    type: String,
    default: 'terminal',
    validator: (value) => ['terminal', 'muted'].includes(value)
  }
})

// Lignes `lang` : coloration Shiki, thème des blocs de code du deck (vitesse-dark).
// Chargé à la demande : le texte brut s'affiche d'abord, les couleurs arrivent
// sans saut de mise en page. Si Shiki échoue, le texte reste clair.
const shikiParts = ref(null)

onMounted(async () => {
  if (!props.lang || !props.highlight) return
  try {
    const { codeToTokens } = await import('shiki')
    const { tokens } = await codeToTokens(props.cmd, {
      lang: props.lang,
      theme: 'vitesse-dark'
    })
    shikiParts.value = tokens.flatMap((lineTokens, j) =>
      j ? [{ content: '\n' }, ...lineTokens] : lineTokens
    )
  }
  catch (error) {
    console.warn('[CommandLine] coloration Shiki indisponible', error)
  }
})

const parts = computed(() => {
  if (props.lang) {
    if (shikiParts.value)
      return shikiParts.value.map((t) => ({ text: t.content, color: t.color }))
    return [{ text: props.cmd, role: null }]
  }
  return tokenizeCommand(props.cmd)
})
</script>

<template>
  <div
    class="term-cmd cmdline"
    :class="{
      'term-cmd--roles': highlight,
      'cmdline--muted': variant === 'muted'
    }"
  >
    <span class="term-prompt">{{ lang ? codePrompt : prompt }}</span>
    <template v-if="highlight"><span v-for="(part, j) in parts" :key="j" :class="part.role ? `tok-${part.role}` : null" :style="part.color ? { color: part.color } : null">{{ part.text }}</span></template>
    <template v-else> {{ cmd }}</template>
  </div>
</template>

<style scoped>
.term-cmd {
  color: #4ade80;
  user-select: text;
  cursor: text;
}
.term-prompt {
  color: #94a3b8;
  font-weight: 700;
  user-select: none;
}
.term-cmd .term-prompt {
  margin-right: 0.5em;
}
.term-cmd--roles {
  color: #e2e8f0;
}
.cmdline--muted {
  color: color-mix(in srgb, currentColor 72%, transparent);
}
.cmdline--muted.term-cmd--roles {
  color: color-mix(in srgb, currentColor 82%, transparent);
}
.cmdline--muted .term-prompt {
  color: color-mix(in srgb, currentColor 45%, transparent);
}
.cmdline--muted .tok-program,
.cmdline--muted .tok-subcommand,
.cmdline--muted .tok-action,
.cmdline--muted .tok-separator,
.cmdline--muted .tok-flag,
.cmdline--muted .tok-argument {
  color: color-mix(in srgb, currentColor 68%, transparent);
}
</style>
