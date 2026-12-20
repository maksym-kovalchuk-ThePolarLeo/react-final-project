import { useState } from 'react'
import type * as DTO from '../../domain/dtos'
import type { GraphNode } from '../../domain/entities'
import { FactForm } from '../../forms/FactForm'
import { useCreateFactMutation } from '../../queries/useGraphQueries'
import { useAppStore } from '../../store/useAppStore'

export interface CreateFactPanelProps {
  availableNodes: GraphNode[]
  onCreated: (factId: string) => void
  onCancel: () => void
}

export function CreateFactPanel({ availableNodes, onCreated, onCancel }: CreateFactPanelProps) {
  const createFactMutation = useCreateFactMutation()
  const addToast = useAppStore((state) => state.addToast)
  const [serverError, setServerError] = useState<string | null>(null)

  const handleSubmit = async (input: DTO.CreateFactInput) => {
    setServerError(null)
    try {
      const created = await createFactMutation.mutateAsync(input)
      addToast({
        type: 'success',
        title: 'Fact created',
        message: `Added evidence fact from "${created.sourceTitle}".`,
      })
      onCreated(created.id)
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Failed to create fact.')
    }
  }

  const handleCancel = () => {
    setServerError(null)
    onCancel()
  }

  return (
    <section
      aria-label="Create new fact"
      className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
        Create New Evidence Fact
      </h2>
      <FactForm
        availableNodes={availableNodes}
        onSubmit={handleSubmit}
        isSubmitting={createFactMutation.isPending}
        serverError={serverError}
        submitLabel="Create Fact"
        onCancel={handleCancel}
      />
    </section>
  )
}
