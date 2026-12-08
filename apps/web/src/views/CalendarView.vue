<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { OpsCalendarEntry } from '@bh/shared/types'
import { useSessionStore } from '../stores/session'
import { addDaysIso, formatAdelaideDate, todayAdelaideIso } from '@bh/shared/utils/adelaideDateTime'

const entries = ref<OpsCalendarEntry[]>([])
const session = useSessionStore()

onMounted(async () => {
  const from = todayAdelaideIso()
  const to = addDaysIso(from, 90)
  const res = await session.api.calendar(from, to)
  entries.value = res.data.sort((a, b) => a.date.localeCompare(b.date))
})
</script>

<template>
  <div v-motion-fade-visible class="space-y-4">
    <h2 class="text-lg font-semibold">Operations calendar</h2>
    <ul class="grid gap-3 sm:grid-cols-2">
      <li
        v-for="entry in entries"
        :key="entry.id"
        class="rounded-xl border p-4 duration-200"
        :class="
          entry.emphasis === 'cockle-train'
            ? 'border-ranger-gold/30 bg-stone-900'
            : 'border-stone-800 bg-stone-900/50'
        "
      >
        <p class="text-xs uppercase tracking-wide text-stone-500">{{ entry.kind }}</p>
        <p class="font-semibold">{{ entry.title }}</p>
        <p class="text-sm text-stone-400">{{ formatAdelaideDate(entry.date, 'long') }}</p>
        <p v-if="entry.description" class="mt-1 text-sm text-stone-400">{{ entry.description }}</p>
      </li>
    </ul>
  </div>
</template>