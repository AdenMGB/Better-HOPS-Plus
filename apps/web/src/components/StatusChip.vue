<script setup lang="ts">
import type { TurnStatus } from '@bh/shared/types'

const props = defineProps<{
  status: TurnStatus | 'critical' | 'short-notice' | 'routine'
}>()

const labels: Record<string, string> = {
  mine: 'My turn',
  filled: 'Covered',
  vacant: 'Vacant',
  offered: 'Offered',
  unknown: 'Unknown',
  critical: 'Critical',
  'short-notice': 'Short notice',
  routine: 'Routine',
}

const classes: Record<string, string> = {
  mine: 'bg-ranger-gold/15 text-ranger-gold-bright ring-ranger-gold/35',
  filled: 'bg-emerald-500/15 text-emerald-200 ring-emerald-500/30',
  vacant: 'bg-red-500/15 text-red-200 ring-red-500/30',
  offered: 'bg-sky-500/15 text-sky-200 ring-sky-500/30',
  unknown: 'bg-stone-700/50 text-stone-300 ring-stone-600',
  critical: 'bg-red-600/25 text-red-100 ring-red-500/50',
  'short-notice': 'bg-orange-500/20 text-orange-100 ring-orange-400/40',
  routine: 'bg-stone-700/40 text-stone-300 ring-stone-600',
}
</script>

<template>
  <span
    class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ring-1 ring-inset transition-transform duration-200"
    :class="classes[props.status] ?? classes.unknown"
  >
    {{ labels[props.status] ?? props.status }}
  </span>
</template>