<script setup lang="ts">
import { createApiClient } from '@bh/shared'
import type { MyTurn } from '@bh/shared'
import { onMounted, ref } from 'vue'
import GlossaryTip from '../components/GlossaryTip.vue'
import StatusChip from '../components/StatusChip.vue'
import SkeletonBlock from '../components/SkeletonBlock.vue'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'

const api = createApiClient()
const turns = ref<MyTurn[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await api.rosterMe()
    turns.value = res.data.sort((a, b) => a.date.localeCompare(b.date))
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-1">
      <p class="text-eyebrow">Roster</p>
      <h1 class="text-page-title">
        My <GlossaryTip term-key="turn" label="roster" />
      </h1>
      <div class="divider-gold" aria-hidden="true" />
    </header>

    <div v-if="loading" class="space-y-3" aria-busy="true">
      <div v-for="n in 4" :key="n" class="card-surface">
        <SkeletonBlock :lines="3" />
      </div>
    </div>

    <ul v-else-if="turns.length" class="space-y-3">
      <li
        v-for="t in turns"
        :key="t.id"
        v-motion-slide-visible-once-right
        class="card-interactive flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between"
      >
        <div class="min-w-0 space-y-1">
          <p class="text-lg font-semibold text-stone-50">{{ t.roleLabel }}</p>
          <p class="text-body-muted">
            <time :datetime="t.date">{{ formatAdelaideDate(t.date, 'long') }}</time>
            <span aria-hidden="true"> · </span>
            <span>{{ t.period }}</span>
          </p>
          <p class="text-xs text-stone-400">{{ t.rowLabel }} / {{ t.columnLabel }}</p>
        </div>
        <StatusChip :status="t.status" class="shrink-0 self-start sm:self-center" />
      </li>
    </ul>

    <div v-else class="empty-state">
      <p class="text-body-muted">No upcoming turns in fixtures.</p>
    </div>
  </div>
</template>