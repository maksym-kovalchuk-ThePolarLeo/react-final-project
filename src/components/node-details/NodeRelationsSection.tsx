import { useState } from 'react'
import { ArrowLeft, ArrowRight, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import type { GraphEdge, GraphNode } from '../../domain/entities'
import { useDeleteEdgeMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'
import { EmptyState } from '../ui/StateViews'

interface RelationListCardProps {
  direction: 'incoming' | 'outgoing'
  edges: GraphEdge[]
  nodesById: Map<string, GraphNode>
  deletingEdgeId: string | null
  onDeleteEdge: (edgeId: string, relation: string) => void
}

function RelationListCard({
  direction,
  edges,
  nodesById,
  deletingEdgeId,
  onDeleteEdge,
}: RelationListCardProps) {
  const isIncoming = direction === 'incoming'
  const heading = isIncoming ? 'Incoming Relations' : 'Outgoing Relations'
  const emptyTitle = isIncoming ? 'No incoming relations' : 'No outgoing relations'
  const emptyDescription = isIncoming
    ? 'No other nodes currently point to this entity.'
    : 'This entity does not point to any other nodes yet.'

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
        {isIncoming ? (
          <ArrowLeft
            className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
            aria-hidden="true"
          />
        ) : (
          <ArrowRight className="h-4 w-4 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
        )}
        <span>
          {heading} ({edges.length})
        </span>
      </h2>

      {edges.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} />
      ) : (
        <ul className="space-y-2">
          {edges.map((edge) => {
            const otherNodeId = isIncoming ? edge.source : edge.target
            const otherNodeLabel = nodesById.get(otherNodeId)?.label ?? otherNodeId
            const isDeleting = deletingEdgeId === edge.id

            return (
              <li
                key={edge.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="min-w-0 flex-1">
                  <Link
                    to={`/nodes/${otherNodeId}`}
                    className="block truncate text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                  >
                    {otherNodeLabel}
                  </Link>
                  <div className="mt-1 flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span className="rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                      {edge.relation}
                    </span>
                    <span>Weight: {edge.weight.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isDeleting}
                  aria-label={`Delete ${direction} ${edge.relation} relation ${isIncoming ? 'from' : 'to'} ${otherNodeLabel}`}
                  onClick={() => onDeleteEdge(edge.id, edge.relation)}
                  className="rounded-md p-1.5 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600 disabled:cursor-not-allowed disabled:opacity-50 dark:hover:bg-rose-950/60 dark:hover:text-rose-400"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}

export interface NodeRelationsSectionProps {
  incomingEdges: GraphEdge[]
  outgoingEdges: GraphEdge[]
  nodesById: Map<string, GraphNode>
}

export function NodeRelationsSection({
  incomingEdges,
  outgoingEdges,
  nodesById,
}: NodeRelationsSectionProps) {
  const deleteEdgeMutation = useDeleteEdgeMutation()
  const addToast = useAppStore((state) => state.addToast)
  const [deletingEdgeId, setDeletingEdgeId] = useState<string | null>(null)

  const handleDeleteEdge = async (edgeId: string, relation: string) => {
    setDeletingEdgeId(edgeId)
    try {
      await deleteEdgeMutation.mutateAsync(edgeId)
      addToast({
        type: 'success',
        title: 'Relation removed',
        message: `Deleted ${relation} relation.`,
      })
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Failed to delete relation',
        message: error instanceof Error ? error.message : 'Unexpected server error.',
      })
    } finally {
      setDeletingEdgeId(null)
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <RelationListCard
        direction="incoming"
        edges={incomingEdges}
        nodesById={nodesById}
        deletingEdgeId={deletingEdgeId}
        onDeleteEdge={(edgeId, relation) => void handleDeleteEdge(edgeId, relation)}
      />
      <RelationListCard
        direction="outgoing"
        edges={outgoingEdges}
        nodesById={nodesById}
        deletingEdgeId={deletingEdgeId}
        onDeleteEdge={(edgeId, relation) => void handleDeleteEdge(edgeId, relation)}
      />
    </div>
  )
}
