import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import type { TransactionStatus } from '@/services/transaction'

const STORAGE_KEY = 'paystack.transactions'

export type TransactionRecord = {
  txHash: string
  from: string
  to: string
  amount: string
  status: TransactionStatus
  createdAt: string
  updatedAt: string
}

export const useTransactionStore = defineStore('transactions', () => {
  const records = ref<TransactionRecord[]>([])

  const recent = computed(() =>
    [...records.value]
      .sort((a, b) => (a.updatedAt < b.updatedAt ? 1 : -1))
      .slice(0, 10),
  )

  function bootstrapFromStorage() {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) {
      return
    }

    try {
      const parsed = JSON.parse(raw) as TransactionRecord[]
      records.value = parsed
    } catch {
      localStorage.removeItem(STORAGE_KEY)
    }
  }

  function persist() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records.value))
  }

  function upsertRecord(input: Omit<TransactionRecord, 'updatedAt'> & { updatedAt?: string }) {
    const existingIndex = records.value.findIndex((item) => item.txHash === input.txHash)

    const nextRecord: TransactionRecord = {
      ...input,
      updatedAt: input.updatedAt || new Date().toISOString(),
    }

    if (existingIndex >= 0) {
      records.value[existingIndex] = nextRecord
    } else {
      records.value.push(nextRecord)
    }

    persist()
  }

  function clearAll() {
    records.value = []
    localStorage.removeItem(STORAGE_KEY)
  }

  return {
    records,
    recent,
    bootstrapFromStorage,
    upsertRecord,
    clearAll,
  }
})
