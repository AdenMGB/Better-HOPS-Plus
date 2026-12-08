<script setup lang="ts">
import { explainTerm } from '@bh/shared'
import { computed } from 'vue'

const props = defineProps<{
  termKey: string
  label?: string
}>()

const entry = computed(() => explainTerm(props.termKey))
</script>

<template>
  <span
    tabindex="0"
    class="group relative inline-flex cursor-help border-b border-dotted border-stone-500 text-inherit transition-colors duration-200 hover:border-ranger-gold/60"
  >
    <slot>{{ label ?? entry?.term ?? termKey }}</slot>
    <span
      role="tooltip"
      class="pointer-events-none absolute bottom-full left-1/2 z-20 mb-2 w-56 -translate-x-1/2 rounded-lg bg-stone-800 px-3 py-2 text-left text-xs leading-relaxed text-stone-200 opacity-0 shadow-lg ring-1 ring-ranger-gold/20 transition-opacity duration-200 group-hover:opacity-100 group-focus-visible:opacity-100"
    >
      <span class="font-semibold text-ranger-gold">{{ entry?.term }}</span>
      <span class="mt-1 block text-stone-300">{{ entry?.plain }}</span>
      <span v-if="entry?.hint" class="mt-1 block text-stone-500">{{ entry.hint }}</span>
    </span>
  </span>
</template>
