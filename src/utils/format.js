const moneyFormatter = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  minimumFractionDigits: 2,
  maximumFractionDigits: 4,
})

// Shows cents normally, but extra precision for tiny per-unit costs (e.g. $0.0375).
export const formatMoney = (value) => {
  if (!Number.isFinite(value)) return '—'
  return moneyFormatter.format(value)
}

export const formatNumber = (value) => {
  if (!Number.isFinite(value)) return '—'
  return Number(value.toFixed(3)).toString()
}

// Keeps only digits and one decimal point, with at most 4 decimals (e.g. "$1,234.5678" -> "1234.5678")
export const sanitizeMoney = (raw) => {
  const cleaned = String(raw).replace(/[^0-9.]/g, '')
  const [whole, ...rest] = cleaned.split('.')
  if (rest.length === 0) return whole
  return `${whole}.${rest.join('').slice(0, 4)}`
}

// Shows at least cents, but keeps real sub-cent precision: "4" -> "4.00", "0.0375" -> "0.0375"
export const formatMoneyInput = (value) => {
  const n = Number(value)
  if (value === '' || !Number.isFinite(n)) return ''
  return n.toFixed(4).replace(/(\.\d\d\d*?)0+$/, '$1')
}
