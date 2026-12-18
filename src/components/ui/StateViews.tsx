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
  action?: ReactNode
}

export function ErrorState({
  title = 'Something went wrong',
  message,
  onRetry,
  action,
}: ErrorStateProps) {
  return (
    <div className="flex flex-col gap-4" role="alert">
      <div className="rounded-lg bg-red-100 p-4 dark:bg-red-900">
        {title && <h2 className="font-semibold text-red-800 dark:text-red-100">{title}</h2>}
        <p className="mt-1 text-sm text-red-800 dark:text-red-100">{message}</p>
        {(onRetry || action) && (
          <div className="mt-3 flex flex-wrap items-center gap-3">
            {onRetry && (
              <button
                type="button"
                onClick={onRetry}
                className="rounded bg-red-500 px-4 py-2 text-sm font-bold text-white hover:bg-red-600"
              >
                Retry
              </button>
            )}
            {action}
          </div>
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
