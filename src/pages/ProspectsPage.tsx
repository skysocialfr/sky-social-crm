import { useState, useMemo, useEffect } from 'react'
import { TIERS, TOP_SIZE, isTop, compareByFocus } from '@/lib/strategy'
import { Plus, Upload } from 'lucide-react'
import {
  useProspects,
  useCreateProspect,
  useUpdateProspect,
  useDeleteProspect,
  useBulkCreateProspects,
} from '@/hooks/useProspects'
import { useActivePipeline, useDefaultPipeline, usePipelines } from '@/hooks/usePipelines'
import ProspectForm from '@/components/forms/ProspectForm'
import ProspectsTable from '@/components/prospects/ProspectsTable'
import KanbanBoard from '@/components/prospects/KanbanBoard'
import PipelineSwitcher from '@/components/prospects/PipelineSwitcher'
import ViewToggle from '@/components/prospects/ViewToggle'
import ProspectFilters, { type Filters } from '@/components/prospects/ProspectFilters'
import AdvancedFilterPanel from '@/components/prospects/AdvancedFilterPanel'
import ExportButton from '@/components/prospects/ExportButton'
import ImportCSVModal from '@/components/prospects/ImportCSVModal'
import ConfirmDialog from '@/components/common/ConfirmDialog'
import { useToast } from '@/components/common/Toast'
import { useTheme } from '@/context/ThemeContext'
import { evaluateConditions, type FilterCondition } from '@/lib/filterUtils'
import { getProspectTypeId } from '@/lib/prospectTypes'
import { cn } from '@/lib/cn'
import type { Prospect, ProspectFormData } from '@/types'

function useViewMode(): ['kanban' | 'table', (v: 'kanban' | 'table') => void] {
  const saved = (localStorage.getItem('crm-view') as 'kanban' | 'table') ?? 'table'
  const [view, setView] = useState<'kanban' | 'table'>(saved)
  const set = (v: 'kanban' | 'table') => {
    setView(v)
    localStorage.setItem('crm-view', v)
  }
  return [view, set]
}

