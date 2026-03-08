export type PaymentToken = 'usdcx'

export type PaymentQuery = {
  to: string
  token: PaymentToken
  amount?: string
}

import { isLikelyStacksAddress, isValidUsdcxAmount } from '@/utils/validation'

export function buildPaymentUrl(baseOrigin: string, input: PaymentQuery): string {
  const url = new URL('/pay', baseOrigin)
  url.searchParams.set('to', input.to)
  url.searchParams.set('token', input.token)

  if (input.amount) {
    url.searchParams.set('amount', input.amount)
  }

  return url.toString()
}

export function parsePaymentQuery(input: Record<string, unknown>): PaymentQuery | null {
  const to = typeof input.to === 'string' ? input.to.trim() : ''
  const token = typeof input.token === 'string' ? input.token.toLowerCase() : ''
  const amount = typeof input.amount === 'string' ? input.amount.trim() : undefined

  if (!to || token !== 'usdcx' || !isLikelyStacksAddress(to)) {
    return null
  }

  if (amount && !isValidUsdcxAmount(amount)) {
    return null
  }

  return {
    to,
    token: 'usdcx',
    amount: amount || undefined,
  }
}
