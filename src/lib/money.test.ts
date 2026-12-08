import { describe, it, expect } from 'vitest'
import { currencyLabel, formatMoney, formatMoneyShort } from './money'

const nb = (s: string) => s.replace(/\s/g, ' ')

describe('money', () => {
  it('affiche XAF en FCFA par défaut', () => {
    expect(currencyLabel(undefined)).toBe('FCFA')
    expect(currencyLabel('XAF')).toBe('FCFA')
    expect(currencyLabel('EUR')).toBe('€')
  })
  it('formate les montants', () => {
    expect(nb(formatMoney(350000))).toBe('350 000 FCFA')
    expect(nb(formatMoneyShort(650000))).toBe('650k FCFA')
    expect(nb(formatMoneyShort(1300000))).toBe('1,3 M FCFA')
    expect(nb(formatMoneyShort(500))).toBe('500 FCFA')
  })
})
