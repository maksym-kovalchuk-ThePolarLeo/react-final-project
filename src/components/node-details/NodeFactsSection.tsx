import { useState } from 'react'
import { BadgeCheck, Pin, PinOff, Plus } from 'lucide-react'
import type * as DTO from '../../domain/dtos'
import type { EvidenceFact, GraphNode } from '../../domain/entities'
import { FactForm } from '../../forms/FactForm'
import { useToggle } from '../../hooks/useToggle'
import { cn } from '../../lib/cn'
import { useCreateFactMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'
import { EmptyState } from '../ui/StateViews'

export interface NodeFactsSectionProps {
  nodeId: string
  facts: EvidenceFact[]
  availableNodes: GraphNode[]
}

export function NodeFactsSection({ nodeId, facts, availableNodes }: NodeFactsSectionProps) {
  const createFactMutation = useCreateFactMutation()
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)
  const togglePinFact = useAppStore((state) => state.togglePinFact)
  const addToast = useAppStore((state) => state.addToast)

  const addFactToggle = useToggle(false)
  const [factServerError, setFactServerError] = useState<string | null>(null)

  const handleCreateFact = async (input: DTO.CreateFactInput) => {
    setFactServerError(null)
    try {
      await createFactMutation.mutateAsync(input)
      addFactToggle.setFalse()
      addToast({
        type: 'success',
        title: 'Fact added',
        message: 'Evidence fact linked to the knowledge graph.',
      })
    } catch (error) {
      setFactServerError(error instanceof Error ? error.message : 'Failed to create fact.')
    }
  }

  const handleTogglePinFact = (factId: string) => {
    const wasPinned = pinnedFactIds.includes(factId)
    togglePinFact(factId)
    addToast({
      type: 'info',
      title: wasPinned ? 'Fact unpinned' : 'Fact pinned',
      message: wasPinned ? 'Removed fact from pinned context.' : 'Added fact to pinned context.',
    })
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Attached Facts ({facts.length})
        </h2>

        <button
          type="button"
          aria-expanded={addFactToggle.value}
          onClick={() => {
            setFactServerError(null)
            addFactToggle.toggle()
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Fact</span>
        </button>
      </div>

      {addFactToggle.value && (
        <div className="mb-6 rounded-xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
          <h3 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
            New Evidence Fact
          </h3>
          <FactForm
            availableNodes={availableNodes}
            defaultNodeIds={[nodeId]}
            onSubmit={handleCreateFact}
            isSubmitting={createFactMutation.isPending}
            serverError={factServerError}
            submitLabel="Add Fact"
            onCancel={() => {
              setFactServerError(null)
              addFactToggle.setFalse()
            }}
          />
        </div>
      )}

      {facts.length === 0 ? (
        <EmptyState
          title="No attached facts"
          description="Add an evidence fact to ground this entity with verified source excerpts."
        />
      ) : (
        <ul className="space-y-3">
          {facts.map((fact) => {
            const isFactPinned = pinnedFactIds.includes(fact.id)

            return (
              <li
                key={fact.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0 space-y-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {fact.statement}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        Source: {fact.sourceTitle}
                      </span>
                      <span>·</span>
                      <span>Confidence: {(fact.confidence * 100).toFixed(0)}%</span>
                      {fact.verified ? (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                          Verified
                        </span>
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-slate-200 bg-white px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400">
                          Unverified
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePinFact(fact.id)}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
                      isFactPinned
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800',
                    )}
                  >
                    {isFactPinned ? (
                      <>
                        <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Unpin Fact</span>
                      </>
                    ) : (
                      <>
                        <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Pin Fact</span>
                      </>
                    )}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
