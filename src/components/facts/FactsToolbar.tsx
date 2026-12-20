import { memo } from 'react'
import { ChevronDown, RotateCcw, Search } from 'lucide-react'
import type { GraphNode } from '../../domain/entities'

export interface FactsToolbarProps {
  searchQuery: string
  onSearchChange: (value: string) => void
  selectedSource: string
  onSourceChange: (value: string) => void
  selectedNodeId: string
  onNodeChange: (value: string) => void
  sources: string[]
  nodes: GraphNode[]
  onReset: () => void
}

export const FactsToolbar = memo(function FactsToolbar({
  searchQuery,
  onSearchChange,
  selectedSource,
  onSourceChange,
  selectedNodeId,
  onNodeChange,
  sources,
  nodes,
  onReset,
}: FactsToolbarProps) {
  const hasActiveFilters =
    searchQuery.trim().length > 0 || selectedSource.length > 0 || selectedNodeId.length > 0

  return (
    <section
      aria-label="Facts filters"
      className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <div className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="facts-search" className="sr-only">
            Search facts
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="facts-search"
            type="search"
            value={searchQuery}
            onChange={(event) => onSearchChange(event.target.value)}
            placeholder="Search by statement or raw excerpt..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
          />
        </div>

        <div className="relative min-w-[190px]">
          <label htmlFor="facts-source-filter" className="sr-only">
            Filter by source
          </label>
          <select
            id="facts-source-filter"
            aria-label="Filter by source"
            value={selectedSource}
            onChange={(event) => onSourceChange(event.target.value)}
            className="custom-select w-full appearance-none cursor-pointer rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
          >
            <option value="">All sources</option>
            {sources.map((source) => (
              <option key={source} value={source}>
                {source}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        </div>

        <div className="relative min-w-[180px]">
          <label htmlFor="facts-node-filter" className="sr-only">
            Filter by linked node
          </label>
          <select
            id="facts-node-filter"
            aria-label="Filter by linked node"
            value={selectedNodeId}
            onChange={(event) => onNodeChange(event.target.value)}
            className="custom-select w-full appearance-none cursor-pointer rounded-lg border border-slate-200 bg-white py-2 pr-9 pl-3 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700/80 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25"
          >
            <option value="">All linked nodes</option>
            {nodes.map((node) => (
              <option key={node.id} value={node.id}>
                {node.label}
              </option>
            ))}
          </select>
          <ChevronDown
            className="pointer-events-none absolute top-1/2 right-2.5 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
        </div>

        {hasActiveFilters && (
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>
        )}
      </div>
    </section>
  )
})
