// Studio 241 travaille en francs CFA (code ISO XAF, affiché « FCFA »).
// Toutes les sommes affichées passent par ici pour rester cohérentes.

export const DEFAULT_CURRENCY = 'XAF'

/** Objectifs de revenus récurrents mensuels de Studio 241 (FCFA). */
export const MONTHLY_GOAL = 650_000
export const MONTHLY_GOAL_STRETCH = 1_300_000

/** Libellé lisible d'une devise : XAF s'affiche « FCFA ». */
export function currencyLabel(currency: string | null | undefined): string {
  const c = (currency || DEFAULT_CURRENCY).toUpperCase()
  return c === 'XAF' || c === 'FCFA' ? 'FCFA' : c === 'EUR' ? '€' : c
}

/** 350000 → « 350 000 FCFA ». */
export function formatMoney(amount: number, currency: string | null | undefined = DEFAULT_CURRENCY): string {
  return `${Math.round(amount).toLocaleString('fr-FR')} ${currencyLabel(currency)}`
}

/** Version courte pour les petites cartes : 1 300 000 → « 1,3 M FCFA », 650 000 → « 650k FCFA ». */
export function formatMoneyShort(amount: number, currency: string | null | undefined = DEFAULT_CURRENCY): string {
  const label = currencyLabel(currency)
  if (Math.abs(amount) >= 1_000_000) {
    return `${(amount / 1_000_000).toLocaleString('fr-FR', { maximumFractionDigits: 1 })} M ${label}`
  }
  if (Math.abs(amount) >= 1_000) return `${Math.round(amount / 1_000)}k ${label}`
  return `${Math.round(amount)} ${label}`
}
