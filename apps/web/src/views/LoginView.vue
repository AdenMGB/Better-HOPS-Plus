<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useSessionStore } from '../stores/session'

const username = ref('')
const password = ref('')
const error = ref('')
const loading = ref(false)
const session = useSessionStore()
const router = useRouter()
const route = useRoute()

async function submit() {
  error.value = ''
  loading.value = true
  try {
    await session.login(username.value, password.value)
    const redirect = (route.query.redirect as string) || '/'
    await router.push(redirect)
  } catch {
    error.value = 'Sign-in failed. Check HOPS credentials configured on the server.'
  } finally {
    loading.value = false
  }
}
</script>

<template>
  <div
    v-motion-fade-visible
    class="mx-auto max-w-md rounded-2xl border border-stone-800 bg-stone-900/90 p-8 shadow-xl"
  >
    <h2 class="text-2xl font-bold">Sign in</h2>
    <p class="mt-2 text-sm text-stone-400">
      Uses your HOPS account via the Better HOPS Plus server — read-only roster views.
    </p>
    <form class="mt-6 space-y-4" @submit.prevent="submit">
      <label class="block text-sm">
        <span class="text-stone-300">HOPS username</span>
        <input
          v-model="username"
          type="text"
          autocomplete="username"
          required
          class="mt-1 w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 focus-visible:outline-amber-400"
        />
      </label>
      <label class="block text-sm">
        <span class="text-stone-300">Password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="mt-1 w-full rounded-lg border border-stone-700 bg-stone-950 px-3 py-2 focus-visible:outline-amber-400"
        />
      </label>
      <p v-if="error" class="text-sm text-red-300">{{ error }}</p>
      <button
        type="submit"
        :disabled="loading"
        class="w-full rounded-lg bg-ranger-burgundy px-4 py-2.5 font-semibold text-stone-50 transition hover:bg-red-900 disabled:opacity-50 duration-200"
      >
        {{ loading ? 'Signing in…' : 'Continue' }}
      </button>
    </form>
  </div>
</template>