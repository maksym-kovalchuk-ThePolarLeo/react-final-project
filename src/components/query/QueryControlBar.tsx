import { type FormEvent } from 'react'
import { Play, RotateCcw, Search, Sparkles } from 'lucide-react'
import type * as DTO from '../../domain/dtos'
import { QUERY_HOPS, type QueryHops } from '../../domain/types'
import { useLocalStorageState } from '../../hooks/useLocalStorageState'
import { cn } from '../../lib/cn'

const QUERY_STORAGE_KEY = 'kg-last-subgraph-query'
const EXAMPLE_PRESETS = ['bm25', 'graphrag', 'hallucination', 'reranker'] as const

const DEFAULT_QUERY: DTO.SubgraphQueryRequest = {
  keywords: 'bm25',
  hops: 1,
}

export interface QueryControlBarProps {
  isRunning: boolean
  hasResult: boolean
  onRunQuery: (payload: DTO.SubgraphQueryRequest) => void
  onClearResult: () => void
}

export function QueryControlBar({
  isRunning,
  hasResult,
  onRunQuery,
  onClearResult,
}: QueryControlBarProps) {
  const [savedQuery, setSavedQuery] = useLocalStorageState<DTO.SubgraphQueryRequest>(
    QUERY_STORAGE_KEY,
    DEFAULT_QUERY,
  )

  const keywords = typeof savedQuery?.keywords === 'string' ? savedQuery.keywords : ''
  const hops: QueryHops = QUERY_HOPS.includes(savedQuery?.hops) ? savedQuery.hops : 1

  const updateKeywords = (nextKeywords: string) => {
    setSavedQuery({ keywords: nextKeywords, hops })
  }

  const updateHops = (nextHops: QueryHops) => {
    setSavedQuery({ keywords, hops: nextHops })
  }

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const trimmed = keywords.trim()
    if (!trimmed) return
    onRunQuery({ keywords: trimmed, hops })
  }

  const handlePresetClick = (preset: string) => {
    setSavedQuery({ keywords: preset, hops })
    onRunQuery({ keywords: preset, hops })
  }

  return (
    <section
      aria-label="Subgraph query controls"
      className="space-y-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
    >
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <label htmlFor="subgraph-keywords" className="sr-only">
            Query keywords
          </label>
          <Search
            className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
            aria-hidden="true"
          />
          <input
            id="subgraph-keywords"
            type="search"
            value={keywords}
            onChange={(event) => updateKeywords(event.target.value)}
            placeholder="Enter keywords (e.g. bm25, hallucination, reranker)..."
            className="w-full rounded-lg border border-slate-200 bg-slate-50 py-2 pr-3 pl-9 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-indigo-400 dark:focus:bg-slate-900"
          />
        </div>

        <div
          role="group"
          aria-label="Subgraph hop depth"
          className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5 dark:border-slate-700 dark:bg-slate-800"
        >
          {QUERY_HOPS.map((hopOption) => {
            const active = hops === hopOption
            return (
              <button
                key={hopOption}
                type="button"
                aria-pressed={active}
                onClick={() => updateHops(hopOption)}
                className={cn(
                  'rounded-md px-3 py-1.5 text-xs font-semibold transition-colors',
                  active
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-slate-100',
                )}
              >
                {hopOption} {hopOption === 1 ? 'hop' : 'hops'}
              </button>
            )
          })}
        </div>

        <button
          type="submit"
          disabled={isRunning || keywords.trim().length === 0}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Play className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{isRunning ? 'Running...' : 'Run Query'}</span>
        </button>

        {hasResult && (
          <button
            type="button"
            onClick={onClearResult}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Clear</span>
          </button>
        )}
      </form>

      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          <Sparkles
            className="h-3.5 w-3.5 text-indigo-500 dark:text-indigo-400"
            aria-hidden="true"
          />
          <span>Presets:</span>
        </span>
        {EXAMPLE_PRESETS.map((preset) => (
          <button
            key={preset}
            type="button"
            disabled={isRunning}
            onClick={() => handlePresetClick(preset)}
            className={cn(
              'rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60',
              keywords.trim().toLowerCase() === preset
                ? 'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200'
                : 'border-slate-200 bg-slate-50 text-slate-600 hover:border-indigo-300 hover:bg-indigo-50/50 hover:text-indigo-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-indigo-700 dark:hover:text-indigo-200',
            )}
          >
            {preset}
          </button>
        ))}
      </div>
    </section>
  )
}
