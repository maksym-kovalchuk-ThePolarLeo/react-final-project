import { memo, useCallback, useMemo } from 'react'
import { BadgeCheck, Pin, PinOff } from 'lucide-react'
import { Link } from 'react-router'
import type { EvidenceFact, GraphNode } from '../../domain/entities'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'

interface FactListItemProps {
  fact: EvidenceFact
  nodesById: Map<string, GraphNode>
  isSelected: boolean
  isPinned: boolean
  onSelect: (factId: string) => void
  onTogglePin: (factId: string) => void
}

const FactListItem = memo(function FactListItem({
  fact,
  nodesById,
  isSelected,
  isPinned,
  onSelect,
  onTogglePin,
}: FactListItemProps) {
  return (
    <li
      className={cn(
        'rounded-xl border p-4 transition-colors',
        isSelected
          ? 'border-indigo-500 bg-indigo-50/40 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/30 dark:ring-indigo-400'
          : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:hover:border-slate-700',
      )}
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0 flex-1 space-y-2.5">
          <button
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(fact.id)}
            className="block w-full text-left text-sm font-medium leading-snug text-slate-900 transition-colors hover:text-indigo-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-500 dark:text-slate-100 dark:hover:text-indigo-400"
          >
            {fact.statement}
          </button>

          <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
            <span className="font-medium text-slate-700 dark:text-slate-300">
              {fact.sourceTitle}
            </span>
            <span aria-hidden="true">·</span>
            <span>Confidence: {Math.round(fact.confidence * 100)}%</span>
            {fact.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                Unverified
              </span>
            )}
          </div>

          {fact.nodeIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {fact.nodeIds.map((nodeId) => {
                const linkedNode = nodesById.get(nodeId)
                const meta = linkedNode ? CATEGORY_META[linkedNode.category] : null

                return (
                  <Link
                    key={nodeId}
                    to={`/nodes/${nodeId}`}
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85',
                      meta
                        ? meta.badgeClass
                        : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
                    )}
                  >
                    {meta && (
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: meta.hex }}
                        aria-hidden="true"
                      />
                    )}
                    <span>{linkedNode?.label ?? nodeId}</span>
                  </Link>
                )
              })}
            </div>
          )}
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            onClick={() => onTogglePin(fact.id)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
              isPinned
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70'
                : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
            )}
          >
            {isPinned ? (
              <>
                <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Unpin</span>
              </>
            ) : (
              <>
                <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Pin Fact</span>
              </>
            )}
          </button>
        </div>
      </div>
    </li>
  )
})

export interface FactListProps {
  facts: EvidenceFact[]
  nodesById: Map<string, GraphNode>
  selectedFactId: string | null
  onSelectFact: (factId: string) => void
}

export const FactList = memo(function FactList({
  facts,
  nodesById,
  selectedFactId,
  onSelectFact,
}: FactListProps) {
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)
  const togglePinFact = useAppStore((state) => state.togglePinFact)
  const addToast = useAppStore((state) => state.addToast)

  const pinnedSet = useMemo(() => new Set(pinnedFactIds), [pinnedFactIds])

  const handleTogglePin = useCallback(
    (factId: string) => {
      const wasPinned = useAppStore.getState().pinnedFactIds.includes(factId)
      togglePinFact(factId)
      addToast({
        type: 'info',
        title: wasPinned ? 'Fact unpinned' : 'Fact pinned',
        message: wasPinned ? 'Removed fact from pinned context.' : 'Added fact to pinned context.',
      })
    },
    [togglePinFact, addToast],
  )

  return (
    <ul className="space-y-3" aria-label="Evidence facts">
      {facts.map((fact) => (
        <FactListItem
          key={fact.id}
          fact={fact}
          nodesById={nodesById}
          isSelected={selectedFactId === fact.id}
          isPinned={pinnedSet.has(fact.id)}
          onSelect={onSelectFact}
          onTogglePin={handleTogglePin}
        />
      ))}
    </ul>
  )
})
