import { Globe, Linkedin, Instagram, Mail, Phone, Building2, MapPin, Tag, Euro, Check, Minus, Target } from 'lucide-react'
import StrategyBadges from '@/components/common/StrategyBadges'
import { formatMoney, currencyLabel } from '@/lib/money'
import { format, parseISO, isValid } from 'date-fns'
import { fr } from 'date-fns/locale'
import ChannelIcon from '@/components/common/ChannelIcon'
import { useTheme } from '@/context/ThemeContext'
import { isSectionVisible, isBuiltinFieldVisible } from '@/lib/visibility'
import { resolveProspectType } from '@/lib/prospectTypes'
import { BUILTIN_TAB_DEFAULT_LABELS } from '@/types'
import type { BuiltInTab, Prospect, SectionPrefs, CustomField, CustomSection } from '@/types'
import { DEFAULT_SECTION_PREFS } from '@/types'

interface Props {
  prospect: Prospect
  sectionPrefs?: SectionPrefs
}

function Row({ icon: Icon, label, value, href }: { icon: React.ElementType; label: string; value?: string | number | null; href?: string }) {
  if (!value) return null
  return (
    <div className="flex items-start gap-3">
      <Icon size={14} className="text-muted-foreground mt-0.5 flex-shrink-0" />
      <div>
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{label}</p>
        {href ? (
          <a href={href} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline" onClick={e => e.stopPropagation()}>
            {String(value)}
          </a>
        ) : (
          <p className="text-sm text-foreground">{String(value)}</p>
        )}
      </div>
    </div>
  )
}

function isEmpty(v: unknown): boolean {
  if (v === null || v === undefined || v === '') return true
  if (Array.isArray(v) && v.length === 0) return true
  return false
}

function CustomFieldRow({ field, value, currency }: { field: CustomField; value: unknown; currency: string }) {
  if (isEmpty(value) && field.type !== 'boolean') return null

  return (
    <div className="flex items-start gap-3">
      <Tag size={14} className="text-muted-foreground mt-0.5 flex-shrink-0" />
      <div className="min-w-0 flex-1">
        <p className="text-[10px] uppercase tracking-wide text-muted-foreground">{field.label}</p>
        <CustomFieldValueDisplay field={field} value={value} currency={currency} />
      </div>
    </div>
  )
}

function CustomFieldValueDisplay({ field, value, currency }: { field: CustomField; value: unknown; currency: string }) {
  switch (field.type) {
    case 'boolean': {
      const v = Boolean(value)
      return (
        <span className="inline-flex items-center gap-1 text-sm text-foreground">
          {v ? <Check size={14} className="text-crm-green" /> : <Minus size={14} className="text-muted-foreground" />}
          {v ? 'Oui' : 'Non'}
        </span>
      )
    }
    case 'date': {
      if (typeof value !== 'string') return <p className="text-sm text-foreground">—</p>
      const d = parseISO(value)
      return (
        <p className="text-sm text-foreground">
          {isValid(d) ? format(d, 'dd MMM yyyy', { locale: fr }) : value}
        </p>
      )
    }
    case 'number': {
      const n = Number(value)
      if (Number.isNaN(n)) return <p className="text-sm text-foreground">—</p>
      const formatted = n.toLocaleString('fr-FR')
      return <p className="text-sm text-foreground">{field.isCurrency ? `${formatted} ${currencyLabel(currency)}` : formatted}</p>
    }
    case 'multiselect': {
      const list = Array.isArray(value) ? (value as string[]) : []
      if (list.length === 0) return null
      return (
        <div className="flex flex-wrap gap-1 mt-1">
          {list.map(v => (
            <span key={v} className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">{v}</span>
          ))}
        </div>
      )
    }
    case 'url': {
      const s = String(value)
      return (
        <a href={s} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline break-all" onClick={e => e.stopPropagation()}>
          {s}
        </a>
      )
    }
    case 'textarea': {
      return <p className="text-sm text-foreground whitespace-pre-wrap">{String(value)}</p>
    }
    default: {
      return <p className="text-sm text-foreground">{String(value)}</p>
    }
  }
}

function renderCustomSections(sections: CustomSection[], customData: Record<string, unknown>, currency: string) {
  // Filter out sections with no displayable values (all empty + no boolean).
  const visible = sections.filter(section =>
    section.fields.some(f => f.type === 'boolean' || !isEmpty(customData[f.key]))
  )
  return visible.map(section => (
    <div key={section.id} className="space-y-3 pt-3 border-t border-border">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">{section.label}</p>
      {section.fields.map(field => (
        <CustomFieldRow
          key={field.id}
          field={field}
          value={customData[field.key]}
          currency={currency}
        />
      ))}
    </div>
  ))
}

