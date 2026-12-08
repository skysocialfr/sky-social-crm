import { useNavigate } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import StageBadge from '@/components/common/StageBadge'
import StrategyBadges from '@/components/common/StrategyBadges'
import { isTop, compareByFocus, TOP_SIZE } from '@/lib/strategy'
import type { Prospect } from '@/types'

// Le Top 20 de la semaine, dans l'ordre d'attaque, avec l'avancement.
export default function TopFocusCard({ prospects }: { prospects: Prospect[] }) {
  const navigate = useNavigate()
  const top = prospects.filter(isTop).sort(compareByFocus)
  const contacted = top.filter((p) => p.stage !== 'À contacter').length

  return (
    <div className="rounded-card shadow-card border border-border bg-card p-5">
      <div className="flex items-center justify-between mb-3 gap-3">
        <div>
          <p className="text-sm font-bold text-text">⭐ Top {TOP_SIZE} de la semaine</p>
          <p className="text-[11px] text-muted mt-0.5">
            {top.length === 0
              ? "Aucun prospect marqué. Indique un rang dans « Stratégie » sur la fiche."
              : `${contacted} sur ${top.length} déjà contactés`}
          </p>
        </div>
        <button
          onClick={() => navigate('/app/prospects?focus=top')}
          className="flex items-center gap-1 rounded-btn bg-primary-light border border-primary-border px-2.5 py-1 text-[11px] font-bold text-primary hover:opacity-80 transition-opacity flex-shrink-0"
        >
          Voir <ArrowRight size={11} />
        </button>
      </div>
      {top.length > 0 && (
        <>
          <div className="h-1.5 rounded-full bg-border mb-3">
            <div className="h-1.5 rounded-full bg-crm-green transition-all" style={{ width: `${Math.round((contacted / top.length) * 100)}%` }} />
          </div>
          <ol className="divide-y divide-border">
            {top.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => navigate(`/app/prospects/${p.id}`)}
                  className="w-full flex items-center gap-3 py-2 text-left hover:bg-bg rounded-md px-1 transition-colors"
                >
                  <span className="w-6 text-xs font-black text-muted text-right flex-shrink-0">{p.focus_rank}</span>
                  <div className="min-w-0 flex-1">
                    <p className="text-[13px] font-semibold text-text truncate">{p.company_name}</p>
                    {p.offer && <p className="text-[11px] text-muted truncate">{p.offer}</p>}
                  </div>
                  <StrategyBadges prospect={{ ...p, focus_rank: null }} compact className="hidden sm:inline-flex" />
                  <StageBadge stage={p.stage} />
                </button>
              </li>
            ))}
          </ol>
        </>
      )}
    </div>
  )
}
