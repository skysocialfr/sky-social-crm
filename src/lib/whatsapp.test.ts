import { describe, it, expect } from 'vitest'
import { firstPhone, toInternational, whatsappLink, telLink } from './whatsapp'

describe('whatsapp', () => {
  it('garde le premier numéro', () => {
    expect(firstPhone('+241 11 76 26 13 / 11 77 77 74 · court 8383')).toBe('+241 11 76 26 13')
    expect(firstPhone('—')).toBeNull()
  })
  it('met au format international', () => {
    expect(toInternational('+241 11 76 26 13')).toBe('24111762613')
    expect(toInternational('077 12 34 56')).toBe('241077123456')
    expect(toInternational('00241 77 12 34 56')).toBe('24177123456')
    expect(toInternational('+33 6 12 34 56 78')).toBe('33612345678')
    expect(toInternational('241077123456')).toBe('241077123456')
    expect(toInternational('')).toBeNull()
  })
  it('construit les liens', () => {
    expect(whatsappLink('077 12 34 56', 'Bonjour !')).toBe('https://wa.me/241077123456?text=Bonjour%20!')
    expect(telLink('+241 11 76 26 13 / 11 77 77 74')).toBe('tel:+24111762613')
  })
})
