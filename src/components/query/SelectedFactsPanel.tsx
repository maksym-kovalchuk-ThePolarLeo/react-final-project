import { BadgeCheck, Copy, Pin, PinOff } from 'lucide-react'
import { Link } from 'react-router'
import type { EvidenceFact, GraphNode } from '../../domain/entities'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'
import { EmptyState } from '../ui/StateViews'

export interface SelectedFactsPanelProps {
  facts: EvidenceFact[]
  subgraphFactsText: string
  nodesById: Map<string, GraphNode>
}

export function SelectedFactsPanel({
  facts,
  subgraphFactsText,
  nodesById,
}: SelectedFactsPanelProps) {
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)
  const togglePinFact = useAppStore((state) => state.togglePinFact)
  const addToast = useAppStore((state) => state.addToast)

  const handleTogglePin = (factId: string) => {
    const wasPinned = pinnedFactIds.includes(factId)
    togglePinFact(factId)
    addToast({
      type: 'info',
      title: wasPinned ? 'Fact unpinned' : 'Fact pinned',
      message: wasPinned ? 'Removed fact from pinned context.' : 'Added fact to pinned context.',
    })
  }

  const handleCopyContext = async () => {
    if (!subgraphFactsText) return
    try {
      await navigator.clipboard.writeText(subgraphFactsText)
      addToast({
        type: 'success',
        title: 'Context copied',
        message: 'Compact subgraph facts text copied to clipboard.',
      })
    } catch {
      addToast({
        type: 'error',
        title: 'Copy failed',
        message: 'Clipboard access is unavailable in this browser context.',
      })
    }
  }

  if (facts.length === 0) {
    return (
      <EmptyState
        title="No facts selected for this subgraph"
        description="The matched nodes do not have any attached evidence facts yet."
      />
    )
  }

  const chars = subgraphFactsText.length
  const tokens = Math.ceil(chars / 4)

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      {/* Structured Selected Facts */}
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="mb-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
          Selected Subgraph Facts ({facts.length})
        </h2>

        <ul className="space-y-2.5">
          {facts.map((fact) => {
            const isPinned = pinnedFactIds.includes(fact.id)

            return (
              <li
                key={fact.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-800/40"
              >
                <div className="flex items-start justify-between gap-2.5">
                  <div className="min-w-0 space-y-2">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {fact.statement}
                    </p>

                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
                      <span className="font-medium text-slate-700 dark:text-slate-300">
                        {fact.sourceTitle}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{Math.round(fact.confidence * 100)}%</span>
                      {fact.verified && (
                        <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                          <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                          Verified
                        </span>
                      )}
                    </div>

                    {fact.nodeIds.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {fact.nodeIds.map((nodeId) => {
                          const node = nodesById.get(nodeId)
                          const meta = node ? CATEGORY_META[node.category] : null

                          return (
                            <Link
                              key={nodeId}
                              to={`/nodes/${nodeId}`}
                              className={cn(
                                'inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium transition-opacity hover:opacity-85',
                                meta
                                  ? meta.badgeClass
                                  : 'border-slate-200 bg-white text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300',
                              )}
                            >
                              {meta && (
                                <span
                                  className="h-1.5 w-1.5 rounded-full"
                                  style={{ backgroundColor: meta.hex }}
                                  aria-hidden="true"
                                />
                              )}
                              <span>{node?.label ?? nodeId}</span>
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleTogglePin(fact.id)}
                    aria-label={isPinned ? 'Unpin fact' : 'Pin fact'}
                    className={cn(
                      'inline-flex shrink-0 items-center gap-1 rounded-lg border px-2 py-1 text-xs font-medium transition-colors',
                      isPinned
                        ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800',
                    )}
                  >
                    {isPinned ? (
                      <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </li>
            )
          })}
        </ul>
      </section>

      {/* Compact Generated Context Text */}
      <section className="flex flex-col rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
              Generated Compact Context
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {chars.toLocaleString()} chars · ~{tokens.toLocaleString()} tokens
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleCopyContext()}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Copy</span>
          </button>
        </div>

        <pre className="flex-1 overflow-x-auto rounded-lg border border-slate-200 bg-slate-50 p-3.5 font-mono text-xs leading-relaxed whitespace-pre-wrap text-slate-700 dark:border-slate-800 dark:bg-slate-950/70 dark:text-slate-200">
          {subgraphFactsText}
        </pre>
      </section>
    </div>
  )
}
