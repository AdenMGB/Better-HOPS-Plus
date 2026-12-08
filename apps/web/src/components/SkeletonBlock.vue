<script setup lang="ts">
withDefaults(
  defineProps<{
    lines?: number
    class?: string
  }>(),
  { lines: 1 },
)
</script>

<template>
  <div class="space-y-2" :class="$props.class" aria-hidden="true">
    <div
      v-for="i in lines"
      :key="i"
      class="skeleton h-4"
      :class="i === lines && lines > 1 ? 'w-2/3' : 'w-full'"
    />
  </div>
</template>