export default function ProspectInfoCard({ prospect: p, sectionPrefs = DEFAULT_SECTION_PREFS }: Props) {
  const { customFieldsSchema } = useTheme()
  const customData = p.custom_data ?? {}
  const currency = p.currency ?? 'XAF'

  const prospectType = resolveProspectType(customData, customFieldsSchema)
  const hasTypes = customFieldsSchema.prospect_types.length > 0

  const tabLabel = (t: BuiltInTab): string =>
    customFieldsSchema.tabs[t].label?.trim() || BUILTIN_TAB_DEFAULT_LABELS[t]
  const isHidden = (t: BuiltInTab, key: string): boolean =>
    !isBuiltinFieldVisible(customFieldsSchema, t, key, customData)
  // Legacy custom sections only render when the tenant has no prospect
  // types (otherwise the type's fields take over).
  const sectionsFor = (t: BuiltInTab): CustomSection[] =>
    hasTypes
      ? []
      : customFieldsSchema.sections
          .filter(s => s.tab === t)
          .filter(s => isSectionVisible(s, customData))
          .sort((a, b) => a.position - b.position)

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {/* Company tab card */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tabLabel('company')}</p>
          {prospectType && (
            <span
              className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold"
              style={{
                color: prospectType.color || undefined,
                borderColor: `${prospectType.color || '#6366f1'}55`,
                background: `${prospectType.color || '#6366f1'}14`,
              }}
            >
              <span aria-hidden>{prospectType.emoji || '👤'}</span>
              {prospectType.label}
            </span>
          )}
        </div>
        <Row icon={Building2} label="Entreprise" value={p.company_name} />
        {!isHidden('company', 'sector') && <Row icon={Tag} label="Secteur" value={p.sector} />}
        {!isHidden('company', 'company_size') && <Row icon={Building2} label="Taille" value={p.company_size} />}
        {!isHidden('company', 'website') && <Row icon={Globe} label="Site web" value={p.website} href={p.website ?? undefined} />}
        {sectionPrefs.show_social && (
          <>
            {!isHidden('company', 'linkedin_url') && <Row icon={Linkedin} label="LinkedIn" value={p.linkedin_url ? 'Voir profil' : null} href={p.linkedin_url ?? undefined} />}
            {!isHidden('company', 'instagram_url') && <Row icon={Instagram} label="Instagram" value={p.instagram_url ? 'Voir profil' : null} href={p.instagram_url ?? undefined} />}
            {!isHidden('company', 'google_maps_url') && <Row icon={MapPin} label="Fiche Google Maps" value={p.google_maps_url ? 'Voir sur Google Maps' : null} href={p.google_maps_url ?? undefined} />}
          </>
        )}
        {(!isHidden('company', 'city') || !isHidden('company', 'country')) && (
          <Row
            icon={MapPin}
            label="Localisation"
            value={[isHidden('company', 'city') ? null : p.city, isHidden('company', 'country') ? null : p.country].filter(Boolean).join(', ')}
          />
        )}
        {prospectType && prospectType.fields.some(f => f.type === 'boolean' || !isEmpty(customData[f.key])) && (
          <div className="space-y-3 pt-3 border-t border-border">
            {prospectType.fields.map(field => (
              <CustomFieldRow key={field.id} field={field} value={customData[field.key]} currency={currency} />
            ))}
          </div>
        )}
        {renderCustomSections(sectionsFor('company'), customData, currency)}
      </div>

      {/* Contact tab card */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tabLabel('contact')}</p>
        <Row icon={Building2} label="Nom complet" value={`${p.first_name ?? ''} ${p.last_name ?? ''}`.trim() || null} />
        {!isHidden('contact', 'title') && <Row icon={Tag} label="Poste" value={p.title} />}
        {!isHidden('contact', 'email') && <Row icon={Mail} label="Email" value={p.email} href={p.email ? `mailto:${p.email}` : undefined} />}
        {!isHidden('contact', 'phone') && <Row icon={Phone} label="Téléphone" value={p.phone} href={p.phone ? `tel:${p.phone}` : undefined} />}
        {renderCustomSections(sectionsFor('contact'), customData, currency)}
      </div>

      {/* CRM tab card — spans both columns since it carries pipeline + custom sections */}
      <div className="rounded-xl border border-border bg-card p-4 space-y-3 md:col-span-2">
        <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">{tabLabel('crm')}</p>
        <StrategyBadges prospect={p} />
        {p.score != null && <Row icon={Target} label="Score de tri" value={`${p.score}/100`} />}
        <Row icon={Target} label="Offre à proposer" value={p.offer} />
        <Row icon={Globe} label="Maquette de site" value={p.mockup_url ? 'Ouvrir la maquette' : null} href={p.mockup_url ?? undefined} />
        <div className="flex items-start gap-3">
          <div className="mt-0.5 flex-shrink-0">
            <ChannelIcon channel={p.channel} />
          </div>
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Canal principal</p>
            <p className="text-sm text-foreground">{p.channel}</p>
          </div>
        </div>
        {sectionPrefs.show_services && !isHidden('crm', 'services_interested') && p.services_interested.length > 0 && (
          <div className="flex items-start gap-3">
            <Tag size={14} className="text-muted-foreground mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-[10px] uppercase tracking-wide text-muted-foreground">Services</p>
              <div className="flex flex-wrap gap-1 mt-1">
                {p.services_interested.map((s) => (
                  <span key={s} className="rounded-full border border-primary/30 bg-primary/10 px-2 py-0.5 text-xs text-primary">{s}</span>
                ))}
              </div>
            </div>
          </div>
        )}
        {sectionPrefs.show_deal && !isHidden('crm', 'deal_value') && p.deal_value != null && (
          <Row icon={Euro} label="Valeur estimée" value={formatMoney(p.deal_value, currency)} />
        )}
        {!isHidden('crm', 'notes') && p.notes && (
          <div>
            <p className="text-[10px] uppercase tracking-wide text-muted-foreground mb-1">Notes</p>
            <p className="text-sm text-foreground whitespace-pre-wrap">{p.notes}</p>
          </div>
        )}
        {renderCustomSections(sectionsFor('crm'), customData, currency)}
      </div>
    </div>
  )
}
