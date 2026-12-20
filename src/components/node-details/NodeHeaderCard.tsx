import { useState } from 'react'
import { ArrowLeft, Pencil, Pin, PinOff, Trash2 } from 'lucide-react'
import { Link, useNavigate } from 'react-router'
import type * as DTO from '../../domain/dtos'
import type { GraphNode } from '../../domain/entities'
import { NodeForm } from '../../forms/NodeForm'
import { useToggle } from '../../hooks/useToggle'
import { cn } from '../../lib/cn'
import { useDeleteNodeMutation, useUpdateNodeMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'

export interface NodeHeaderCardProps {
  node: GraphNode
}

export function NodeHeaderCard({ node }: NodeHeaderCardProps) {
  const navigate = useNavigate()

  const updateNodeMutation = useUpdateNodeMutation()
  const deleteNodeMutation = useDeleteNodeMutation()

  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)
  const togglePinNode = useAppStore((state) => state.togglePinNode)
  const addToast = useAppStore((state) => state.addToast)

  const editToggle = useToggle(false)
  const deleteConfirmToggle = useToggle(false)
  const [editServerError, setEditServerError] = useState<string | null>(null)

  const categoryMeta = CATEGORY_META[node.category]
  const isNodePinned = pinnedNodeIds.includes(node.id)

  const handleTogglePin = () => {
    togglePinNode(node.id)
    addToast({
      type: 'info',
      title: isNodePinned ? `Unpinned "${node.label}"` : `Pinned "${node.label}"`,
      message: isNodePinned ? 'Removed from pinned context.' : 'Added to pinned context.',
    })
  }

  const handleUpdate = async (input: DTO.CreateNodeInput) => {
    setEditServerError(null)
    try {
      const updated = await updateNodeMutation.mutateAsync({ id: node.id, input })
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

  const handleDelete = async () => {
    try {
      await deleteNodeMutation.mutateAsync(node.id)
      addToast({
        type: 'success',
        title: `Deleted "${node.label}"`,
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

  return (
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
              {node.label}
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
            {node.description}
          </p>

          {node.aliases.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Aliases:
              </span>
              {node.aliases.map((alias) => (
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
            onClick={handleTogglePin}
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
                onClick={() => void handleDelete()}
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
            initialNode={node}
            onSubmit={handleUpdate}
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
  )
}
