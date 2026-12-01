import { computed, onUnmounted, toValue, watch } from 'vue'
import { useSlideContext } from '@slidev/client'

let registrationId = 0

// État d'une animation pilotée par les clics Slidev : `state` est une fonction
// pure du numéro de clic courant — avancer ou reculer recalcule tout, sans
// minuteur ni état caché. `steps` : liste d'actions ; `reducer(state, step)`
// doit être pur (jamais de mutation) ; `initial` est la graine de la réduction.
// Retourne { state, step } : `step` = nombre d'étapes appliquées (0..steps.length).
export function useClickSteps(steps, reducer, initial) {
  let clicks = null
  let $clicks = null
  try {
    const context = useSlideContext()
    clicks = context.$clicksContext
    $clicks = context.$clicks
  }
  catch {
    // Hors contexte slide : pas d'enregistrement, tout est considéré comme joué.
  }

  const total = computed(() => toValue(steps).length)
  const id = `use-click-steps-${++registrationId}`

  // Enregistré pendant setup() : à cet instant, les v-click déjà passés dans le
  // document ont contribué à currentOffset, les suivants pas encore — les étapes
  // s'insèrent donc au bon rang dans le décompte de clics de la slide.
  let firstClick = 1
  if (clicks) {
    const offset = clicks.currentOffset
    firstClick = offset + 1
    if (total.value > 0)
      clicks.register(id, { max: offset + total.value, delta: total.value })
    onUnmounted(() => clicks.unregister(id))
    watch(total, (next, prev) => {
      if (!clicks || next === prev) return
      clicks.register(id, { max: firstClick - 1 + next, delta: next })
    })
  }

  const step = computed(() => {
    if (!clicks) return total.value
    return Math.min(Math.max($clicks.value - firstClick + 1, 0), total.value)
  })

  const state = computed(() => {
    const list = toValue(steps)
    let current = initial
    for (let i = 0; i < step.value && i < list.length; i++)
      current = reducer(current, list[i])
    return current
  })

  return { state, step }
}
