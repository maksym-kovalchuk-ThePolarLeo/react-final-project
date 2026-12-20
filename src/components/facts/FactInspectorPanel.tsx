import { memo, useMemo, useState } from 'react'
import { BadgeCheck, FileText, Pencil, Pin, PinOff, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import type * as DTO from '../../domain/dtos'
import type { EvidenceFact, GraphNode } from '../../domain/entities'
import { FactForm } from '../../forms/FactForm'
import { useToggle } from '../../hooks/useToggle'
import { cn } from '../../lib/cn'
import { useDeleteFactMutation, useUpdateFactMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'
import { Inspector } from '../inspector/Inspector'

export interface FactInspectorPanelProps {
  selectedFact: EvidenceFact | null
  allFacts: EvidenceFact[]
  availableNodes: GraphNode[]
  nodesById: Map<string, GraphNode>
  onSelectFact: (factId: string) => void
  onClose: () => void
  onDeleted: () => void
}

export const FactInspectorPanel = memo(function FactInspectorPanel({
  selectedFact,
  allFacts,
  availableNodes,
  nodesById,
  onSelectFact,
  onClose,
  onDeleted,
}: FactInspectorPanelProps) {
  const pinnedFactIds = useAppStore((state) => state.pinnedFactIds)
  const togglePinFact = useAppStore((state) => state.togglePinFact)
  const addToast = useAppStore((state) => state.addToast)

  const updateFactMutation = useUpdateFactMutation()
  const deleteFactMutation = useDeleteFactMutation()

  const editToggle = useToggle(false)
  const deleteConfirmToggle = useToggle(false)
  const [editServerError, setEditServerError] = useState<string | null>(null)

  const pinnedFacts = useMemo(() => {
    const factsById = new Map(allFacts.map((fact) => [fact.id, fact]))
    return pinnedFactIds
      .map((id) => factsById.get(id))
      .filter((fact): fact is EvidenceFact => fact !== undefined)
  }, [allFacts, pinnedFactIds])

  const handleTogglePin = (factId: string) => {
    const wasPinned = pinnedFactIds.includes(factId)
    togglePinFact(factId)
    addToast({
      type: 'info',
      title: wasPinned ? 'Fact unpinned' : 'Fact pinned',
      message: wasPinned ? 'Removed fact from pinned context.' : 'Added fact to pinned context.',
    })
  }

  if (!selectedFact) {
    return (
      <Inspector className="lg:sticky lg:top-20">
        <Inspector.Header
          title="Fact Inspector"
          subtitle="Select a fact from the registry to inspect its raw source excerpt, links, or edit it."
        />

        <Inspector.Body>
          <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
            <FileText
              className="mb-2 h-5 w-5 text-indigo-500 dark:text-indigo-400"
              aria-hidden="true"
            />
            <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
              Click any statement in the registry to inspect the full verbatim excerpt, token cost,
              linked entities, or make edits.
            </p>
          </div>

          {pinnedFacts.length > 0 && (
            <Inspector.Section title={`Pinned Facts (${pinnedFacts.length})`}>
              <ul className="space-y-1.5">
                {pinnedFacts.map((fact) => (
                  <li key={fact.id}>
                    <button
                      type="button"
                      onClick={() => onSelectFact(fact.id)}
                      className="flex w-full items-start gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                    >
                      <Pin
                        className="mt-0.5 h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                        aria-hidden="true"
                      />
                      <span className="line-clamp-2 font-medium text-slate-800 dark:text-slate-200">
                        {fact.statement}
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

  const isPinned = pinnedFactIds.includes(selectedFact.id)
  const excerptChars = selectedFact.rawExcerpt.length
  const excerptTokens = Math.ceil(excerptChars / 4)

  const handleUpdate = async (input: DTO.CreateFactInput) => {
    setEditServerError(null)
    try {
      await updateFactMutation.mutateAsync({ id: selectedFact.id, input })
      editToggle.setFalse()
      addToast({
        type: 'success',
        title: 'Fact updated',
        message: 'Changes to the evidence fact have been saved.',
      })
    } catch (error) {
      setEditServerError(error instanceof Error ? error.message : 'Failed to update fact.')
    }
  }

  const handleDelete = async () => {
    try {
      await deleteFactMutation.mutateAsync(selectedFact.id)
      addToast({
        type: 'success',
        title: 'Fact deleted',
        message: 'Evidence fact was removed from the registry.',
      })
      onDeleted()
    } catch (error) {
      deleteConfirmToggle.setFalse()
      addToast({
        type: 'error',
        title: 'Failed to delete fact',
        message: error instanceof Error ? error.message : 'Unexpected server error.',
      })
    }
  }

  return (
    <Inspector onClose={onClose} className="lg:sticky lg:top-20">
      <Inspector.Header
        title="Evidence Fact"
        subtitle={selectedFact.sourceTitle}
        badge={
          <>
            {selectedFact.verified ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200">
                <BadgeCheck className="h-3 w-3" aria-hidden="true" />
                Verified
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs font-medium text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-400">
                Unverified
              </span>
            )}
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {Math.round(selectedFact.confidence * 100)}% confidence
            </span>
          </>
        }
      />

      <Inspector.Body>
        {editToggle.value ? (
          <FactForm
            availableNodes={availableNodes}
            initialFact={selectedFact}
            onSubmit={handleUpdate}
            isSubmitting={updateFactMutation.isPending}
            serverError={editServerError}
            submitLabel="Save Changes"
            onCancel={() => {
              setEditServerError(null)
              editToggle.setFalse()
            }}
          />
        ) : (
          <>
            <Inspector.Section title="Statement">
              <p className="text-sm leading-relaxed text-slate-700 dark:text-slate-200">
                {selectedFact.statement}
              </p>
            </Inspector.Section>

            <Inspector.Section title="Raw Source Excerpt" collapsible defaultOpen>
              <blockquote className="rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs leading-relaxed text-slate-600 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-300">
                {selectedFact.rawExcerpt}
              </blockquote>
              <p className="mt-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                {excerptChars} chars · ~{excerptTokens} tokens
              </p>
            </Inspector.Section>

            <Inspector.Section title={`Linked Nodes (${selectedFact.nodeIds.length})`}>
              {selectedFact.nodeIds.length > 0 ? (
                <ul className="flex flex-wrap gap-1.5">
                  {selectedFact.nodeIds.map((nodeId) => {
                    const node = nodesById.get(nodeId)
                    const meta = node ? CATEGORY_META[node.category] : null

                    return (
                      <li key={nodeId}>
                        <Link
                          to={`/nodes/${nodeId}`}
                          className={cn(
                            'inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-opacity hover:opacity-85',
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
                          <span>{node?.label ?? nodeId}</span>
                        </Link>
                      </li>
                    )
                  })}
                </ul>
              ) : (
                <p className="text-xs text-slate-500 dark:text-slate-400">No linked nodes.</p>
              )}
            </Inspector.Section>
          </>
        )}
      </Inspector.Body>

      <Inspector.Actions>
        <button
          type="button"
          onClick={() => handleTogglePin(selectedFact.id)}
          className={cn(
            'inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors',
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

        <button
          type="button"
          aria-expanded={editToggle.value}
          onClick={() => {
            setEditServerError(null)
            deleteConfirmToggle.setFalse()
            editToggle.toggle()
          }}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{editToggle.value ? 'Close Edit' : 'Edit'}</span>
        </button>

        {deleteConfirmToggle.value ? (
          <div
            role="group"
            aria-label="Confirm fact deletion"
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-2 py-1 dark:border-rose-700 dark:bg-rose-950/60"
          >
            <button
              type="button"
              disabled={deleteFactMutation.isPending}
              onClick={() => void handleDelete()}
              className="rounded bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white transition-colors hover:bg-rose-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {deleteFactMutation.isPending ? 'Deleting...' : 'Confirm'}
            </button>
            <button
              type="button"
              disabled={deleteFactMutation.isPending}
              onClick={deleteConfirmToggle.setFalse}
              className="rounded border border-slate-200 bg-white px-2 py-0.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              Cancel
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={deleteConfirmToggle.setTrue}
            className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-100 dark:border-rose-800 dark:bg-rose-950/60 dark:text-rose-200 dark:hover:bg-rose-900/60"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Delete</span>
          </button>
        )}
      </Inspector.Actions>
    </Inspector>
  )
})
