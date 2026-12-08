import { defineStore } from 'pinia'
import { ref } from 'vue'
import { createApiClient, type ApiClient } from '@bh/shared/api'
import type { UserProfile } from '@bh/shared/types'

export const useSessionStore = defineStore('session', () => {
  const user = ref<UserProfile | null>(null)
  const loading = ref(false)
  const api: ApiClient = createApiClient()

  async function hydrate() {
    if (loading.value) return
    loading.value = true
    try {
      const res = await api.me()
      user.value = res.data
    } catch {
      user.value = null
    } finally {
      loading.value = false
    }
  }

  async function login(username: string, password: string) {
    const res = await api.login(username, password)
    user.value = res.data
  }

  async function logout() {
    await api.logout()
    user.value = null
  }

  return { user, loading, hydrate, login, logout, api }
})