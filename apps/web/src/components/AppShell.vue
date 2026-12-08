<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useSessionStore } from '../stores/session'
import {
  CalendarDaysIcon,
  HomeIcon,
  UserGroupIcon,
  ClipboardDocumentListIcon,
} from '@heroicons/vue/24/outline'

const route = useRoute()
const session = useSessionStore()

const nav = [
  { name: 'Home', to: '/', icon: HomeIcon },
  { name: 'My roster', to: '/roster', icon: ClipboardDocumentListIcon },
  { name: 'Cover gaps', to: '/gaps', icon: UserGroupIcon },
  { name: 'Calendar', to: '/calendar', icon: CalendarDaysIcon },
]

const title = computed(() => {
  const item = nav.find((n) => n.to === route.path)
  return item?.name ?? 'Better HOPS Plus'
})
</script>

<template>
  <div class="min-h-screen bg-stone-950 text-stone-100">
    <header
      class="border-b border-stone-800 bg-gradient-to-r from-stone-950 via-stone-900 to-ranger-burgundy/30"
    >
      <div class="mx-auto flex max-w-5xl items-center justify-between gap-4 px-4 py-4">
        <div>
          <p class="text-eyebrow">Steam Ranger</p>
          <h1 class="text-xl font-semibold tracking-tight text-stone-50 sm:text-2xl">{{ title }}</h1>
        </div>
        <div v-if="session.user" class="text-right text-sm text-stone-300">
          <p>{{ session.user.displayName }}</p>
          <button
            type="button"
            class="text-ranger-gold underline-offset-2 transition-colors duration-200 hover:text-ranger-gold-bright hover:underline focus-visible:outline-ranger-gold/80"
            @click="session.logout()"
          >
            Sign out
          </button>
        </div>
      </div>
      <nav
        v-if="session.user"
        class="mx-auto flex max-w-5xl gap-1 overflow-x-auto px-2 pb-2"
        aria-label="Primary"
      >
        <RouterLink
          v-for="item in nav"
          :key="item.to"
          :to="item.to"
          class="flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-all duration-200 focus-visible:outline-ranger-gold/80"
          :class="
            route.path === item.to
              ? 'bg-ranger-burgundy/40 text-ranger-gold-bright shadow-inner ring-1 ring-ranger-gold/25'
              : 'text-stone-400 hover:bg-stone-900 hover:text-stone-100'
          "
        >
          <component :is="item.icon" class="size-5 shrink-0" aria-hidden="true" />
          {{ item.name }}
        </RouterLink>
      </nav>
    </header>
    <main class="mx-auto max-w-5xl px-4 py-8">
      <slot />
    </main>
  </div>
</template>
