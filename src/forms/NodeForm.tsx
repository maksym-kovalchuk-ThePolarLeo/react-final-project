import { useEffect, useId } from 'react'
import { zodResolver } from '@hookform/resolvers/zod'
import { AlertCircle, ChevronDown } from 'lucide-react'
import { useForm } from 'react-hook-form'
import { CATEGORY_META } from '../components/graph/categoryMeta'
import type * as DTO from '../domain/dtos'
import type { GraphNode } from '../domain/entities'
import { NODE_CATEGORIES } from '../domain/types'
import { FormField } from './FormField'
import { getInputClassName } from './formStyles'
import { nodeFormSchema, parseAliases, type NodeFormValues } from './schemas'

export interface NodeFormProps {
  initialNode?: GraphNode
  onSubmit: (input: DTO.CreateNodeInput) => Promise<void> | void
  isSubmitting?: boolean
  serverError?: string | null
  submitLabel?: string
  onCancel?: () => void
}

function getDefaultValues(initialNode?: GraphNode): NodeFormValues {
  return {
    label: initialNode?.label ?? '',
    category: initialNode?.category ?? 'model',
    description: initialNode?.description ?? '',
    aliasesText: initialNode?.aliases.join(', ') ?? '',
  }
}

export function NodeForm({
  initialNode,
  onSubmit,
  isSubmitting = false,
  serverError = null,
  submitLabel,
  onCancel,
}: NodeFormProps) {
  const baseId = useId()
  const labelId = `${baseId}-label`
  const categoryId = `${baseId}-category`
  const descriptionId = `${baseId}-description`
  const aliasesId = `${baseId}-aliases`

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<NodeFormValues>({
    resolver: zodResolver(nodeFormSchema),
    defaultValues: getDefaultValues(initialNode),
  })

  useEffect(() => {
    reset(getDefaultValues(initialNode))
  }, [initialNode, reset])

  const resolvedSubmitLabel = submitLabel ?? (initialNode ? 'Save Changes' : 'Create Node')

  const handleValidSubmit = async (values: NodeFormValues) => {
    await onSubmit({
      label: values.label,
      category: values.category,
      description: values.description,
      aliases: parseAliases(values.aliasesText),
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

      <FormField id={labelId} label="Label" error={errors.label?.message}>
        <input
          id={labelId}
          type="text"
          placeholder="e.g. Hybrid Retrieval"
          aria-invalid={Boolean(errors.label)}
          aria-describedby={errors.label ? `${labelId}-error` : undefined}
          className={getInputClassName(Boolean(errors.label))}
          {...register('label')}
        />
      </FormField>

      <FormField id={categoryId} label="Category" error={errors.category?.message}>
        <div className="relative">
          <select
            id={categoryId}
            aria-invalid={Boolean(errors.category)}
            aria-describedby={errors.category ? `${categoryId}-error` : undefined}
            className={getInputClassName(
              Boolean(errors.category),
              'custom-select appearance-none cursor-pointer pr-9',
            )}
            {...register('category')}
          >
            {NODE_CATEGORIES.map((category) => (
              <option key={category} value={category}>
                {CATEGORY_META[category].label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        </div>
      </FormField>

      <FormField id={descriptionId} label="Description" error={errors.description?.message}>
        <textarea
          id={descriptionId}
          rows={4}
          placeholder="Explain the role of this entity in the GraphRAG architecture..."
          aria-invalid={Boolean(errors.description)}
          aria-describedby={errors.description ? `${descriptionId}-error` : undefined}
          className={getInputClassName(Boolean(errors.description), 'resize-y')}
          {...register('description')}
        />
      </FormField>

      <FormField
        id={aliasesId}
        label="Aliases"
        hint='Comma-separated synonyms, e.g. "RAG, Retrieval-Augmented Generation"'
        error={errors.aliasesText?.message}
      >
        <input
          id={aliasesId}
          type="text"
          placeholder="RAG, Retrieval, Context Injection"
          aria-invalid={Boolean(errors.aliasesText)}
          aria-describedby={
            errors.aliasesText ? `${aliasesId}-hint ${aliasesId}-error` : `${aliasesId}-hint`
          }
          className={getInputClassName(Boolean(errors.aliasesText))}
          {...register('aliasesText')}
        />
      </FormField>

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
