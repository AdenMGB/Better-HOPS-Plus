<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useSessionStore } from '../stores/session'
import type { DashboardSummary } from '@bh/shared/types'
import ServiceCard from '../components/ServiceCard.vue'
import StatusChip from '../components/StatusChip.vue'
import SkeletonBlock from '../components/SkeletonBlock.vue'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'
import GlossaryTip from '../components/GlossaryTip.vue'

const session = useSessionStore()
const summary = ref<DashboardSummary | null>(null)
const error = ref('')
const loading = ref(true)

onMounted(async () => {
  try {
    const res = await session.api.servicesToday()
    summary.value = res.data
  } catch {
    error.value = 'Could not load dashboard.'
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="space-y-10">
    <section
      v-if="error"
      class="rounded-lg border border-red-900/50 bg-red-950/40 px-4 py-3 text-sm text-red-200"
      role="alert"
    >
      {{ error }}
    </section>

    <section v-if="loading" class="space-y-4" aria-busy="true" aria-label="Loading dashboard">
      <div class="skeleton h-4 w-24" />
      <div class="skeleton h-6 w-48" />
      <div class="grid gap-4 sm:grid-cols-3">
        <div class="card-surface space-y-3">
          <div class="skeleton h-3 w-20" />
          <div class="skeleton h-10 w-16" />
        </div>
        <div class="card-surface space-y-3 sm:col-span-2">
          <SkeletonBlock :lines="3" />
        </div>
      </div>
    </section>

    <section v-else-if="summary" class="space-y-4">
      <div class="flex flex-col gap-1">
        <p class="text-eyebrow">Overview</p>
        <h2 class="text-section-title">Your shift at a glance</h2>
        <div class="divider-gold" aria-hidden="true" />
      </div>
      <div class="grid gap-4 sm:grid-cols-3">
        <h2 class="sr-only">Summary</h2>
        <div v-motion-slide-visible-once-bottom class="card-stat">
          <p class="text-caption">Cover gaps</p>
          <p class="card-stat-value">{{ summary.gapCount }}</p>
          <GlossaryTip term-key="cover">
            <span class="text-xs text-stone-400">What is cover?</span>
          </GlossaryTip>
        </div>
        <div v-motion-slide-visible-once-bottom class="card-stat sm:col-span-2">
          <p class="text-caption">Next turn</p>
          <template v-if="summary.nextTurn">
            <p class="mt-1 text-xl font-semibold text-stone-50">{{ summary.nextTurn.roleLabel }}</p>
            <p class="text-body-muted">{{ formatAdelaideDate(summary.nextTurn.date, 'long') }}</p>
            <StatusChip :status="summary.nextTurn.status" class="mt-3" />
          </template>
          <p v-else class="text-body-muted">No upcoming turns in fixture data.</p>
        </div>
      </div>
    </section>

    <section>
      <div class="mb-5 flex flex-col gap-1">
        <p class="text-eyebrow">Schedule</p>
        <h2 class="text-section-title">Today's services</h2>
        <div class="divider-gold" aria-hidden="true" />
      </div>
      <div v-if="loading" class="grid gap-4 md:grid-cols-2">
        <div v-for="n in 2" :key="n" class="card-surface space-y-3">
          <SkeletonBlock :lines="3" />
        </div>
      </div>
      <div v-else-if="summary && summary.todayServices.length" class="grid gap-4 md:grid-cols-2">
        <ServiceCard v-for="svc in summary.todayServices" :key="svc.id" :service="svc" />
      </div>
      <div v-else-if="summary" class="empty-state">
        <p class="text-body-muted">No services scheduled for today in fixture data.</p>
      </div>
    </section>
  </div>
</template>