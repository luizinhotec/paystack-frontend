<script setup lang="ts">
import { computed, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { useSessionStore } from '@/stores/session'
import { buildPaymentUrl } from '@/utils/payment-link'
import { isLikelyStacksAddress, isValidUsdcxAmount } from '@/utils/validation'

const sessionStore = useSessionStore()
const recipient = ref(sessionStore.user?.address || '')
const amount = ref('')
const copied = ref(false)

const paymentUrl = computed(() =>
  buildPaymentUrl(window.location.origin, {
    to: recipient.value.trim(),
    token: 'usdcx',
    amount: amount.value.trim() || undefined,
  }),
)

const canGenerate = computed(() => Boolean(recipient.value.trim()))
const recipientIsValid = computed(() => isLikelyStacksAddress(recipient.value))
const amountIsValid = computed(() => !amount.value.trim() || isValidUsdcxAmount(amount.value))
const canOpenPay = computed(() => recipientIsValid.value && amountIsValid.value)
const payPath = computed(() => {
  const parsed = new URL(paymentUrl.value)
  return `${parsed.pathname}${parsed.search}`
})

async function copyUrl() {
  if (!canOpenPay.value) {
    return
  }

  await navigator.clipboard.writeText(paymentUrl.value)
  copied.value = true
  setTimeout(() => {
    copied.value = false
  }, 1800)
}
</script>

<template>
  <section class="card">
    <p class="label">Charge</p>
    <h2>Gerar link de pagamento</h2>

    <div class="form-grid">
      <div class="field">
        <label for="recipient">Endereco de recebimento (Stacks)</label>
        <input id="recipient" v-model="recipient" type="text" placeholder="SP..." />
        <p v-if="recipient && !recipientIsValid" class="error">
          Endereco Stacks invalido.
        </p>
      </div>

      <div class="field">
        <label for="amount">Valor (USDCx)</label>
        <input id="amount" v-model="amount" type="text" placeholder="Opcional para valor variavel" />
        <p v-if="amount && !amountIsValid" class="error">
          Valor invalido. Exemplo: 10.50
        </p>
      </div>
    </div>

    <div class="preview">
      <p class="muted">URL gerada</p>
      <code>{{ paymentUrl }}</code>
    </div>

    <div class="actions">
      <button class="button primary" :disabled="!canOpenPay" type="button" @click="copyUrl">
        {{ copied ? 'Copiado' : 'Copiar URL' }}
      </button>
      <RouterLink
        v-if="canGenerate"
        :class="['button secondary', { disabled: !canOpenPay }]"
        :to="canOpenPay ? payPath : '#'"
        :aria-disabled="!canOpenPay"
        >Abrir tela /pay</RouterLink
      >
    </div>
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

.form-grid {
  display: grid;
  gap: 0.8rem;
}

.field {
  display: grid;
  gap: 0.35rem;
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

.preview {
  margin-top: 1rem;
  background-color: #f6f8ff;
  border: 1px solid #dce3f4;
  border-radius: 0.7rem;
  padding: 0.8rem;
}

.muted {
  margin: 0 0 0.3rem;
  color: #4f5f8d;
}

code {
  word-break: break-all;
  color: #1a2850;
  font-size: 0.92rem;
}

.actions {
  margin-top: 1rem;
  display: flex;
  flex-wrap: wrap;
  gap: 0.6rem;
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
  color: #293457;
  background-color: #dbe6ff;
}

.button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.button.disabled {
  opacity: 0.6;
  pointer-events: none;
}

.error {
  color: #b42318;
  font-size: 0.9rem;
}

@media (max-width: 640px) {
  .card {
    padding: 0.9rem;
  }

  .button {
    width: 100%;
    text-align: center;
  }
}
</style>
