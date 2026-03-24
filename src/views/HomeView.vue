<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { walletService, type WalletBalance } from '@/services/wallet'
import { useSessionStore } from '@/stores/session'
import { useTransactionStore } from '@/stores/transactions'

const sessionStore = useSessionStore()
const transactionStore = useTransactionStore()
const balance = ref<WalletBalance | null>(null)
const isLoadingBalance = ref(false)
const balanceError = ref<string | null>(null)
const backendOffline = ref(false)

async function loadBalance() {
  if (!sessionStore.user?.address) {
    balanceError.value = 'Endereco de carteira nao encontrado para o usuario atual.'
    return
  }

  isLoadingBalance.value = true
  balanceError.value = null
  backendOffline.value = false

  try {
    balance.value = await walletService.getBalance(sessionStore.user.address)
  } catch (error) {
    const message = error instanceof Error ? error.message : ''
    if (message.includes('Failed to fetch') || message.includes('NetworkError')) {
      backendOffline.value = true
      balanceError.value = 'Backend indisponivel no momento.'
    } else {
      balanceError.value = 'Nao foi possivel carregar o saldo da carteira.'
    }
  } finally {
    isLoadingBalance.value = false
  }
}

onMounted(async () => {
  await loadBalance()
})

function formatDate(value: string) {
  return new Date(value).toLocaleString()
}

function shortHash(value: string) {
  return value.length > 16 ? `${value.slice(0, 10)}...${value.slice(-6)}` : value
}

function statusClass(status: string) {
  if (status === 'success') return 'ok'
  if (status === 'failed') return 'failed'
  return 'pending'
}
</script>

<template>
  <div class="stack">
    <section class="card">
      <p class="label">Sessao ativa</p>
      <h2>Bem-vindo, {{ sessionStore.user?.name }}</h2>
      <p class="muted">Email: {{ sessionStore.user?.email }}</p>
      <p class="muted">Provider: {{ sessionStore.user?.provider }}</p>
      <p class="muted">Endereco: {{ sessionStore.user?.address }}</p>
    </section>

    <section class="card">
      <div class="row">
        <div>
          <p class="label">Carteira</p>
          <h2>Saldo</h2>
        </div>
        <button class="button" type="button" :disabled="isLoadingBalance" @click="loadBalance">
          Atualizar saldo
        </button>
      </div>

      <p v-if="isLoadingBalance" class="muted">Carregando saldo...</p>
      <div v-else-if="balanceError" class="error-box">
        <p class="error">{{ balanceError }}</p>
        <p v-if="backendOffline" class="muted">
          Verifique se o servidor PHP esta rodando em <code>http://localhost:8080</code>.
        </p>
        <button class="button" type="button" @click="loadBalance">Tentar novamente</button>
      </div>
      <div v-else-if="balance" class="balances">
        <div class="balance-item">
          <span>USDCx</span>
          <strong>{{ balance.usdcx }}</strong>
        </div>
        <div class="balance-item">
          <span>USDCx (raw)</span>
          <strong>{{ balance.usdcxRaw }}</strong>
        </div>
        <div class="balance-item">
          <span>STX</span>
          <strong>{{ balance.stx }}</strong>
        </div>
      </div>
    </section>

    <section class="card">
      <div class="row">
        <div>
          <p class="label">Transacoes</p>
          <h2>Historico recente</h2>
        </div>
        <button
          v-if="transactionStore.recent.length > 0"
          class="button"
          type="button"
          @click="transactionStore.clearAll"
        >
          Limpar historico
        </button>
      </div>

      <p v-if="transactionStore.recent.length === 0" class="muted">
        Nenhuma transacao registrada ainda.
      </p>

      <div v-else class="history">
        <article v-for="item in transactionStore.recent" :key="item.txHash" class="history-item">
          <p class="tx-line"><strong>Hash:</strong> {{ shortHash(item.txHash) }}</p>
          <p class="tx-line"><strong>Valor:</strong> {{ item.amount }} USDCx</p>
          <p class="tx-line"><strong>Destino:</strong> {{ item.to }}</p>
          <p class="tx-line">
            <strong>Status:</strong>
            <span :class="['status-badge', statusClass(item.status)]">{{ item.status }}</span>
          </p>
          <p class="tx-line"><strong>Atualizado:</strong> {{ formatDate(item.updatedAt) }}</p>
        </article>
      </div>
    </section>
  </div>
</template>

<style scoped>
.stack {
  display: grid;
  gap: 1rem;
}

.card {
  width: 100%;
  min-width: 0;
  max-width: 860px;
  background-color: #ffffff;
  border: 1px solid #dce3f4;
  border-radius: 1rem;
  padding: 1.25rem;
  box-shadow: 0 8px 30px #1e2e5a14;
}

.label {
  margin: 0;
  color: #4a5ca5;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-weight: 700;
  font-size: 0.75rem;
}

h2 {
  margin: 0.75rem 0 0.5rem;
  color: #14213d;
}

.muted {
  margin: 0.35rem 0;
  color: #3a4a74;
  overflow-wrap: anywhere;
}

.row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
}

.button {
  border: 0;
  border-radius: 0.7rem;
  padding: 0.65rem 1rem;
  background-color: #dbe6ff;
  color: #293457;
  font-weight: 600;
  cursor: pointer;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.balances {
  margin-top: 1rem;
  display: grid;
  gap: 0.7rem;
}

.balance-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.75rem;
  background-color: #f6f8ff;
  border: 1px solid #dce3f4;
  border-radius: 0.75rem;
  padding: 0.7rem 0.9rem;
}

.balance-item span {
  color: #4b5a86;
}

.balance-item strong {
  color: #101a34;
}

.error {
  margin-top: 0.7rem;
  color: #b42318;
}

.error-box {
  margin-top: 0.7rem;
  display: grid;
  gap: 0.55rem;
}

.history {
  margin-top: 0.9rem;
  display: grid;
  gap: 0.6rem;
}

.history-item {
  border: 1px solid #dce3f4;
  border-radius: 0.75rem;
  background-color: #f8faff;
  padding: 0.75rem;
}

.tx-line {
  margin: 0.15rem 0;
  color: #22325c;
  word-break: break-all;
}

.status-badge {
  display: inline-block;
  border-radius: 999px;
  padding: 0.08rem 0.55rem;
  font-size: 0.8rem;
  font-weight: 700;
  text-transform: lowercase;
}

.status-badge.ok {
  color: #067647;
  background-color: #e8f6ef;
}

.status-badge.failed {
  color: #b42318;
  background-color: #fdeceb;
}

.status-badge.pending {
  color: #b54708;
  background-color: #fff4e6;
}

code {
  color: #1a2850;
}

@media (max-width: 640px) {
  .card {
    padding: 0.9rem;
  }

  .row {
    flex-wrap: wrap;
    align-items: flex-start;
  }

  .button {
    width: 100%;
  }

  .balance-item {
    flex-wrap: wrap;
  }
}
</style>
