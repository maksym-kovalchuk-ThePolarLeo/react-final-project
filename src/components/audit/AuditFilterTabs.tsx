import type { AuditStatus } from '../../domain/types'
import { cn } from '../../lib/cn'

export type AuditStatusFilter = 'all' | AuditStatus
export type AuditStatusCounts = Record<AuditStatusFilter, number>

const STATUS_TABS: readonly { value: AuditStatusFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'dismissed', label: 'Dismissed' },
]

export interface AuditFilterTabsProps {
  selectedStatus: AuditStatusFilter
  counts: AuditStatusCounts
  onChange: (status: AuditStatusFilter) => void
}

export function AuditFilterTabs({ selectedStatus, counts, onChange }: AuditFilterTabsProps) {
  return (
    <div
      role="group"
      aria-label="Filter audit proposals by status"
      className="flex flex-wrap items-center gap-2"
    >
      {STATUS_TABS.map((tab) => {
        const isSelected = selectedStatus === tab.value

        return (
          <button
            key={tab.value}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onChange(tab.value)}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors',
              isSelected
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100',
            )}
          >
            <span>
              {tab.label} ({counts[tab.value]})
            </span>
          </button>
        )
      })}
    </div>
  )
}