export default function ProspectsPage() {
  const { data: prospects = [], isLoading } = useProspects()
  const createProspect = useCreateProspect()
  const updateProspect = useUpdateProspect()
  const deleteProspect = useDeleteProspect()
  const bulkCreate = useBulkCreateProspects()
  const { toast } = useToast()
  const { customFieldsSchema } = useTheme()
  const prospectTypes = customFieldsSchema.prospect_types

  const defaultPipeline = useDefaultPipeline()
  // Active pipeline: explicit selection first, then default. Stored
  // in URL so it survives reload + share.
  const initialPipelineId =
    new URLSearchParams(window.location.search).get('pipeline') ?? null
  const [activePipelineId, setActivePipelineId] = useState<string | null>(initialPipelineId)
  const { pipeline: activePipeline, stages } = useActivePipeline(activePipelineId)

  // Once pipelines load, lock the URL to the resolved active pipeline
  // so refreshing keeps the same view.
  useEffect(() => {
    if (!activePipeline) return
    const url = new URL(window.location.href)
    if (url.searchParams.get('pipeline') !== activePipeline.id) {
      url.searchParams.set('pipeline', activePipeline.id)
      window.history.replaceState({}, '', url.toString())
    }
    if (activePipelineId !== activePipeline.id) {
      setActivePipelineId(activePipeline.id)
    }
  }, [activePipeline, activePipelineId])

  const [view, setView] = useViewMode()
  const [filters, setFilters] = useState<Filters>({
    search: '',
    stage: '',
    priority: '',
    channel: '',
    service: '',
  })
  const [typeFilter, setTypeFilter] = useState<string>('')
  // Tri Studio 241 : '' | 'top' | 'tier:1' | 'tier:2' | 'tier:3' | 'tier:P' | 'mockup'
  const [focusFilter, setFocusFilter] = useState<string>(
    () => new URLSearchParams(window.location.search).get('focus') ?? '',
  )
  const [advConditions, setAdvConditions] = useState<FilterCondition[]>([])
  const [advOpen, setAdvOpen] = useState(false)
  const [formOpen, setFormOpen] = useState(false)
  const [editProspect, setEditProspect] = useState<Prospect | null>(null)
  const [defaultStage, setDefaultStage] = useState<string>('À contacter')
  const [deleteTarget, setDeleteTarget] = useState<Prospect | null>(null)
  const [importOpen, setImportOpen] = useState(false)


  // Pipeline scoping. A prospect is hidden only when it belongs to ANOTHER
  // pipeline the switcher can take the user to. One whose pipeline isn't
  // in the team's list at all stays in the current view: hiding it would
  // make it unreachable from this page while the dashboard still counts it.
  const { data: pipelines = [] } = usePipelines()
  const inActivePipeline = useMemo(() => {
    const reachable = new Set(pipelines.map((pl) => pl.id))
    return (p: Prospect) =>
      !activePipeline || p.pipeline_id === activePipeline.id || !reachable.has(p.pipeline_id)
  }, [pipelines, activePipeline])

  const inOtherLeads = useMemo(
    () => prospects.filter((p) => !inActivePipeline(p)).length,
    [prospects, inActivePipeline],
  )

  const filtered = useMemo(() => {
    return prospects.filter((p) => {
      if (!inActivePipeline(p)) return false
      if (filters.search) {
        const q = filters.search.toLowerCase()
        if (
          !p.company_name.toLowerCase().includes(q) &&
          !p.first_name.toLowerCase().includes(q) &&
          !p.last_name.toLowerCase().includes(q) &&
          !(p.email ?? '').toLowerCase().includes(q) &&
          !(p.offer ?? '').toLowerCase().includes(q) &&
          !(p.sector ?? '').toLowerCase().includes(q)
        )
          return false
      }
      if (filters.stage && p.stage !== filters.stage) return false
      if (filters.priority && p.priority !== filters.priority) return false
      if (filters.channel && p.channel !== filters.channel) return false
      if (filters.service && !p.services_interested.includes(filters.service)) return false
      if (typeFilter) {
        const tid = getProspectTypeId(p.custom_data)
        if (typeFilter === '__none' ? !!tid : tid !== typeFilter) return false
      }
      if (advConditions.length > 0 && !evaluateConditions(p, advConditions)) return false
      if (focusFilter === 'top' && !isTop(p)) return false
      if (focusFilter === 'mockup' && !p.mockup_status) return false
      if (focusFilter.startsWith('tier:') && p.tier !== focusFilter.slice(5)) return false
      return true
    }).sort(compareByFocus)
  }, [prospects, filters, advConditions, inActivePipeline, typeFilter, focusFilter])

  // Compteurs des filtres rapides (dans le lead affiché).
  const focusCounts = useMemo(() => {
    const c: Record<string, number> = { top: 0, mockup: 0 }
    for (const p of prospects) {
      if (!inActivePipeline(p)) continue
      if (isTop(p)) c.top += 1
      if (p.mockup_status) c.mockup += 1
      if (p.tier) c[`tier:${p.tier}`] = (c[`tier:${p.tier}`] ?? 0) + 1
    }
    return c
  }, [prospects, inActivePipeline])

  // Counts per type, scoped to the active pipeline, for the filter bar.
  const typeCounts = useMemo(() => {
    const counts: Record<string, number> = {}
    let untyped = 0
    for (const p of prospects) {
      if (!inActivePipeline(p)) continue
      const tid = getProspectTypeId(p.custom_data)
      if (tid) counts[tid] = (counts[tid] ?? 0) + 1
      else untyped += 1
    }
    return { counts, untyped }
  }, [prospects, inActivePipeline])

  const handleOpenCreate = (stage?: string) => {
    setEditProspect(null)
    setDefaultStage(stage ?? stages[0]?.label ?? 'À contacter')
    setFormOpen(true)
  }

  const handleSubmit = async (data: ProspectFormData) => {
    if (editProspect) {
      await updateProspect.mutateAsync({ id: editProspect.id, data })
      toast('Prospect mis à jour !')
    } else {
      await createProspect.mutateAsync(data)
      toast('Prospect créé !')
    }
  }

  const handleDelete = async () => {
    if (!deleteTarget) return
    await deleteProspect.mutateAsync(deleteTarget.id)
    toast('Prospect supprimé.')
    setDeleteTarget(null)
  }

  if (isLoading) {
    return (
      <div className="flex flex-col gap-4 animate-pulse">
        <div className="h-16 rounded-card bg-border" />
        <div className="h-10 rounded-btn bg-border w-2/3" />
        <div className="h-64 rounded-card bg-border" />
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-black text-text">Prospects</h1>
          <p className="text-[13px] text-muted mt-0.5">
            {filtered.length !== prospects.length
              ? `${filtered.length} sur ${prospects.length} prospects`
              : `${prospects.length} prospect${prospects.length !== 1 ? 's' : ''} au total`}
            {inOtherLeads > 0 && (
              <span className="text-subtle"> · {inOtherLeads} dans {inOtherLeads > 1 ? "d'autres leads" : 'un autre lead'} (onglets ci-dessous)</span>
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <ExportButton prospects={filtered} />
          <button
            onClick={() => setImportOpen(true)}
            className="flex items-center gap-2 rounded-btn border border-border px-3 py-2 text-xs font-semibold text-muted hover:text-text hover:bg-bg transition-colors"
          >
            <Upload size={13} />
            Importer
          </button>
          <ViewToggle view={view} onChange={setView} />
          <button
            onClick={() => handleOpenCreate()}
            className="flex items-center gap-1.5 rounded-btn px-4 py-2 text-xs font-bold text-white hover:shadow-primary transition-shadow"
            style={{ background: 'linear-gradient(135deg, #6366f1, #4f52d4)' }}
          >
            <Plus size={14} />
            Nouveau prospect
          </button>
        </div>
      </div>

      {/* Pipeline tabs (hidden if team has only one) */}
      <PipelineSwitcher activeId={activePipelineId} onChange={setActivePipelineId} />

      {/* Type filter bar (only when types are configured) */}
      {prospectTypes.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setTypeFilter('')}
            className={cn(
              'rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors',
              typeFilter === ''
                ? 'border-primary bg-primary-light text-primary'
                : 'border-border bg-card text-muted hover:text-text',
            )}
          >
            Tous
          </button>
          {prospectTypes.map((t) => {
            const active = typeFilter === t.id
            const count = typeCounts.counts[t.id] ?? 0
            return (
              <button
                key={t.id}
                onClick={() => setTypeFilter(active ? '' : t.id)}
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors',
                  active ? '' : 'border-border bg-card text-muted hover:text-text',
                )}
                style={
                  active
                    ? { borderColor: t.color || '#6366f1', background: `${t.color || '#6366f1'}14`, color: t.color || undefined }
                    : undefined
                }
              >
                <span aria-hidden>{t.emoji || '👤'}</span>
                {t.label}
                <span className="text-[10px] opacity-70">{count}</span>
              </button>
            )
          })}
          {typeCounts.untyped > 0 && (
            <button
              onClick={() => setTypeFilter(typeFilter === '__none' ? '' : '__none')}
              className={cn(
                'rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors',
                typeFilter === '__none'
                  ? 'border-primary bg-primary-light text-primary'
                  : 'border-border bg-card text-muted hover:text-text',
              )}
            >
              Sans type <span className="text-[10px] opacity-70">{typeCounts.untyped}</span>
            </button>
          )}
        </div>
      )}

      {/* Filtres rapides Studio 241 */}
      <div className="flex flex-wrap items-center gap-1.5">
        {[
          { key: '', label: 'Tous', count: null as number | null },
          { key: 'top', label: `⭐ Top ${TOP_SIZE} de la semaine`, count: focusCounts.top },
          ...TIERS.map((t) => ({ key: `tier:${t.value}`, label: `${t.short} · ${t.label}`, count: focusCounts[`tier:${t.value}`] ?? 0 })),
          { key: 'mockup', label: '🖥️ Maquettes de site', count: focusCounts.mockup },
        ].map(({ key, label, count }) => (
          <button
            key={key || 'all'}
            onClick={() => setFocusFilter(focusFilter === key ? '' : key)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-pill border px-3 py-1.5 text-xs font-semibold transition-colors',
              focusFilter === key
                ? 'border-primary bg-primary-light text-primary'
                : 'border-border bg-card text-muted hover:text-text',
            )}
          >
            {label}
            {count != null && <span className="text-[10px] opacity-70">{count}</span>}
          </button>
        ))}
      </div>

      {/* Filters */}
      <ProspectFilters
        filters={filters}
        onChange={setFilters}
        stages={stages}
        advancedCount={advConditions.length}
        onAdvancedToggle={() => setAdvOpen(true)}
      />

      {/* Content */}
      {view === 'table' ? (
        <ProspectsTable
          prospects={filtered}
          stages={stages}
          onEdit={(p) => { setEditProspect(p); setFormOpen(true) }}
          onDelete={(p) => setDeleteTarget(p)}
        />
      ) : (
        <KanbanBoard prospects={filtered} stages={stages} onAdd={handleOpenCreate} />
      )}

      {/* Advanced Filter Panel */}
      <AdvancedFilterPanel
        open={advOpen}
        onClose={() => setAdvOpen(false)}
        conditions={advConditions}
        onChange={setAdvConditions}
      />

      {/* Modals */}
      <ProspectForm
        open={formOpen}
        onOpenChange={setFormOpen}
        prospect={editProspect}
        defaultStage={defaultStage}
        defaultPipelineId={activePipeline?.id ?? defaultPipeline?.id ?? null}
        onSubmit={handleSubmit}
      />
      <ImportCSVModal
        open={importOpen}
        onOpenChange={setImportOpen}
        onImport={async (rows) => {
          await bulkCreate.mutateAsync(rows)
          toast(
            `${rows.length} prospect${rows.length > 1 ? 's' : ''} importé${rows.length > 1 ? 's' : ''} !`
          )
        }}
      />
      <ConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(o) => !o && setDeleteTarget(null)}
        title="Supprimer le prospect"
        description={`Supprimer "${deleteTarget?.company_name}" ? Cette action est irréversible.`}
        onConfirm={handleDelete}
        loading={deleteProspect.isPending}
      />
    </div>
  )
}
