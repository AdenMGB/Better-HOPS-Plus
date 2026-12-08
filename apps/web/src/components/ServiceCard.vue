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
    class="card-interactive"
    :class="
      service.emphasis === 'cockle-train'
        ? 'border-ranger-gold/40 bg-gradient-to-br from-stone-900 to-ranger-burgundy/25'
        : ''
    "
  >
    <div class="flex items-start justify-between gap-3">
      <div class="min-w-0">
        <p
          v-if="service.emphasis === 'cockle-train'"
          class="text-xs font-bold uppercase tracking-wide text-ranger-gold"
        >
          Cockle Train
        </p>
        <h3 class="text-lg font-semibold text-stone-50">{{ service.serviceName }}</h3>
        <p class="text-body-muted">
          <time :datetime="service.date">{{ formatAdelaideDate(service.date, 'long') }}</time>
        </p>
      </div>
      <p
        v-if="service.departTime"
        class="shrink-0 text-right text-2xl font-bold tabular-nums text-ranger-gold"
      >
        {{ service.departTime }}
      </p>
    </div>
    <p v-if="service.routeSummary" class="mt-2 text-sm leading-relaxed text-stone-300">
      {{ service.routeSummary }}
    </p>
  </article>
</template>