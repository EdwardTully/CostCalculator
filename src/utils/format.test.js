import { describe, expect, it } from 'vitest'
import { formatMoneyInput, sanitizeMoney } from './format.js'

describe('sanitizeMoney', () => {
  it('strips currency symbols, commas and letters', () => {
    expect(sanitizeMoney('$1,234.50')).toBe('1234.50')
    expect(sanitizeMoney('ab12')).toBe('12')
  })

  it('keeps a single decimal point and at most 4 decimals', () => {
    expect(sanitizeMoney('1.2.3')).toBe('1.23')
    expect(sanitizeMoney('0.123456')).toBe('0.1234')
  })
})

describe('formatMoneyInput', () => {
  it('pads to cents but preserves sub-cent precision', () => {
    expect(formatMoneyInput('4')).toBe('4.00')
    expect(formatMoneyInput('4.5')).toBe('4.50')
    expect(formatMoneyInput('0.0375')).toBe('0.0375')
    expect(formatMoneyInput('0.035')).toBe('0.035')
  })

  it('returns empty for empty or invalid input', () => {
    expect(formatMoneyInput('')).toBe('')
    expect(formatMoneyInput('.')).toBe('')
  })
})
