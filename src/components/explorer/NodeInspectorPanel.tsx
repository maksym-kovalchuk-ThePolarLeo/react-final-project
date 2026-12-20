import { memo, useMemo } from 'react'
import { ArrowLeft, ArrowRight, ExternalLink, Pin, PinOff, Sparkles } from 'lucide-react'
import { Link } from 'react-router'
import type { GraphEdge, GraphNode } from '../../domain/entities'
import { cn } from '../../lib/cn'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'
import { Inspector } from '../inspector/Inspector'

export interface NodeInspectorPanelProps {
  selectedNode: GraphNode | null
  nodesById: Map<string, GraphNode>
  edges: GraphEdge[]
  onSelectNode: (nodeId: string) => void
  onClose: () => void
}

export const NodeInspectorPanel = memo(function NodeInspectorPanel({
  selectedNode,
  nodesById,
  edges,
  onSelectNode,
  onClose,
}: NodeInspectorPanelProps) {
  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)
  const togglePinNode = useAppStore((state) => state.togglePinNode)
  const addToast = useAppStore((state) => state.addToast)

  const pinnedNodes = useMemo(
    () =>
      pinnedNodeIds
        .map((id) => nodesById.get(id))
        .filter((node): node is GraphNode => node !== undefined),
    [pinnedNodeIds, nodesById],
  )

  const connectedEdges = useMemo(
    () =>
      selectedNode
        ? edges.filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id)
        : [],
    [edges, selectedNode],
  )

  const handleTogglePin = (nodeId: string, label: string) => {
    const wasPinned = pinnedNodeIds.includes(nodeId)
    togglePinNode(nodeId)
    addToast({
      type: 'info',
      title: wasPinned ? `Unpinned "${label}"` : `Pinned "${label}"`,
      message: wasPinned ? 'Removed from pinned context.' : 'Added to pinned context.',
    })
  }

  if (!selectedNode) {
    return (
      <Inspector className="lg:sticky lg:top-20">
        <Inspector.Header
          title="Node Inspector"
          subtitle="Select a node on the canvas or from the list to inspect its details and links."
        />

        <Inspector.Body>
          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <Sparkles
              className="mb-2 h-5 w-5 text-indigo-500 dark:text-indigo-400"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Click any entity in the graph or choose one from the keyboard-accessible node list to
              inspect aliases, neighbors, and pin items to your working context.
            </p>
          </div>

          {pinnedNodes.length > 0 && (
            <Inspector.Section title={`Pinned Nodes (${pinnedNodes.length})`}>
              <ul className="space-y-1.5">
                {pinnedNodes.map((node) => (
                  <li key={node.id}>
                    <button
                      type="button"
                      onClick={() => onSelectNode(node.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        <Pin
                          className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                          aria-hidden="true"
                        />
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {node.label}
                        </span>
                      </span>
                      <span
                        className={cn(
                          'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                          CATEGORY_META[node.category].badgeClass,
                        )}
                      >
                        {CATEGORY_META[node.category].label}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </Inspector.Section>
          )}
        </Inspector.Body>
      </Inspector>
    )
  }

  const meta = CATEGORY_META[selectedNode.category]
  const isPinned = pinnedNodeIds.includes(selectedNode.id)

  return (
    <Inspector onClose={onClose} className="lg:sticky lg:top-20">
      <Inspector.Header
        title={selectedNode.label}
        badge={
          <span
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
              meta.badgeClass,
            )}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: meta.hex }}
              aria-hidden="true"
            />
            {meta.label}
          </span>
        }
      />

      <Inspector.Body>
        <Inspector.Section title="Description">
          <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            {selectedNode.description}
          </p>
        </Inspector.Section>

        <Inspector.Section title="Aliases" collapsible>
          {selectedNode.aliases.length > 0 ? (
            <div className="flex flex-wrap gap-1.5">
              {selectedNode.aliases.map((alias) => (
                <span
                  key={alias}
                  className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                >
                  {alias}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">No aliases recorded.</p>
          )}
        </Inspector.Section>

        <Inspector.Section title={`Connections (${connectedEdges.length})`} collapsible>
          {connectedEdges.length > 0 ? (
            <ul className="space-y-1.5">
              {connectedEdges.map((edge) => {
                const isOutgoing = edge.source === selectedNode.id
                const neighborId = isOutgoing ? edge.target : edge.source
                const neighbor = nodesById.get(neighborId)

                if (!neighbor) return null

                return (
                  <li key={edge.id}>
                    <button
                      type="button"
                      onClick={() => onSelectNode(neighbor.id)}
                      className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                    >
                      <span className="flex min-w-0 items-center gap-1.5">
                        {isOutgoing ? (
                          <ArrowRight
                            className="h-3.5 w-3.5 shrink-0 text-indigo-500"
                            aria-hidden="true"
                          />
                        ) : (
                          <ArrowLeft
                            className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                          {neighbor.label}
                        </span>
                      </span>
                      <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                        {edge.relation}
                      </span>
                    </button>
                  </li>
                )
              })}
            </ul>
          ) : (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              This node has no connections yet.
            </p>
          )}
        </Inspector.Section>
      </Inspector.Body>

      <Inspector.Actions>
        <button
          type="button"
          onClick={() => handleTogglePin(selectedNode.id, selectedNode.label)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
            isPinned
              ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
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
              <span>Pin</span>
            </>
          )}
        </button>

        <Link
          to={`/nodes/${selectedNode.id}`}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <span>Open Details</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </Inspector.Actions>
    </Inspector>
  )
})
