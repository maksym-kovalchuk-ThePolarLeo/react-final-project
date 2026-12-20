import { Pin } from 'lucide-react'
import type { GraphEdge, GraphNode } from '../../domain/entities'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'

export interface NodeDirectoryProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  selectedNodeId: string | null
  onSelectNode: (nodeId: string) => void
}

export function NodeDirectory({ nodes, edges, selectedNodeId, onSelectNode }: NodeDirectoryProps) {
  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)

  return (
    <section
      aria-label="Visible graph nodes"
      className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
        Nodes ({nodes.length})
      </h2>
      <ul className="grid gap-2 sm:grid-cols-2">
        {nodes.map((node) => {
          const meta = CATEGORY_META[node.category]
          const connectionCount = edges.filter(
            (edge) => edge.source === node.id || edge.target === node.id,
          ).length
          const isSelected = selectedNodeId === node.id
          const isPinned = pinnedNodeIds.includes(node.id)

          return (
            <li key={node.id}>
              <button
                type="button"
                onClick={() => onSelectNode(node.id)}
                aria-pressed={isSelected}
                className={cn(
                  'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
                  isSelected
                    ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/50 dark:ring-indigo-400'
                    : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800',
                )}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                      {node.label}
                    </span>
                    {isPinned && (
                      <Pin
                        className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                        aria-hidden="true"
                      />
                    )}
                  </div>
                  <div className="mt-1 flex items-center gap-2">
                    <span
                      className={cn(
                        'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                        meta.badgeClass,
                      )}
                    >
                      {meta.label}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {connectionCount} {connectionCount === 1 ? 'link' : 'links'}
                    </span>
                  </div>
                </div>
              </button>
            </li>
          )
        })}
      </ul>
    </section>
  )
}
