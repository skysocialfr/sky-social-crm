import { describe, it, expect } from 'vitest'
import { parseTier, parseFocusRank, parseMockupStatus, compareByFocus } from './strategy'

describe('strategy', () => {
  it('lit les étages', () => {
    expect(parseTier('1')).toBe('1')
    expect(parseTier('Étage 2 · Grand compte (cycle long)')).toBe('2')
    expect(parseTier("P · Partenaire / apporteur d'affaires")).toBe('P')
    expect(parseTier('')).toBeNull()
  })
  it('lit le rang Top 20', () => {
    expect(parseFocusRank('3')).toBe(3)
    expect(parseFocusRank('Oui')).toBe(1)
    expect(parseFocusRank('non')).toBeNull()
    expect(parseFocusRank('')).toBeNull()
  })
  it('lit le statut de maquette', () => {
    expect(parseMockupStatus('envoyée')).toBe('Envoyée')
    expect(parseMockupStatus('bof')).toBeNull()
  })
  it('trie Top 20 puis score', () => {
    const list = [{ focus_rank: null, score: 90 }, { focus_rank: 2, score: 50 }, { focus_rank: 1, score: 40 }, { focus_rank: null, score: 95 }]
    expect(list.sort(compareByFocus).map((p) => p.score)).toEqual([40, 50, 95, 90])
  })
})
