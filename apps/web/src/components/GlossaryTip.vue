<script setup lang="ts">
import { explainTerm } from '@bh/shared'

defineProps<{
  termKey: string
}>()
</script>

<template>
  <span class="group relative inline-flex cursor-help border-b border-dotted border-stone-600">
    <slot />
    <span
      role="tooltip"
      class="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 w-56 -translate-x-1/2 rounded-lg bg-stone-800 px-3 py-2 text-xs text-stone-200 opacity-0 shadow-lg ring-1 ring-stone-700 transition-opacity duration-200 group-hover:opacity-100 group-focus-within:opacity-100"
    >
      {{ explainTerm(termKey)?.plain }}
    </span>
  </span>
</template>