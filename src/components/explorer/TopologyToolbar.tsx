import { memo } from 'react'
import { ChevronDown, RotateCcw, Search, Tag } from 'lucide-react'
import { NODE_CATEGORIES } from '../../domain/types'
import { cn } from '../../lib/cn'
import { GRAPH_LAYOUTS, type GraphLayout } from '../../store/uiSlice'
import { useAppStore } from '../../store/useAppStore'
import { CATEGORY_META } from '../graph/categoryMeta'

const LAYOUT_LABELS: Record<GraphLayout, string> = {
  cose: 'Force-directed (COSE)',
  breadthfirst: 'Hierarchy (Breadthfirst)',
  circle: 'Circle',
  grid: 'Grid',
  concentric: 'Concentric',
}

export interface TopologyToolbarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  onResetFilters: () => void
}

export const TopologyToolbar = memo(function TopologyToolbar({
  searchQuery,
  onSearchChange,
  onResetFilters,
}: TopologyToolbarProps) {
  const graphLayout = useAppStore((state) => state.graphLayout)
  const setGraphLayout = useAppStore((state) => state.setGraphLayout)
  const showEdgeLabels = useAppStore((state) => state.showEdgeLabels)
  const toggleEdgeLabels = useAppStore((state) => state.toggleEdgeLabels)
  const selectedCategories = useAppStore((state) => state.selectedCategories)
  const toggleCategoryFilter = useAppStore((state) => state.toggleCategoryFilter)

  const hasActiveFilters = selectedCategories.length > 0 || searchQuery.trim().length > 0

  return (
    <section
      aria-label="Graph filters and controls"
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="explorer-search" className="sr-only">
            Search nodes
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="explorer-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search nodes by name, description, or alias..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <label htmlFor="graph-layout-select" className="sr-only">
              Graph layout
            </label>
            <select
              id="graph-layout-select"
              aria-label="Graph layout"
              value={graphLayout}
              onChange={(event) => setGraphLayout(event.target.value as GraphLayout)}
              className="custom-select appearance-none cursor-pointer rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
            >
              {GRAPH_LAYOUTS.map((layoutOption) => (
                <option key={layoutOption} value={layoutOption}>
                  {LAYOUT_LABELS[layoutOption]}
                </option>
              ))}
            </select>
            <ChevronDown
              className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-400 dark:text-slate-400"
              aria-hidden="true"
            />
          </div>

          <button
            type="button"
            aria-pressed={showEdgeLabels}
            onClick={toggleEdgeLabels}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition-colors',
              showEdgeLabels
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
            )}
          >
            <Tag className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Edge labels</span>
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {NODE_CATEGORIES.map((category) => {
          const meta = CATEGORY_META[category]
          const isSelected = selectedCategories.includes(category)

          return (
            <button
              key={category}
              type="button"
              aria-pressed={isSelected}
              onClick={() => toggleCategoryFilter(category)}
              className={cn(
                'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-colors',
                isSelected
                  ? meta.badgeClass
                  : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700',
              )}
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: meta.hex }}
                aria-hidden="true"
              />
              <span>{meta.label}</span>
            </button>
          )
        })}

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3 w-3" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  )
})
