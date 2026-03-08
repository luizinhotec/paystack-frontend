export type LoginProvider = 'google' | 'apple' | 'email'

type LoginInput = {
  provider: LoginProvider
  email?: string
}

type LoginResult = {
  token: string
  user: {
    email: string
    name: string
    provider: LoginProvider
    address: string
    walletId: string
  }
}

function wait(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

export const authService = {
  async login(input: LoginInput): Promise<LoginResult> {
    await wait(350)

    const email = input.email?.trim() || `${input.provider}@paystack.local`

    return {
      token: `mock-token-${input.provider}-${Date.now()}`,
      user: {
        email,
        name: 'PayStack User',
        provider: input.provider,
        address: 'SP2C2QW68R6Z5FM2W6A1TMM7N9VE5A1N3C2XN5Y9A',
        walletId: 'wallet_mock_001',
      },
    }
  },
}
