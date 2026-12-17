import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import type { ToastItem, ToastType } from '../../store/notificationsSlice'
import { useAppStore } from '../../store/useAppStore'

const AUTO_DISMISS_MS = 4000

const TOAST_STYLES: Record<ToastType, string> = {
  success:
    'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-800 dark:bg-emerald-950/90 dark:text-emerald-100',
  error:
    'border-rose-200 bg-rose-50 text-rose-900 dark:border-rose-800 dark:bg-rose-950/90 dark:text-rose-100',
  info: 'border-sky-200 bg-sky-50 text-sky-900 dark:border-sky-800 dark:bg-sky-950/90 dark:text-sky-100',
}

const TOAST_ICON_STYLES: Record<ToastType, string> = {
  success: 'text-emerald-600 dark:text-emerald-400',
  error: 'text-rose-600 dark:text-rose-400',
  info: 'text-sky-600 dark:text-sky-400',
}

function ToastIcon({ type }: { type: ToastType }) {
  const className = cn('mt-0.5 h-4 w-4 shrink-0', TOAST_ICON_STYLES[type])

  if (type === 'success') {
    return <CheckCircle2 className={className} aria-hidden="true" />
  }
  if (type === 'error') {
    return <AlertCircle className={className} aria-hidden="true" />
  }
  return <Info className={className} aria-hidden="true" />
}

interface ToastItemCardProps {
  toast: ToastItem
  onDismiss: (id: string) => void
}

function ToastItemCard({ toast, onDismiss }: ToastItemCardProps) {
  useEffect(() => {
    const timerId = setTimeout(() => {
      onDismiss(toast.id)
    }, AUTO_DISMISS_MS)

    return () => {
      clearTimeout(timerId)
    }
  }, [toast.id, onDismiss])

  return (
    <div
      role={toast.type === 'error' ? 'alert' : 'status'}
      className={cn(
        'flex w-80 max-w-[calc(100vw-2rem)] items-start gap-3 rounded-lg border p-3.5 shadow-lg backdrop-blur-sm',
        TOAST_STYLES[toast.type],
      )}
    >
      <ToastIcon type={toast.type} />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold">{toast.title}</p>
        {toast.message && <p className="mt-0.5 text-xs opacity-90">{toast.message}</p>}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(toast.id)}
        aria-label="Dismiss notification"
        className="rounded p-1 opacity-70 transition-opacity hover:opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-current"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </button>
    </div>
  )
}

export function ToastContainer() {
  const toasts = useAppStore((state) => state.toasts)
  const dismissToast = useAppStore((state) => state.dismissToast)

  return (
    <div aria-live="polite" className="fixed right-4 bottom-4 z-50 flex flex-col gap-2">
      {toasts.map((toast) => (
        <ToastItemCard key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  )
}
