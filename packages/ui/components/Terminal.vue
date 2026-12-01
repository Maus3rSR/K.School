<script setup>
import { computed } from 'vue'
import CommandLine from './CommandLine.vue'
import { COMMAND_ROLES, ROLE_LABELS, tokenizeCommand } from '../utils/tokenizeCommand.js'

const props = defineProps({
  title: {
    type: String,
    default: 'bash'
  },
  prompt: {
    type: String,
    default: '$'
  },
  lines: {
    type: Array,
    required: true
  },
  clicks: {
    type: Boolean,
    default: false
  },
  highlight: {
    type: Boolean,
    default: true
  },
  legend: {
    type: Boolean,
    default: false
  },
  codePrompt: {
    type: String,
    default: '>>>'
  }
})

const legendRoles = computed(() => {
  if (!props.legend) return []
  const present = new Set()
  for (const line of props.lines) {
    if (!line.cmd || line.lang) continue
    for (const part of tokenizeCommand(line.cmd)) {
      if (part.role) present.add(part.role)
    }
  }
  return COMMAND_ROLES.filter((role) => present.has(role))
})
</script>

<template>
  <div class="terminal">
    <div class="terminal-bar">
      <span class="dot dot-red"></span>
      <span class="dot dot-yellow"></span>
      <span class="dot dot-green"></span>
      <span class="terminal-title">{{ title }}</span>
    </div>
    <div class="terminal-body">
      <div v-for="(line, i) in lines" :key="i" v-click="clicks" class="terminal-line">
        <CommandLine
          v-if="line.cmd"
          :cmd="line.cmd"
          :lang="line.lang"
          :prompt="prompt"
          :code-prompt="codePrompt"
          :highlight="highlight"
        />
        <div v-if="line.out" class="term-out">{{ line.out }}</div>
      </div>
    </div>
    <div v-if="legendRoles.length" class="terminal-legend">
      <span v-for="role in legendRoles" :key="role" class="legend-pill" :class="`tok-${role}`">
        <span class="legend-dot"></span>{{ ROLE_LABELS[role] }}
      </span>
    </div>
  </div>
</template>

<style scoped>
.terminal {
  border-radius: 10px;
  overflow: hidden;
  background: #0f172a;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.25);
}
.terminal-bar {
  display: flex;
  align-items: center;
  gap: 0.45rem;
  padding: 0.55rem 0.8rem;
  background: rgba(255, 255, 255, 0.06);
}
.dot {
  width: 0.7rem;
  height: 0.7rem;
  border-radius: 50%;
}
.dot-red {
  background: #ff5f57;
}
.dot-yellow {
  background: #febc2e;
}
.dot-green {
  background: #28c840;
}
.terminal-title {
  margin-left: 0.5rem;
  font-size: 0.7em;
  color: #94a3b8;
  font-family: ui-monospace, monospace;
}
.terminal-body {
  padding: 0.8rem 1rem;
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.78em;
  line-height: 1.55;
  color: #e2e8f0;
  user-select: text;
  cursor: text;
}
.term-out {
  color: #94a3b8;
  white-space: pre-wrap;
  user-select: text;
  cursor: text;
}
.terminal-legend {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem 0.9rem;
  padding: 0.5rem 1rem;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
  font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
  font-size: 0.68em;
}
.legend-pill {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
}
.legend-dot {
  width: 0.55rem;
  height: 0.55rem;
  border-radius: 50%;
  background: currentColor;
}
</style>
