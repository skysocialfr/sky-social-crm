// Tri de prospection Studio 241 : étages, Top 20 de la semaine et suivi
// des maquettes de site envoyées aux prospects « site web ».

export type Tier = '1' | '2' | '3' | 'P'
export type MockupStatus = 'À préparer' | 'Envoyée' | 'Vue' | 'Validée'

export const TIERS: { value: Tier; short: string; label: string; hint: string; classes: string }[] = [
  { value: '1', short: 'Étage 1', label: 'PME haut de gamme', hint: 'Signature rapide', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
  { value: '2', short: 'Étage 2', label: 'Grand compte', hint: 'Cycle long, en parallèle', classes: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: '3', short: 'Étage 3', label: "Institution / appel d'offres", hint: 'Inscription fournisseur', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
  { value: 'P', short: 'Partenaire', label: 'Partenaire / apporteur', hint: 'Apporte des missions', classes: 'bg-amber-50 text-amber-700 border-amber-200' },
]

export const MOCKUP_STATUSES: { value: MockupStatus; emoji: string; classes: string }[] = [
  { value: 'À préparer', emoji: '✏️', classes: 'bg-slate-100 text-slate-600 border-slate-200' },
  { value: 'Envoyée', emoji: '📤', classes: 'bg-blue-50 text-blue-700 border-blue-200' },
  { value: 'Vue', emoji: '👀', classes: 'bg-violet-50 text-violet-700 border-violet-200' },
  { value: 'Validée', emoji: '✅', classes: 'bg-emerald-50 text-emerald-700 border-emerald-200' },
]

export const TOP_SIZE = 20

export function tierInfo(tier: string | null | undefined) {
  return TIERS.find((t) => t.value === tier) ?? null
}

export function mockupInfo(status: string | null | undefined) {
  return MOCKUP_STATUSES.find((m) => m.value === status) ?? null
}

export function isTop(p: { focus_rank?: number | null }): boolean {
  return p.focus_rank != null && p.focus_rank > 0
}

/** Ordre de travail : Top 20 d'abord (par rang), puis par score décroissant. */
export function compareByFocus(
  a: { focus_rank?: number | null; score?: number | null },
  b: { focus_rank?: number | null; score?: number | null },
): number {
  const ra = isTop(a) ? a.focus_rank! : Infinity
  const rb = isTop(b) ? b.focus_rank! : Infinity
  if (ra !== rb) return ra - rb
  return (b.score ?? -1) - (a.score ?? -1)
}

/** Lit un étage écrit librement (« 1 », « Étage 2 · Grand compte », « P », « Partenaire »…). */
export function parseTier(raw: string): Tier | null {
  const s = raw.trim().toLowerCase()
  if (!s) return null
  if (/^p\b|partenaire|apporteur/.test(s)) return 'P'
  const m = s.match(/[123]/)
  return m ? (m[0] as Tier) : null
}

/** « Oui », « x », « 3 », « n°3 » → rang (Oui/x sans numéro = 1). */
export function parseFocusRank(raw: string): number | null {
  const s = raw.trim().toLowerCase()
  if (!s || /^(non|no|0|-|—)$/.test(s)) return null
  const n = s.match(/\d+/)
  if (n) return parseInt(n[0], 10) || null
  return /^(oui|yes|x|top)/.test(s) ? 1 : null
}

export function parseMockupStatus(raw: string): MockupStatus | null {
  const s = raw.trim().toLowerCase()
  return MOCKUP_STATUSES.find((m) => m.value.toLowerCase() === s)?.value ?? null
}
