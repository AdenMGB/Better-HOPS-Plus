<script setup lang="ts">
import { steamRangerGlossary } from '@bh/shared'

const entries = Object.entries(steamRangerGlossary).sort((a, b) =>
  a[1].term.localeCompare(b[1].term),
)
</script>

<template>
  <div v-motion-fade-visible class="space-y-6">
    <header class="space-y-1">
      <p class="text-eyebrow">Reference</p>
      <h1 class="text-page-title">Steam Ranger glossary</h1>
      <p class="text-body-muted max-w-2xl">
        Plain-language definitions for roster and operations terms used across Better HOPS Plus.
      </p>
      <div class="divider-gold" aria-hidden="true" />
    </header>
    <ul class="grid gap-3 sm:grid-cols-2">
      <li
        v-for="[key, entry] in entries"
        :key="key"
        v-motion-slide-visible-once-bottom
        class="card-interactive"
      >
        <p class="text-caption">{{ key.replace(/_/g, ' ') }}</p>
        <p class="mt-1 text-lg font-semibold text-stone-50">{{ entry.term }}</p>
        <p class="mt-2 text-body-muted">{{ entry.plain }}</p>
        <p v-if="entry.hint" class="mt-2 text-xs text-stone-500">{{ entry.hint }}</p>
      </li>
    </ul>
  </div>
</template>
