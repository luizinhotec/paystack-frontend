import './assets/main.css'

import { createApp } from 'vue'
import { createPinia } from 'pinia'

import App from './App.vue'
import router from './router'
import { useSessionStore } from './stores/session'
import { useTransactionStore } from './stores/transactions'

const app = createApp(App)
const pinia = createPinia()

app.use(pinia)
app.use(router)

const sessionStore = useSessionStore(pinia)
sessionStore.bootstrapFromStorage()
const transactionStore = useTransactionStore(pinia)
transactionStore.bootstrapFromStorage()

app.mount('#app')
