<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useSessionStore } from '../stores/session'
import type { DashboardSummary } from '@bh/shared/types'
import ServiceCard from '../components/ServiceCard.vue'
import StatusChip from '../components/StatusChip.vue'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'
import GlossaryTip from '../components/GlossaryTip.vue'

const session = useSessionStore()
const summary = ref<DashboardSummary | null>(null)
const error = ref('')

onMounted(async () => {
  try {
    const res = await session.api.servicesToday()
    summary.value = res.data
  } catch {
    error.value = 'Could not load dashboard.'
  }
})
</script>

<template>
  <div class="space-y-8">
    <section v-if="error" class="text-red-300">{{ error }}</section>
    <section v-if="summary" class="grid gap-4 sm:grid-cols-3">
      <h2 class="sr-only">Summary</h2>
      <div
        v-motion-slide-visible-once-bottom
        class="rounded-xl border border-stone-800 bg-stone-900 p-4"
      >
        <p class="text-sm text-stone-400">Cover gaps</p>
        <p class="text-3xl font-bold text-ranger-gold">{{ summary.gapCount }}</p>
        <GlossaryTip term-key="cover"><span class="text-xs text-stone-500">What is cover?</span></GlossaryTip>
      </div>
      <div
        v-motion-slide-visible-once-bottom
        class="rounded-xl border border-stone-800 bg-stone-900 p-4 sm:col-span-2"
      >
        <p class="text-sm text-stone-400">Next turn</p>
        <template v-if="summary.nextTurn">
          <p class="text-lg font-semibold">{{ summary.nextTurn.roleLabel }}</p>
          <p class="text-stone-400">{{ formatAdelaideDate(summary.nextTurn.date, 'long') }}</p>
          <StatusChip :status="summary.nextTurn.status" class="mt-2" />
        </template>
        <p v-else class="text-stone-500">No upcoming turns in fixture data.</p>
      </div>
    </section>

    <section>
      <h2 class="mb-4 text-lg font-semibold">Today's services</h2>
      <div v-if="summary" class="grid gap-4 md:grid-cols-2">
        <ServiceCard v-for="svc in summary.todayServices" :key="svc.id" :service="svc" />
      </div>
    </section>
  </div>
</template>