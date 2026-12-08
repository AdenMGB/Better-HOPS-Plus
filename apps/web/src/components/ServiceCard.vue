<script setup lang="ts">
import type { ServiceDay } from '@bh/shared/types'
import { formatAdelaideDate } from '@bh/shared/utils/adelaideDateTime'
defineProps<{
  service: ServiceDay
}>()
</script>

<template>
  <article
    v-motion-slide-visible-once-bottom
    class="rounded-xl border p-4 shadow-sm transition-shadow duration-200"
    :class="
      service.emphasis === 'cockle-train'
        ? 'border-ranger-gold/40 bg-gradient-to-br from-stone-900 to-ranger-burgundy/20'
        : 'border-stone-800 bg-stone-900/80'
    "
  >
    <div class="flex items-start justify-between gap-3">
      <div>
        <p v-if="service.emphasis === 'cockle-train'" class="text-xs font-bold uppercase text-ranger-gold">
          Cockle Train
        </p>
        <h3 class="text-lg font-semibold">{{ service.serviceName }}</h3>
        <p class="text-sm text-stone-400">{{ formatAdelaideDate(service.date, 'long') }}</p>
      </div>
      <p v-if="service.departTime" class="text-right text-2xl font-bold tabular-nums text-ranger-gold">
        {{ service.departTime }}
      </p>
    </div>
    <p v-if="service.routeSummary" class="mt-2 text-sm text-stone-300">{{ service.routeSummary }}</p>
  </article>
</template>