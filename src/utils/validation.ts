export function isLikelyStacksAddress(value: string): boolean {
  const normalized = value.trim().toUpperCase()
  return /^S[PTMN][A-Z0-9]{20,60}$/.test(normalized)
}

export function isValidUsdcxAmount(value: string): boolean {
  return /^\d+(\.\d{1,6})?$/.test(value.trim())
}
