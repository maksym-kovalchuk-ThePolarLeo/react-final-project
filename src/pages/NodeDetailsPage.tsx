import { useState } from 'react'
import { ArrowLeft, ArrowRight, BadgeCheck, Pencil, Pin, PinOff, Plus, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router'
import { ApiError } from '../api/httpClient'
import { CATEGORY_META } from '../components/graph/categoryMeta'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import type * as DTO from '../domain/dtos'
import { FactForm } from '../forms/FactForm'
import { NodeForm } from '../forms/NodeForm'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToggle } from '../hooks/useToggle'
import { cn } from '../lib/cn'
import {
  useCreateFactMutation,
  useDeleteEdgeMutation,
  useDeleteNodeMutation,
  useNodeDetailsQuery,
  useNodesQuery,
  useUpdateNodeMutation,
} from '../queries/useGraphQueries'
import { useAppStore } from '../store/useAppStore'

export function NodeDetailsPage() {
  const { nodeId = '' } = useParams()

  return <NodeDetailsContent key={nodeId} nodeId={nodeId} />
}

function NodeDetailsContent({ nodeId }: { nodeId: string }) {
  const navigate = useNavigate()

  const detailsQuery = useNodeDetailsQuery(nodeId)
  const nodesQuery = useNodesQuery()

  const updateNodeMutation = useUpdateNodeMutation()
  const deleteNodeMutation = useDeleteNodeMutation()
  const deleteEdgeMutation = useDeleteEdgeMutation()
  const createFactMutation = useCreateFactMutation()

  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)
  const togglePinNode = useAppStore((state) => state.togglePinNode)
  const togglePinFact = useAppStore((state) => state.togglePinFact)
  const addToast = useAppStore((state) => state.addToast)

  const editToggle = useToggle(false)
  const deleteConfirmToggle = useToggle(false)
  const addFactToggle = useToggle(false)

  const [editServerError, setEditServerError] = useState<string | null>(null)
  const [factServerError, setFactServerError] = useState<string | null>(null)
  const [deletingEdgeId, setDeletingEdgeId] = useState<string | null>(null)

  const node = detailsQuery.data?.node
  useDocumentTitle(node ? node.label : 'Node Details')

  if (detailsQuery.isPending || nodesQuery.isPending) {
    return <PageSkeleton />
  }

  if (detailsQuery.isError) {
    const error = detailsQuery.error

    if (error instanceof ApiError && error.status === 404) {
      return (
        <ErrorState
          title="Node not found"
          message={`The node "${nodeId}" could not be found or may have been deleted.`}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explorer
            </Link>
          }
        />
      )
    }

    const message = error instanceof Error ? error.message : 'Failed to load node details.'
    return (
      <ErrorState
        title="Unable to load node details"
        message={message}
        onRetry={() => {
          void detailsQuery.refetch()
          void nodesQuery.refetch()
        }}
      />
    )
  }

  if (nodesQuery.isError) {
    const message =
      nodesQuery.error instanceof Error ? nodesQuery.error.message : 'Failed to load graph nodes.'

    return (
      <ErrorState
        title="Unable to load graph nodes"
        message={message}
        onRetry={() => {
          void nodesQuery.refetch()
        }}
      />
    )
  }

  const { node: currentNode, incomingEdges, outgoingEdges, facts } = detailsQuery.data
  const allNodes = nodesQuery.data
  const nodesById = new Map(allNodes.map((item) => [item.id, item]))
  const categoryMeta = CATEGORY_META[currentNode.category]
  const isNodePinned = pinnedNodeIds.includes(currentNode.id)

  const handleTogglePinNode = () => {
    togglePinNode(currentNode.id)
    addToast({
      type: 'info',
      title: isNodePinned ? `Unpinned "${currentNode.label}"` : `Pinned "${currentNode.label}"`,
      message: isNodePinned ? 'Removed from pinned context.' : 'Added to pinned context.',
    })
  }

  const handleUpdateNode = async (input: DTO.CreateNodeInput) => {
    setEditServerError(null)
    try {
      const updated = await updateNodeMutation.mutateAsync({ id: currentNode.id, input })
      editToggle.setFalse()
      addToast({
        type: 'success',
        title: `Updated "${updated.label}"`,
        message: 'Node changes have been saved.',
      })
    } catch (error) {
      setEditServerError(error instanceof Error ? error.message : 'Failed to update node.')
    }
  }

  const handleDeleteNode = async () => {
    try {
      await deleteNodeMutation.mutateAsync(currentNode.id)
      addToast({
        type: 'success',
        title: `Deleted "${currentNode.label}"`,
        message: 'Node and its linked relations were removed.',
      })
      void navigate('/')
    } catch (error) {
      deleteConfirmToggle.setFalse()
      addToast({
        type: 'error',
        title: 'Failed to delete node',
        message: error instanceof Error ? error.message : 'Unexpected server error.',
      })
    }
  }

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
    <div className="space-y-6">
      {/* Node Header Card */}
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-indigo-600 transition-colors hover:text-indigo-700 dark:text-indigo-400 dark:hover:text-indigo-300"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Back to Explorer</span>
          </Link>
        </div>

        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="min-w-0 space-y-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
                {currentNode.label}
              </h1>
              <span
                className={cn(
                  'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium',
                  categoryMeta.badgeClass,
                )}
              >
                <span
                  className="h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: categoryMeta.hex }}
                  aria-hidden="true"
                />
                {categoryMeta.label}
              </span>
            </div>

            <p className="max-w-3xl text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {currentNode.description}
            </p>

            {currentNode.aliases.length > 0 && (
              <div className="flex flex-wrap items-center gap-1.5">
                <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                  Aliases:
                </span>
                {currentNode.aliases.map((alias) => (
                  <span
                    key={alias}
                    className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                  >
                    {alias}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleTogglePinNode}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
                isNodePinned
                  ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
              )}
            >
              {isNodePinned ? (
                <>
                  <PinOff className="h-4 w-4" aria-hidden="true" />
                  <span>Unpin</span>
                </>
              ) : (
                <>
                  <Pin className="h-4 w-4" aria-hidden="true" />
                  <span>Pin</span>
                </>
              )}
            </button>

            <button
              type="button"
              aria-expanded={editToggle.value}
              onClick={() => {
                setEditServerError(null)
                editToggle.toggle()
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              <span>Edit Node</span>
            </button>

            {deleteConfirmToggle.value ? (
              <div
                role="group"
                aria-label="Confirm node deletion"
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1.5 dark:border-rose-700 dark:bg-rose-950/60"
              >
                <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                  Delete permanently?
                </span>
                <button
                  type="button"
                  disabled={deleteNodeMutation.isPending}
                  onClick={() => void handleDeleteNode()}
                  className="rounded-md bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {deleteNodeMutation.isPending ? 'Deleting...' : 'Confirm'}
                </button>
                <button
                  type="button"
                  disabled={deleteNodeMutation.isPending}
                  onClick={deleteConfirmToggle.setFalse}
                  className="rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  Cancel
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={deleteConfirmToggle.setTrue}
                className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-900/60"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
                <span>Delete Node</span>
              </button>
            )}
          </div>
        </div>

        {editToggle.value && (
          <div className="mt-6 border-t border-slate-200 pt-6 dark:border-slate-800">
            <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
              Edit Node
            </h2>
            <NodeForm
              initialNode={currentNode}
              onSubmit={handleUpdateNode}
              isSubmitting={updateNodeMutation.isPending}
              serverError={editServerError}
              submitLabel="Save Changes"
              onCancel={() => {
                setEditServerError(null)
                editToggle.setFalse()
              }}
            />
          </div>
        )}
      </section>

      {/* Incoming & Outgoing Relations */}
      <div className="grid gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            <ArrowLeft
              className="h-4 w-4 text-emerald-600 dark:text-emerald-400"
              aria-hidden="true"
            />
            <span>Incoming Relations ({incomingEdges.length})</span>
          </h2>

          {incomingEdges.length === 0 ? (
            <EmptyState
              title="No incoming relations"
              description="No other nodes currently point to this entity."
            />
          ) : (
            <ul className="space-y-2">
              {incomingEdges.map((edge) => {
                const sourceNode = nodesById.get(edge.source)
                const isDeleting = deletingEdgeId === edge.id

                return (
                  <li
                    key={edge.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/nodes/${edge.source}`}
                        className="block truncate text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {sourceNode?.label ?? edge.source}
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
                      aria-label={`Delete incoming ${edge.relation} relation from ${sourceNode?.label ?? edge.source}`}
                      onClick={() => void handleDeleteEdge(edge.id, edge.relation)}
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

        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="mb-3 flex items-center gap-2 text-base font-semibold text-slate-900 dark:text-slate-100">
            <ArrowRight
              className="h-4 w-4 text-indigo-600 dark:text-indigo-400"
              aria-hidden="true"
            />
            <span>Outgoing Relations ({outgoingEdges.length})</span>
          </h2>

          {outgoingEdges.length === 0 ? (
            <EmptyState
              title="No outgoing relations"
              description="This entity does not point to any other nodes yet."
            />
          ) : (
            <ul className="space-y-2">
              {outgoingEdges.map((edge) => {
                const targetNode = nodesById.get(edge.target)
                const isDeleting = deletingEdgeId === edge.id

                return (
                  <li
                    key={edge.id}
                    className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50/70 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-800/50"
                  >
                    <div className="min-w-0 flex-1">
                      <Link
                        to={`/nodes/${edge.target}`}
                        className="block truncate text-sm font-medium text-indigo-600 hover:underline dark:text-indigo-400"
                      >
                        {targetNode?.label ?? edge.target}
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
                      aria-label={`Delete outgoing ${edge.relation} relation to ${targetNode?.label ?? edge.target}`}
                      onClick={() => void handleDeleteEdge(edge.id, edge.relation)}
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
      </div>

      {/* Attached Facts Section */}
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
              availableNodes={allNodes}
              defaultNodeIds={[currentNode.id]}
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
    </div>
  )
}
