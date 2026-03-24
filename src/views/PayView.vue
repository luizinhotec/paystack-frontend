<script setup lang="ts">
import { computed, onUnmounted, ref } from 'vue'
import { useRoute } from 'vue-router'
import { parsePaymentQuery } from '@/utils/payment-link'
import { useSessionStore } from '@/stores/session'
import { useTransactionStore } from '@/stores/transactions'
import { transactionService, type TransactionStatus } from '@/services/transaction'
import { isValidUsdcxAmount } from '@/utils/validation'

const route = useRoute()
const sessionStore = useSessionStore()
const transactionStore = useTransactionStore()
const parsed = parsePaymentQuery(route.query)
const manualAmount = ref(parsed?.amount || '')
const isSubmitting = ref(false)
const error = ref<string | null>(null)
const txHash = ref<string | null>(null)
const txStatus = ref<TransactionStatus | null>(null)
const pollAttempts = ref(0)
const pollingTimedOut = ref(false)
let pollTimer: number | null = null

const isValid = computed(() => Boolean(parsed))
const finalAmount = computed(() => manualAmount.value.trim())
const amountIsValid = computed(() => isValidUsdcxAmount(finalAmount.value))
const canConfirm = computed(
  () =>
    isValid.value &&
    Boolean(finalAmount.value) &&
    amountIsValid.value &&
    Boolean(sessionStore.user?.address) &&
    Boolean(sessionStore.user?.walletId),
)
const isPending = computed(() => txStatus.value === 'pending')
const isSuccess = computed(() => txStatus.value === 'success')
const isFailed = computed(() => txStatus.value === 'failed')

function stopPolling() {
  if (pollTimer !== null) {
    window.clearInterval(pollTimer)
    pollTimer = null
  }
}

function startPolling(hash: string) {
  stopPolling()
  pollAttempts.value = 0
  pollingTimedOut.value = false

  pollTimer = window.setInterval(async () => {
    pollAttempts.value += 1

    try {
      const statusResult = await transactionService.getStatus(hash)
      txStatus.value = statusResult.status
      transactionStore.upsertRecord({
        txHash: hash,
        from: statusResult.from,
        to: statusResult.to,
        amount: statusResult.amount,
        status: statusResult.status,
        createdAt: statusResult.timestamp || new Date().toISOString(),
      })

      if (statusResult.status !== 'pending') {
        stopPolling()
      } else if (pollAttempts.value >= 10) {
        pollingTimedOut.value = true
        stopPolling()
      }
    } catch {
      error.value = 'Nao foi possivel consultar o status da transacao.'
      stopPolling()
    }
  }, 2000)
}

async function confirmPayment() {
  if (!canConfirm.value) {
    return
  }

  if (!parsed || !sessionStore.user) {
    return
  }

  isSubmitting.value = true
  error.value = null
  txHash.value = null
  txStatus.value = null
  pollingTimedOut.value = false

  try {
    const result = await transactionService.send({
      from: sessionStore.user.address,
      to: parsed.to,
      amount: finalAmount.value,
      walletId: sessionStore.user.walletId,
    })

    txHash.value = result.txHash
    txStatus.value = result.status
    transactionStore.upsertRecord({
      txHash: result.txHash,
      from: sessionStore.user.address,
      to: parsed.to,
      amount: finalAmount.value,
      status: result.status,
      createdAt: new Date().toISOString(),
    })

    if (result.status === 'pending') {
      startPolling(result.txHash)
    }
  } catch {
    error.value = 'Falha ao enviar a transacao.'
  } finally {
    isSubmitting.value = false
  }
}

function retryPolling() {
  if (!txHash.value || txStatus.value !== 'pending') {
    return
  }

  startPolling(txHash.value)
}

onUnmounted(() => {
  stopPolling()
})
</script>

<template>
  <section class="card">
    <p class="label">Pay</p>
    <h2>Confirmar pagamento</h2>

    <p v-if="!isValid" class="error">
      Link de pagamento invalido. Confira os parametros: to, token e amount.
    </p>

    <template v-else>
      <div class="summary">
        <p><strong>Para:</strong> {{ parsed?.to }}</p>
        <p><strong>Token:</strong> {{ parsed?.token.toUpperCase() }}</p>
      </div>

      <div class="field">
        <label for="amount">Valor (USDCx)</label>
        <input id="amount" v-model="manualAmount" type="text" placeholder="Digite o valor" />
      </div>
      <p v-if="manualAmount && !amountIsValid" class="error">
        Valor invalido. Use formato numerico, exemplo: 10.50
      </p>

      <button
        class="button primary"
        :disabled="!canConfirm || isSubmitting"
        type="button"
        @click="confirmPayment"
      >
        {{ isSubmitting ? 'Enviando...' : 'Confirmar pagamento' }}
      </button>

      <p v-if="txHash" class="muted"><strong>Tx Hash:</strong> {{ txHash }}</p>

      <p v-if="isPending" class="pending">Transacao pendente. Consultando confirmacao...</p>
      <p v-if="isSuccess" class="success">Pagamento confirmado com sucesso.</p>
      <p v-if="isFailed" class="error">Transacao falhou.</p>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="isPending" class="muted">Tentativas de consulta: {{ pollAttempts }}</p>
      <p v-if="pollingTimedOut" class="error">Consulta de status pausada por timeout.</p>
      <button
        v-if="pollingTimedOut && isPending"
        class="button secondary"
        type="button"
        @click="retryPolling"
      >
        Tentar status novamente
      </button>

      <p v-if="!sessionStore.user?.walletId" class="error">
        WalletId indisponivel na sessao para envio de transacao.
      </p>
    </template>
  </section>
</template>

<style scoped>
.card {
  width: 100%;
  min-width: 0;
  max-width: 860px;
  background-color: #fff;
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
  margin: 0.75rem 0 1rem;
  color: #14213d;
}

.summary {
  display: grid;
  gap: 0.35rem;
  margin-bottom: 0.9rem;
}

.summary p {
  overflow-wrap: anywhere;
}

.field {
  display: grid;
  gap: 0.35rem;
  margin-bottom: 1rem;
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

.button {
  border: 0;
  border-radius: 0.75rem;
  font-size: 0.95rem;
  font-weight: 600;
  padding: 0.65rem 1rem;
  cursor: pointer;
}

.button.primary {
  background-color: #1f4fff;
  color: #fff;
}

.button.secondary {
  margin-top: 0.5rem;
  background-color: #dbe6ff;
  color: #293457;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.success {
  margin-top: 1rem;
  color: #067647;
  font-weight: 600;
}

.pending {
  margin-top: 1rem;
  color: #b54708;
  font-weight: 600;
}

.error {
  margin-top: 0.5rem;
  color: #b42318;
}

.muted {
  margin-top: 0.5rem;
  color: #44537f;
  overflow-wrap: anywhere;
}

@media (max-width: 640px) {
  .card {
    padding: 0.9rem;
  }

  .button {
    width: 100%;
  }
}
</style>
