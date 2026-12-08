<script setup lang="ts">
import { inject, onMounted, ref } from 'vue'
import { createApiClient } from '@bh/shared/api'
import type { DashboardSummary } from '@bh/shared/types'

const apiBase = inject<string>('apiBase', 'https://bh.adenmgb.com')
const api = createApiClient({ baseUrl: apiBase })
const summary = ref<DashboardSummary | null>(null)
const authed = ref(false)

onMounted(async () => {
  try {
    await api.me()
    authed.value = true
    const res = await api.servicesToday()
    summary.value = res.data
  } catch {
    authed.value = false
  }
})
</script>

<template>
  <div class="min-h-screen bg-stone-950 p-6 text-stone-100">
    <header class="mb-6 border-b border-stone-800 pb-4">
      <p class="text-xs uppercase tracking-widest text-amber-400">Better HOPS Plus Desktop</p>
      <h1 class="text-2xl font-bold">Steam Ranger roster</h1>
      <p class="text-sm text-stone-400">API: {{ apiBase }}</p>
    </header>
    <p v-if="!authed" class="text-stone-400">Sign in via the web app to establish a session cookie, or embed login later.</p>
    <div v-else-if="summary" class="space-y-4">
      <p class="text-lg">Cover gaps today: <strong class="text-amber-300">{{ summary.gapCount }}</strong></p>
      <ul class="space-y-2">
        <li v-for="svc in summary.todayServices" :key="svc.id" class="rounded-lg border border-stone-800 p-3">
          {{ svc.serviceName }} — {{ svc.departTime }}
        </li>
      </ul>
    </div>
  </div>
</template>