import { http } from '@/services/http'

export type WalletBalance = {
  usdcx: string
  usdcxRaw: number
  stx: string
}

const useMockBalance = import.meta.env.VITE_USE_MOCK_BALANCE === 'true'

function createMockBalance(): WalletBalance {
  return {
    usdcx: '10.50',
    usdcxRaw: 10500000,
    stx: '0.00',
  }
}

export const walletService = {
  async getBalance(address: string): Promise<WalletBalance> {
    if (useMockBalance) {
      return createMockBalance()
    }

    return http.get<WalletBalance>(`/wallet/balance?address=${encodeURIComponent(address)}`)
  },
}
