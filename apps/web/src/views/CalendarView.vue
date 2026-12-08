<script setup lang="ts">
import { onMounted, ref } from 'vue'
import type { OpsCalendarEntry } from '@bh/shared/types'
import { useSessionStore } from '../stores/session'
import SkeletonBlock from '../components/SkeletonBlock.vue'
import { addDaysIso, formatAdelaideDate, todayAdelaideIso } from '@bh/shared/utils/adelaideDateTime'

const entries = ref<OpsCalendarEntry[]>([])
const loading = ref(true)
const session = useSessionStore()

onMounted(async () => {
  try {
    const from = todayAdelaideIso()
    const to = addDaysIso(from, 90)
    const res = await session.api.calendar(from, to)
    entries.value = res.data.sort((a, b) => a.date.localeCompare(b.date))
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div v-motion-fade-visible class="space-y-6">
    <header class="space-y-1">
      <p class="text-eyebrow">Planning</p>
      <h2 class="text-page-title">Operations calendar</h2>
      <p class="text-body-muted max-w-2xl">
        Upcoming runs and operational dates for the next 90 days.
      </p>
      <div class="divider-gold" aria-hidden="true" />
    </header>

    <div v-if="loading" class="grid gap-3 sm:grid-cols-2" aria-busy="true">
      <div v-for="n in 4" :key="n" class="card-surface">
        <SkeletonBlock :lines="3" />
      </div>
    </div>

    <ul v-else-if="entries.length" class="grid gap-3 sm:grid-cols-2">
      <li
        v-for="entry in entries"
        :key="entry.id"
        v-motion-slide-visible-once-bottom
        class="card-interactive"
        :class="
          entry.emphasis === 'cockle-train'
            ? 'border-ranger-gold/35 bg-gradient-to-br from-stone-900 to-ranger-burgundy/20'
            : ''
        "
      >
        <p class="text-caption">{{ entry.kind }}</p>
        <p class="mt-1 font-semibold text-stone-50">{{ entry.title }}</p>
        <p class="text-body-muted">
          <time :datetime="entry.date">{{ formatAdelaideDate(entry.date, 'long') }}</time>
        </p>
        <p v-if="entry.description" class="mt-2 text-sm leading-relaxed text-stone-300">
          {{ entry.description }}
        </p>
      </li>
    </ul>

    <div v-else class="empty-state">
      <p class="text-body-muted">No calendar entries in the next 90 days.</p>
    </div>
  </div>
</template>