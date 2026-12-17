import type { ReactNode } from 'react'

export function PageSkeleton() {
  return (
    <div className="flex flex-col gap-4" role="status" aria-label="Loading content">
      <div className="animate-pulse rounded-lg h-28 w-full bg-slate-200 dark:bg-slate-800" />
      <div className="animate-pulse rounded-lg h-28 w-full bg-slate-200 dark:bg-slate-800" />
      <div className="animate-pulse rounded-lg h-28 w-full bg-slate-200 dark:bg-slate-800" />
    </div>
  )
}

interface ErrorStateProps {
  title?: string
  message: string
  onRetry?: () => void
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }: ErrorStateProps) {
  return (
    <div className="flex flex-col gap-4" role="alert">
      <div className="bg-red-100 dark:bg-red-900 rounded-lg p-4">
        {title && <h2 className="text-red-800 dark:text-red-100">{title}</h2>}
        <p className="text-red-800 dark:text-red-100">{message}</p>
        {onRetry && (
          <button
            type="button"
            onClick={onRetry}
            className="mt-2 bg-red-500 hover:bg-red-600 text-white font-bold py-2 px-4 rounded"
          >
            Retry
          </button>
        )}
      </div>
    </div>
  )
}

interface EmptyStateProps {
  title: string
  description?: string
  action?: ReactNode
}

export function EmptyState({ title, description, action }: EmptyStateProps) {
  return (
    <div className="flex flex-col gap-4">
      <div className="bg-slate-100 dark:bg-slate-800 rounded-lg p-4">
        <h2 className="text-slate-800 dark:text-slate-100">{title}</h2>
        {description && <p className="text-slate-800 dark:text-slate-100">{description}</p>}
        {action && <div className="mt-4">{action}</div>}
      </div>
    </div>
  )
}
