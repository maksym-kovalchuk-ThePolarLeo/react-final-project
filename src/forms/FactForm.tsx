import { useEffect, useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { CATEGORY_META } from '../components/graph/categoryMeta'
import type * as DTO from '../domain/dtos'
import type { EvidenceFact, GraphNode } from '../domain/entities'
import { cn } from '../lib/cn'
import { FormField } from './FormField'
import { getInputClassName } from './formStyles'
import { factFormSchema, type FactFormValues } from './schemas'

export interface FactFormProps {
  availableNodes: GraphNode[]
  initialFact?: EvidenceFact
  defaultNodeIds?: string[]
  onSubmit: (input: DTO.CreateFactInput) => Promise<void> | void
  isSubmitting?: boolean
  serverError?: string | null
  submitLabel?: string
  onCancel?: () => void
}

function getDefaultValues(initialFact?: EvidenceFact, defaultNodeIds?: string[]): FactFormValues {
  return {
    statement: initialFact?.statement ?? '',
    sourceTitle: initialFact?.sourceTitle ?? '',
    rawExcerpt: initialFact?.rawExcerpt ?? '',
    nodeIds: initialFact?.nodeIds ?? defaultNodeIds ?? [],
    confidence: initialFact?.confidence ?? 0.85,
    verified: initialFact?.verified ?? false,
  }
}

export function FactForm({
  availableNodes,
  initialFact,
  defaultNodeIds,
  onSubmit,
  isSubmitting = false,
  serverError = null,
  submitLabel,
  onCancel,
}: FactFormProps) {
  const baseId = useId()
  const statementId = `${baseId}-statement`
  const sourceTitleId = `${baseId}-source-title`
  const rawExcerptId = `${baseId}-raw-excerpt`
  const confidenceId = `${baseId}-confidence`
  const verifiedId = `${baseId}-verified`
  const nodeIdsErrorId = `${baseId}-node-ids-error`

  const defaultNodeIdsKey = (defaultNodeIds ?? []).join(',')

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FactFormValues>({
    resolver: zodResolver(factFormSchema),
    defaultValues: getDefaultValues(initialFact, defaultNodeIds),
  })

  useEffect(() => {
    const parsedDefaultNodeIds = defaultNodeIdsKey ? defaultNodeIdsKey.split(',') : []
    reset(getDefaultValues(initialFact, parsedDefaultNodeIds))
  }, [initialFact, defaultNodeIdsKey, reset])

  const resolvedSubmitLabel = submitLabel ?? (initialFact ? 'Save Changes' : 'Create Fact')

  const handleValidSubmit = async (values: FactFormValues) => {
    await onSubmit({
      statement: values.statement,
      sourceTitle: values.sourceTitle,
      rawExcerpt: values.rawExcerpt,
      nodeIds: values.nodeIds,
      confidence: values.confidence,
      verified: values.verified,
    })
  }

  return (
    <form noValidate onSubmit={handleSubmit(handleValidSubmit)} className="space-y-4">
      {serverError && (
        <div
          role="alert"
          className="flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{serverError}</span>
        </div>
      )}

      <FormField id={statementId} label="Statement" error={errors.statement?.message}>
        <textarea
          id={statementId}
          rows={3}
          placeholder="Concise atomic claim supported by the source excerpt..."
          aria-invalid={Boolean(errors.statement)}
          aria-describedby={errors.statement ? `${statementId}-error` : undefined}
          className={getInputClassName(Boolean(errors.statement), 'resize-y')}
          {...register('statement')}
        />
      </FormField>

      <FormField id={sourceTitleId} label="Source title" error={errors.sourceTitle?.message}>
        <input
          id={sourceTitleId}
          type="text"
          placeholder="e.g. GraphRAG Technical Report (2024)"
          aria-invalid={Boolean(errors.sourceTitle)}
          aria-describedby={errors.sourceTitle ? `${sourceTitleId}-error` : undefined}
          className={getInputClassName(Boolean(errors.sourceTitle))}
          {...register('sourceTitle')}
        />
      </FormField>

      <FormField id={rawExcerptId} label="Raw excerpt" error={errors.rawExcerpt?.message}>
        <textarea
          id={rawExcerptId}
          rows={4}
          placeholder="Paste the exact supporting quote or passage from the source..."
          aria-invalid={Boolean(errors.rawExcerpt)}
          aria-describedby={errors.rawExcerpt ? `${rawExcerptId}-error` : undefined}
          className={getInputClassName(Boolean(errors.rawExcerpt), 'resize-y')}
          {...register('rawExcerpt')}
        />
      </FormField>

      <div className="grid gap-4 sm:grid-cols-2">
        <FormField
          id={confidenceId}
          label="Confidence (0–1)"
          hint="Decimal score between 0.00 and 1.00"
          error={errors.confidence?.message}
        >
          <input
            id={confidenceId}
            type="number"
            step="0.01"
            min="0"
            max="1"
            aria-invalid={Boolean(errors.confidence)}
            aria-describedby={
              errors.confidence
                ? `${confidenceId}-hint ${confidenceId}-error`
                : `${confidenceId}-hint`
            }
            className={getInputClassName(Boolean(errors.confidence))}
            {...register('confidence', { valueAsNumber: true })}
          />
        </FormField>

        <div className="flex items-center sm:pt-7">
          <label
            htmlFor={verifiedId}
            className="inline-flex cursor-pointer items-center gap-2.5 text-sm font-medium text-slate-700 dark:text-slate-200"
          >
            <input
              id={verifiedId}
              type="checkbox"
              className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800"
              {...register('verified')}
            />
            <span>Verified evidence</span>
          </label>
        </div>
      </div>

      <fieldset
        aria-describedby={errors.nodeIds ? nodeIdsErrorId : undefined}
        className="space-y-2"
      >
        <legend className="text-sm font-medium text-slate-700 dark:text-slate-200">
          Linked nodes
        </legend>

        <div
          className={cn(
            'grid max-h-48 gap-2 overflow-y-auto rounded-lg border p-3 sm:grid-cols-2',
            errors.nodeIds
              ? 'border-rose-400 bg-rose-50/30 dark:border-rose-600 dark:bg-rose-950/20'
              : 'border-slate-200 bg-slate-50/50 dark:border-slate-700 dark:bg-slate-800/40',
          )}
        >
          {availableNodes.map((node) => {
            const checkboxId = `${baseId}-node-${node.id}`
            const meta = CATEGORY_META[node.category]

            return (
              <label
                key={node.id}
                htmlFor={checkboxId}
                className="flex cursor-pointer items-center gap-2 rounded-md border border-slate-200 bg-white px-2.5 py-1.5 text-xs transition-colors hover:border-indigo-300 dark:border-slate-700 dark:bg-slate-900 dark:hover:border-indigo-700"
              >
                <input
                  id={checkboxId}
                  type="checkbox"
                  value={node.id}
                  aria-invalid={Boolean(errors.nodeIds)}
                  className="h-3.5 w-3.5 shrink-0 rounded accent-indigo-600 dark:accent-indigo-500 border-slate-300 text-indigo-600 focus:ring-2 focus:ring-indigo-500/30 dark:border-slate-600 dark:bg-slate-800"
                  {...register('nodeIds')}
                />
                <span
                  className="h-2 w-2 shrink-0 rounded-full"
                  style={{ backgroundColor: meta.hex }}
                  aria-hidden="true"
                />
                <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                  {node.label}
                </span>
              </label>
            )
          })}
        </div>

        {errors.nodeIds?.message && (
          <p
            id={nodeIdsErrorId}
            role="alert"
            className="text-xs font-medium text-rose-600 dark:text-rose-400"
          >
            {errors.nodeIds.message}
          </p>
        )}
      </fieldset>

      <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? 'Saving...' : resolvedSubmitLabel}
        </button>
      </div>
    </form>
  )
}
