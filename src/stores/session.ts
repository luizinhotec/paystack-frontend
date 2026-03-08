import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import router from '@/router'
import { authService, type LoginProvider } from '@/services/auth'

const STORAGE_KEY = 'paystack.session'

type SessionUser = {
  email: string
  name: string
  provider: LoginProvider
  address: string
  walletId: string
}

export const useSessionStore = defineStore('session', () => {
  const token = ref<string | null>(null)
  const user = ref<SessionUser | null>(null)
  const isLoading = ref(false)
  const error = ref<string | null>(null)

  const isAuthenticated = computed(() => Boolean(token.value))

  function bootstrapFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return
    }

    try {
      const parsed = JSON.parse(raw) as { token: string; user: SessionUser }
      token.value = parsed.token
      user.value = parsed.user
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  function persist() {
    if (!token.value || !user.value) {
      localStorage.removeItem(STORAGE_KEY)
      return
    }

    localStorage.setItem(STORAGE_KEY, JSON.stringify({ token: token.value, user: user.value }))
  }

  async function login(provider: LoginProvider, email?: string, redirectTo?: string) {
    isLoading.value = true
    error.value = null

    try {
      const response = await authService.login({ provider, email })
      token.value = response.token
      user.value = response.user
      persist()
      await router.push(redirectTo || { name: 'home' })
    } catch {
      error.value = 'Nao foi possivel autenticar no momento.'
    } finally {
      isLoading.value = false
    }
  }

  async function clearSession() {
    token.value = null
    user.value = null
    error.value = null
    localStorage.removeItem(STORAGE_KEY)
    await router.push({ name: 'login' })
  }

  return {
    token,
    user,
    isLoading,
    error,
    isAuthenticated,
    bootstrapFromStorage,
    login,
    clearSession,
  }
})
