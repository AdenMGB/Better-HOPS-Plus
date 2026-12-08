<script setup lang="ts">
import { createApiClient } from '@bh/shared'
import type { CoverGap } from '@bh/shared'
import { onMounted, ref } from 'vue'
import GlossaryTip from '../components/GlossaryTip.vue'
import SkeletonBlock from '../components/SkeletonBlock.vue'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'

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
  if (u === 'critical') return 'text-red-300'
  if (u === 'short-notice') return 'text-orange-300'
  return 'text-stone-400'
}
</script>

<template>
  <div class="space-y-6">
    <header class="space-y-1">
      <p class="text-eyebrow">Volunteers needed</p>
      <h1 class="text-page-title">
        <GlossaryTip term-key="cover" label="Cover needed" />
      </h1>
      <p class="text-body-muted">Read-only list — volunteering actions are not enabled in v1.</p>
      <div class="divider-gold" aria-hidden="true" />
    </header>

    <div v-if="loading" class="space-y-3" aria-busy="true">
      <div v-for="n in 3" :key="n" class="card-surface">
        <SkeletonBlock :lines="4" />
      </div>
    </div>

    <ul v-else-if="gaps.length" class="space-y-3">
      <li
        v-for="gap in gaps"
        :key="gap.id"
        v-motion-slide-visible-once-bottom
        class="card-interactive"
      >
        <div class="flex items-start justify-between gap-3">
          <div class="min-w-0 space-y-1">
            <p class="text-lg font-medium text-stone-50">{{ gap.roleLabel }} · {{ gap.serviceName }}</p>
            <p class="text-body-muted">
              <time :datetime="gap.date">{{ formatAdelaideDate(gap.date, 'long') }}</time>
            </p>
            <p class="mt-2 text-sm leading-relaxed text-stone-300">{{ gap.summary }}</p>
          </div>
        </div>
        <p class="mt-3 text-caption" :class="urgencyClass(gap.urgency)">
          {{ gap.urgency.replace('-', ' ') }}
        </p>
      </li>
    </ul>

    <div v-else class="empty-state">
      <p class="text-body-muted">No cover gaps right now — thanks for checking.</p>
    </div>
  </div>
</template>