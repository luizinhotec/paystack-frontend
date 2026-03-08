<script setup lang="ts">
import { ref } from 'vue'
import { useRoute } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const sessionStore = useSessionStore()
const route = useRoute()
const email = ref('')

function getRedirectParam(): string | undefined {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/') ? redirect : undefined
}

async function loginWithEmail() {
  await sessionStore.login('email', email.value, getRedirectParam())
}

async function loginWithSocial(provider: 'google' | 'apple') {
  await sessionStore.login(provider, undefined, getRedirectParam())
}
</script>

<template>
  <div class="center">
    <section class="card">
      <p class="label">PayStack</p>
      <h1>Entrar na plataforma</h1>
      <p class="muted">Semana 1: base de autenticacao, rotas e estado de sessao.</p>

      <form class="form" @submit.prevent="loginWithEmail">
        <label for="email">Email</label>
        <input id="email" v-model="email" type="email" required placeholder="voce@empresa.com" />
        <button class="button primary" type="submit" :disabled="sessionStore.isLoading">
          Entrar com email
        </button>
      </form>

      <div class="divider">ou</div>

      <div class="social">
        <button
          class="button secondary"
          type="button"
          :disabled="sessionStore.isLoading"
          @click="loginWithSocial('google')"
        >
          Continuar com Google
        </button>
        <button
          class="button secondary"
          type="button"
          :disabled="sessionStore.isLoading"
          @click="loginWithSocial('apple')"
        >
          Continuar com Apple
        </button>
      </div>

      <p v-if="sessionStore.error" class="error">{{ sessionStore.error }}</p>
    </section>
  </div>
</template>

<style scoped>
.center {
  min-height: calc(100vh - 3rem);
  display: grid;
  place-items: center;
}

.card {
  width: min(460px, 100%);
  background-color: #ffffff;
  border: 1px solid #dce3f4;
  border-radius: 1rem;
  padding: 1.5rem;
  box-shadow: 0 10px 30px #1e2e5a14;
}

.label {
  margin: 0;
  color: #4a5ca5;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  font-size: 0.75rem;
}

h1 {
  margin: 0.6rem 0 0.5rem;
  color: #14213d;
}

.muted {
  margin: 0 0 1.25rem;
  color: #42527b;
}

.form {
  display: grid;
  gap: 0.7rem;
}

label {
  color: #27345a;
  font-weight: 600;
}

input {
  border: 1px solid #c7d3f3;
  border-radius: 0.7rem;
  padding: 0.75rem;
  font-size: 1rem;
}

.divider {
  margin: 1rem 0;
  text-align: center;
  color: #7382ac;
}

.social {
  display: grid;
  gap: 0.65rem;
}

.button {
  border: 0;
  border-radius: 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.75rem 1rem;
  cursor: pointer;
}

.button.primary {
  background-color: #1f4fff;
  color: #fff;
}

.button.secondary {
  color: #293457;
  background-color: #dbe6ff;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.error {
  margin: 1rem 0 0;
  color: #b42318;
}
</style>
