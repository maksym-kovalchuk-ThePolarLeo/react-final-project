import { createContext, useContext, useId, type ReactNode } from 'react'
import { ChevronDown, ChevronRight, X } from 'lucide-react'
import { cn } from '../../lib/cn'
import { useToggle } from '../../hooks/useToggle'

interface InspectorContextValue {
  titleId: string
  onClose?: () => void
}

const InspectorContext = createContext<InspectorContextValue | null>(null)

function useInspectorContext() {
  const ctx = useContext(InspectorContext)
  if (!ctx) {
    throw new Error('Inspector subcomponents must be used within <Inspector>')
  }
  return ctx
}

interface InspectorRootProps {
  children: ReactNode
  onClose?: () => void
  className?: string
}

export function Inspector({ children, onClose, className }: InspectorRootProps) {
  const titleId = useId()

  return (
    <InspectorContext value={{ titleId, onClose }}>
      <aside
        aria-labelledby={titleId}
        className={cn(
          'flex flex-col rounded-xl border border-slate-200 bg-white shadow-xs dark:border-slate-800 dark:bg-slate-900',
          className,
        )}
      >
        {children}
      </aside>
    </InspectorContext>
  )
}

interface InspectorHeaderProps {
  title: string
  subtitle?: string
  badge?: ReactNode
}

function InspectorHeader({ title, subtitle, badge }: InspectorHeaderProps) {
  const { titleId, onClose } = useInspectorContext()

  return (
    <div className="flex items-center justify-between gap-2 border-b border-slate-200 px-4 py-2 dark:border-slate-800">
      <div className="min-w-0 space-y-1">
        <h2 id={titleId} className="text-sm font-medium text-slate-900 dark:text-slate-50">
          {title}
        </h2>
        {badge && <div className="flex items-center gap-2">{badge}</div>}
        {subtitle && <p className="text-sm text-slate-600 dark:text-slate-400">{subtitle}</p>}
      </div>
      {onClose && (
        <button
          type="button"
          aria-label="Close inspector"
          onClick={onClose}
          className="text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-300"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}

interface InspectorBodyProps {
  children: ReactNode
  className?: string
}

function InspectorBody({ children, className }: InspectorBodyProps) {
  return (
    <div className={cn('flex flex-1 flex-col space-y-4 overflow-y-auto p-4', className)}>
      {children}
    </div>
  )
}

interface InspectorSectionProps {
  title: string
  children: ReactNode
  collapsible?: boolean
  defaultOpen?: boolean
}

function InspectorSection({
  title,
  children,
  collapsible = false,
  defaultOpen = true,
}: InspectorSectionProps) {
  const { value: isOpen, toggle } = useToggle(defaultOpen)

  return (
    <section className="space-y-2">
      {collapsible ? (
        <button
          type="button"
          aria-expanded={isOpen}
          onClick={toggle}
          className="flex w-full items-center justify-between text-left text-xs font-semibold tracking-wide text-slate-500 uppercase hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
        >
          <span>{title}</span>
          {isOpen ? (
            <ChevronDown className="h-4 w-4" aria-hidden="true" />
          ) : (
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      ) : (
        <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
          {title}
        </h3>
      )}

      {(!collapsible || isOpen) && <div>{children}</div>}
    </section>
  )
}

interface InspectorActionsProps {
  children: ReactNode
  className?: string
}

function InspectorActions({ children, className }: InspectorActionsProps) {
  return (
    <div
      className={cn(
        'flex flex-wrap items-center gap-2 border-t border-slate-200 p-4 dark:border-slate-800',
        className,
      )}
    >
      {children}
    </div>
  )
}

Inspector.Header = InspectorHeader
Inspector.Body = InspectorBody
Inspector.Section = InspectorSection
Inspector.Actions = InspectorActions
