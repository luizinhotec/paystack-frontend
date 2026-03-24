<script setup lang="ts">
import { computed } from 'vue'
import { RouterLink, RouterView, useRoute } from 'vue-router'
import { useSessionStore } from '@/stores/session'

const sessionStore = useSessionStore()
const route = useRoute()
const showHeader = computed(() => sessionStore.isAuthenticated)
const isActiveHome = computed(() => route.name === 'home')
const isActiveCharge = computed(() => route.name === 'charge')

function onLogout() {
  sessionStore.clearSession()
}
</script>

<template>
  <div class="app-shell">
    <header v-if="showHeader" class="app-header">
      <div class="brand">
        <div>
          <p class="eyebrow">PayStack</p>
          <h1 class="title">Dashboard</h1>
        </div>

        <nav class="top-nav">
          <RouterLink :class="['nav-link', { active: isActiveHome }]" to="/app">Inicio</RouterLink>
          <RouterLink :class="['nav-link', { active: isActiveCharge }]" to="/charge"
            >Charge</RouterLink
          >
        </nav>
      </div>

      <button class="button secondary" type="button" @click="onLogout">Sair</button>
    </header>

    <main class="app-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.app-shell {
  min-height: 100vh;
  background: radial-gradient(circle at top right, #f6f8ff, #eef2ff 45%, #edf4ff 100%);
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 0.75rem;
  padding: 1.5rem;
  border-bottom: 1px solid #dce3f4;
  background-color: #ffffffcc;
  backdrop-filter: blur(8px);
}

.brand {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 1.25rem;
}

.app-content {
  padding: 1.5rem;
}

.eyebrow {
  margin: 0;
  color: #4a5ca5;
  font-weight: 600;
  font-size: 0.75rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.title {
  margin: 0.25rem 0 0;
  color: #14213d;
  font-size: 1.35rem;
}

.button {
  border: 0;
  border-radius: 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.65rem 1rem;
  cursor: pointer;
}

.button.secondary {
  color: #293457;
  background-color: #dbe6ff;
}

.top-nav {
  display: flex;
  flex-wrap: wrap;
  gap: 0.4rem;
}

.nav-link {
  color: #34446e;
  background-color: #eef2ff;
  border: 1px solid #d6dff7;
  border-radius: 0.55rem;
  padding: 0.45rem 0.75rem;
  font-size: 0.9rem;
  font-weight: 600;
}

.nav-link.active {
  color: #ffffff;
  background-color: #3557e6;
  border-color: #3557e6;
}

@media (max-width: 640px) {
  .app-header {
    padding: 0.9rem;
  }

  .app-content {
    padding: 0.9rem;
  }

  .title {
    font-size: 1.15rem;
  }

  .button.secondary {
    margin-left: auto;
  }
}
</style>
