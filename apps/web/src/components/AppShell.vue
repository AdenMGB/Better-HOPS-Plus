<script setup lang="ts">
import { RouterLink, useRoute } from 'vue-router'
import { computed } from 'vue'
import { useSessionStore } from '../stores/session'
import {
  BookOpenIcon,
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
  { name: 'Glossary', to: '/glossary', icon: BookOpenIcon },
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
          <p class="text-xs font-medium uppercase tracking-widest text-ranger-gold">Steam Ranger</p>
          <h1 class="text-xl font-semibold tracking-tight">{{ title }}</h1>
        </div>
        <div v-if="session.user" class="text-right text-sm text-stone-400">
          <p>{{ session.user.displayName }}</p>
          <button
            type="button"
            class="text-ranger-gold underline-offset-2 hover:underline focus-visible:outline-amber-400"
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
          class="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-amber-400"
          :class="
            route.path === item.to
              ? 'bg-stone-800 text-ranger-gold'
              : 'text-stone-400 hover:bg-stone-900 hover:text-stone-200'
          "
        >
          <component :is="item.icon" class="size-5 shrink-0" aria-hidden="true" />
          {{ item.name }}
        </RouterLink>
      </nav>
    </header>
    <main class="mx-auto max-w-5xl px-4 py-6">
      <slot />
    </main>
  </div>
</template>