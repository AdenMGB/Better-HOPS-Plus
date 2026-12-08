<script setup lang="ts">
import { inject, onMounted, ref } from 'vue'
import { createApiClient } from '@bh/shared/api'
import type { DashboardSummary } from '@bh/shared/types'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'

const apiBase = inject<string>('apiBase', 'https://bh.adenmgb.com')
const api = createApiClient({ baseUrl: apiBase })
const summary = ref<DashboardSummary | null>(null)
const authed = ref(false)
const loading = ref(true)

onMounted(async () => {
  try {
    await api.me()
    authed.value = true
    const res = await api.servicesToday()
    summary.value = res.data
  } catch {
    authed.value = false
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-stone-950 p-6 text-stone-100">
    <header class="mb-8 space-y-1 border-b border-stone-800 pb-4">
      <p class="text-eyebrow">Better HOPS Plus</p>
      <h1 class="text-page-title">Steam Ranger roster</h1>
      <p class="text-body-muted">API: {{ apiBase }}</p>
      <div class="divider-gold" aria-hidden="true" />
    </header>

    <div v-if="loading" class="space-y-4" aria-busy="true">
      <div class="skeleton h-4 w-40" />
      <div class="card-surface space-y-3">
        <div class="skeleton h-8 w-12" />
      </div>
    </div>

    <div v-else-if="!authed" class="empty-state max-w-lg">
      <p class="text-body-muted">
        Sign in via the web app to establish a session cookie, or embed login later.
      </p>
    </div>

    <div v-else-if="summary" v-motion-fade-visible class="space-y-6">
      <section class="card-stat inline-block min-w-[12rem]">
        <p class="text-caption">Cover gaps today</p>
        <p class="card-stat-value">{{ summary.gapCount }}</p>
      </section>

      <section class="space-y-3">
        <h2 class="text-section-title">Today's services</h2>
        <ul v-if="summary.todayServices.length" class="space-y-3">
          <li
            v-for="svc in summary.todayServices"
            :key="svc.id"
            v-motion-slide-visible-once-bottom
            class="card-interactive"
            :class="
              svc.emphasis === 'cockle-train'
                ? 'border-ranger-gold/35 bg-gradient-to-br from-stone-900 to-ranger-burgundy/20'
                : ''
            "
          >
            <p class="font-semibold text-stone-50">{{ svc.serviceName }}</p>
            <p class="text-body-muted">
              <time v-if="svc.date" :datetime="svc.date">
                {{ formatAdelaideDate(svc.date, 'long') }}
              </time>
              <span v-if="svc.departTime" aria-hidden="true"> · </span>
              <span v-if="svc.departTime" class="tabular-nums text-ranger-gold">{{ svc.departTime }}</span>
            </p>
          </li>
        </ul>
        <div v-else class="empty-state">
          <p class="text-body-muted">No services scheduled for today.</p>
        </div>
      </section>
    </div>
  </div>
</template>
