// Liens WhatsApp (wa.me) et téléphone à partir des numéros tels qu'on
// les trouve dans les annuaires gabonais, par ex.
// « +241 11 76 26 13 / 11 77 77 74 · court 8383 ».

const GABON_CODE = '241'

/** Premier numéro d'un champ téléphone qui peut en contenir plusieurs. */
export function firstPhone(raw: string | null | undefined): string | null {
  if (!raw) return null
  const first = raw.split(/[/·,;|]| ou /i)[0]?.trim()
  return first && /\d/.test(first) ? first : null
}

/** Numéro au format international sans « + » (ce qu'attend wa.me).
 *  Un numéro sans indicatif est considéré comme gabonais (+241). */
export function toInternational(raw: string | null | undefined): string | null {
  const first = firstPhone(raw)
  if (!first) return null
  let digits = first.replace(/\D/g, '')
  if (first.trim().startsWith('+')) return digits.length >= 8 ? digits : null
  if (digits.startsWith('00')) digits = digits.slice(2)
  else if (!digits.startsWith(GABON_CODE) || digits.length <= 9) digits = GABON_CODE + digits
  return digits.length >= 10 ? digits : null
}

/** Lien qui ouvre la conversation WhatsApp avec un message déjà rédigé. */
export function whatsappLink(phone: string | null | undefined, message?: string): string | null {
  const intl = toInternational(phone)
  if (!intl) return null
  return `https://wa.me/${intl}${message ? `?text=${encodeURIComponent(message)}` : ''}`
}

/** Lien « tel: » vers le premier numéro du champ. */
export function telLink(phone: string | null | undefined): string | null {
  const first = firstPhone(phone)
  return first ? `tel:${first.replace(/[^\d+]/g, '')}` : null
}

/** Premier message proposé : court, personnalisé, à adapter dans WhatsApp. */
export function defaultWhatsappMessage(p: { first_name?: string | null; company_name?: string | null }): string {
  const hello = p.first_name?.trim() ? `Bonjour ${p.first_name.trim()},` : 'Bonjour,'
  const org = p.company_name?.trim() ? ` pour ${p.company_name.trim()}` : ''
  return `${hello} je suis Meryne de Studio 241, agence de communication à Libreville. J'ai quelques idées${org} et j'aimerais vous les présenter. Seriez-vous disponible pour un court échange cette semaine ?`
}
