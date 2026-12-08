<script setup lang="ts">
import { createApiClient } from '@bh/shared'
import type { MyTurn } from '@bh/shared'
import { onMounted, ref } from 'vue'
import GlossaryTip from '../components/GlossaryTip.vue'
import StatusChip from '../components/StatusChip.vue'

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
    <h1 class="text-2xl font-semibold">
      My <GlossaryTip term-key="turn" label="roster" />
    </h1>
    <p v-if="loading" class="text-stone-400">Loading…</p>
    <ul v-else class="space-y-3">
      <li
        v-for="t in turns"
        :key="t.id"
        v-motion-slide-visible-once-right
        class="flex flex-col gap-2 rounded-xl border border-stone-800 bg-stone-900 p-4 sm:flex-row sm:items-center sm:justify-between"
      >
        <div>
          <p class="font-medium">{{ t.roleLabel }}</p>
          <p class="text-sm text-stone-400">{{ t.date }} · {{ t.period }}</p>
          <p class="text-xs text-stone-500">{{ t.rowLabel }} / {{ t.columnLabel }}</p>
        </div>
        <StatusChip :status="t.status" />
      </li>
    </ul>
    <p v-if="!loading && turns.length === 0" class="text-stone-500">No upcoming turns in fixtures.</p>
  </div>
</template>