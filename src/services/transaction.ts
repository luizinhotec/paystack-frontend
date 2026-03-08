import { http } from '@/services/http'

export type TransactionStatus = 'pending' | 'success' | 'failed'

export type SendTransactionInput = {
  from: string
  to: string
  amount: string
  walletId: string
}

export type SendTransactionResult = {
  txHash: string
  status: TransactionStatus
}

export type TransactionDetails = {
  status: TransactionStatus
  from: string
  to: string
  amount: string
  timestamp?: string
  blockHeight?: number
}

const useMockTransactions = import.meta.env.VITE_USE_MOCK_TRANSACTIONS === 'true'
const mockTxState = new Map<string, { checks: number; details: TransactionDetails }>()

function createMockHash() {
  return `0xmock${Math.random().toString(16).slice(2, 14)}`
}

export const transactionService = {
  async send(input: SendTransactionInput): Promise<SendTransactionResult> {
    if (useMockTransactions) {
      const txHash = createMockHash()
      mockTxState.set(txHash, {
        checks: 0,
        details: {
          status: 'pending',
          from: input.from,
          to: input.to,
          amount: input.amount,
        },
      })

      return {
        txHash,
        status: 'pending',
      }
    }

    return http.post<SendTransactionResult>('/transaction/send', input)
  },

  async getStatus(txHash: string): Promise<TransactionDetails> {
    if (useMockTransactions) {
      const entry = mockTxState.get(txHash)
      if (!entry) {
        throw new Error('Transacao nao encontrada')
      }

      entry.checks += 1
      if (entry.checks >= 2) {
        entry.details.status = 'success'
        entry.details.timestamp = new Date().toISOString()
        entry.details.blockHeight = 123456
      }

      return entry.details
    }

    return http.get<TransactionDetails>(`/transaction/${encodeURIComponent(txHash)}`)
  },
}
