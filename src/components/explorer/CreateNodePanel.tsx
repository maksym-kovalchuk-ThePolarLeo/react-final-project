import { useState } from 'react'
import type * as DTO from '../../domain/dtos'
import { NodeForm } from '../../forms/NodeForm'
import { useCreateNodeMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'

export interface CreateNodePanelProps {
  onCreated: (nodeId: string) => void
  onCancel: () => void
}

export function CreateNodePanel({ onCreated, onCancel }: CreateNodePanelProps) {
  const createNodeMutation = useCreateNodeMutation()
  const addToast = useAppStore((state) => state.addToast)
  const [serverError, setServerError] = useState<string | null>(null)

  const handleSubmit = async (input: DTO.CreateNodeInput) => {
    setServerError(null)
    try {
      const created = await createNodeMutation.mutateAsync(input)
      addToast({
        type: 'success',
        title: `Created "${created.label}"`,
        message: 'New entity added to the knowledge graph.',
      })
      onCreated(created.id)
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Failed to create node.')
    }
  }

  const handleCancel = () => {
    setServerError(null)
    onCancel()
  }

  return (
    <section
      aria-label="Create new node"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        Create New Node
      </h2>
      <NodeForm
        onSubmit={handleSubmit}
        isSubmitting={createNodeMutation.isPending}
        serverError={serverError}
        submitLabel="Create Node"
        onCancel={handleCancel}
      />
    </section>
  )
}
