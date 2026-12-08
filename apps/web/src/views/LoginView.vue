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
    class="mx-auto max-w-md rounded-2xl border border-stone-800 bg-gradient-to-b from-stone-900 to-ranger-burgundy-deep/40 p-8 shadow-xl shadow-black/40 ring-1 ring-ranger-gold/10"
  >
    <p class="text-eyebrow">Steam Ranger</p>
    <h2 class="mt-2 text-2xl font-bold tracking-tight text-stone-50">Sign in</h2>
    <p class="mt-2 text-body-muted">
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
          class="input-field"
        />
      </label>
      <label class="block text-sm">
        <span class="text-stone-300">Password</span>
        <input
          v-model="password"
          type="password"
          autocomplete="current-password"
          required
          class="input-field"
        />
      </label>
      <p v-if="error" class="rounded-lg border border-red-900/40 bg-red-950/30 px-3 py-2 text-sm text-red-200" role="alert">
        {{ error }}
      </p>
      <button type="submit" :disabled="loading" class="btn-primary w-full">
        {{ loading ? 'Signing in…' : 'Continue' }}
      </button>
    </form>
  </div>
</template>