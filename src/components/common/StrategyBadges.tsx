import { cn } from '@/lib/cn'
import { tierInfo, mockupInfo, isTop } from '@/lib/strategy'
import type { Prospect } from '@/types'

interface Props {
  prospect: Pick<Prospect, 'tier' | 'focus_rank' | 'mockup_status'>
  className?: string
  /** Version courte pour les cartes du tableau. */
  compact?: boolean
}

const pill = 'inline-flex items-center gap-1 rounded-full border px-1.5 py-[1px] text-[10px] font-semibold leading-tight whitespace-nowrap'

/** Pastilles « ⭐ Top 20 #n », étage et maquette de site. Rien si aucune info. */
export default function StrategyBadges({ prospect: p, className, compact = false }: Props) {
  const tier = tierInfo(p.tier)
  const mockup = mockupInfo(p.mockup_status)
  if (!isTop(p) && !tier && !mockup) return null
  return (
    <span className={cn('inline-flex flex-wrap items-center gap-1', className)}>
      {isTop(p) && (
        <span className={cn(pill, 'border-yellow-300 bg-yellow-50 text-yellow-800')} title="Top 20 de la semaine">
          ⭐ Top #{p.focus_rank}
        </span>
      )}
      {tier && (
        <span className={cn(pill, tier.classes)} title={`${tier.label} · ${tier.hint}`}>
          {compact ? tier.short.replace('Étage ', 'É') : `${tier.short} · ${tier.label}`}
        </span>
      )}
      {mockup && (
        <span className={cn(pill, mockup.classes)} title="Maquette de site">
          {mockup.emoji} {compact ? 'Maquette' : `Maquette ${mockup.value.toLowerCase()}`}
        </span>
      )}
    </span>
  )
}
