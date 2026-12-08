<script setup lang="ts">
import { createApiClient } from '@bh/shared'
import type { CoverGap } from '@bh/shared'
import { onMounted, ref } from 'vue'
import GlossaryTip from '../components/GlossaryTip.vue'

const api = createApiClient()
const gaps = ref<CoverGap[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await api.rosterGaps()
    gaps.value = res.data
  } finally {
    loading.value = false
  }
})

function urgencyClass(u: CoverGap['urgency']) {
  if (u === 'critical') return 'text-red-400'
  if (u === 'short-notice') return 'text-orange-400'
  return 'text-stone-500'
}
</script>

<template>
  <div class="space-y-6">
    <h1 class="text-2xl font-semibold">
      <GlossaryTip term-key="cover" label="Cover needed" />
    </h1>
    <p class="text-sm text-stone-400">Read-only list — volunteering actions are not enabled in v1.</p>
    <p v-if="loading" class="text-stone-400">Loading…</p>
    <ul v-else class="space-y-3">
      <li v-for="gap in gaps" :key="gap.id" class="rounded-xl border border-stone-800 bg-stone-900 p-4">
        <div class="flex items-start justify-between gap-3">
          <div>
            <p class="font-medium">{{ gap.roleLabel }} · {{ gap.serviceName }}</p>
            <p class="text-sm text-stone-400">{{ gap.date }}</p>
            <p class="mt-2 text-sm">{{ gap.summary }}</p>
          </div>
        </div>
        <p class="mt-2 text-xs uppercase tracking-wide" :class="urgencyClass(gap.urgency)">{{ gap.urgency.replace('-', ' ') }}</p>
      </li>
    </ul>
  </div>
</template>