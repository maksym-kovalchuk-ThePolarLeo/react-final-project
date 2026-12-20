import { FileText, GitFork, Network, TrendingDown } from 'lucide-react'
import type * as DTO from '../../domain/dtos'

export interface ContextMetricsDashboardProps {
  metrics: DTO.ContextComparisonMetrics
  seedCount: number
}

export function ContextMetricsDashboard({ metrics, seedCount }: ContextMetricsDashboardProps) {
  const subgraphWidthPercent =
    metrics.rawBaselineChars > 0
      ? Math.min(100, Math.round((metrics.subgraphChars / metrics.rawBaselineChars) * 100))
      : 0

  return (
    <section aria-label="Context comparison metrics" className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {/* Context Reduction Hero KPI */}
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-4 dark:border-emerald-800 dark:bg-emerald-950/40">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wide text-emerald-700 uppercase dark:text-emerald-300">
            <span>Context Reduction</span>
            <TrendingDown className="h-4 w-4" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-800 dark:text-emerald-200">
            {metrics.contextReductionPercent.toFixed(1)}%
          </p>
          <p className="mt-1 text-xs text-emerald-700/90 dark:text-emerald-300/80">
            Saved ~{Math.max(0, metrics.rawBaselineTokens - metrics.subgraphTokens)} tokens vs raw
            baseline
          </p>
        </div>

        {/* Subgraph Nodes */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            <span>Subgraph Nodes</span>
            <Network className="h-4 w-4 text-indigo-500 dark:text-indigo-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.subgraphNodes}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              {' '}
              / {metrics.totalNodes}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-indigo-500"
              style={{ width: `${Math.min(100, metrics.nodesPercent)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {metrics.nodesPercent.toFixed(1)}% of graph · {seedCount} seed
          </p>
        </div>

        {/* Subgraph Edges */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            <span>Subgraph Edges</span>
            <GitFork className="h-4 w-4 text-sky-500 dark:text-sky-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.subgraphEdges}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              {' '}
              / {metrics.totalEdges}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-sky-500"
              style={{ width: `${Math.min(100, metrics.edgesPercent)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {metrics.edgesPercent.toFixed(1)}% of all relations
          </p>
        </div>

        {/* Selected Facts */}
        <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            <span>Selected Facts</span>
            <FileText className="h-4 w-4 text-amber-500 dark:text-amber-400" aria-hidden="true" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900 dark:text-slate-100">
            {metrics.selectedFacts}
            <span className="text-sm font-normal text-slate-500 dark:text-slate-400">
              {' '}
              / {metrics.totalFacts}
            </span>
          </p>
          <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-full rounded-full bg-amber-500"
              style={{ width: `${Math.min(100, metrics.factsPercent)}%` }}
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500 dark:text-slate-400">
            {metrics.factsPercent.toFixed(1)}% of registry
          </p>
        </div>
      </div>

      {/* Subgraph Facts Context vs Raw Baseline Context */}
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Context Volume: Subgraph Facts vs Raw Baseline
          </h2>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            Token estimate: ceil(chars / 4)
          </span>
        </div>

        <div className="space-y-3">
          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-indigo-700 dark:text-indigo-300">
                Subgraph Facts Context
              </span>
              <span className="font-mono text-slate-700 dark:text-slate-200">
                {metrics.subgraphChars.toLocaleString()} chars · ~
                {metrics.subgraphTokens.toLocaleString()} tokens
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all dark:bg-indigo-400"
                style={{ width: `${subgraphWidthPercent}%` }}
              />
            </div>
          </div>

          <div>
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-slate-600 dark:text-slate-300">
                Raw Baseline Context (all unique excerpts)
              </span>
              <span className="font-mono text-slate-600 dark:text-slate-400">
                {metrics.rawBaselineChars.toLocaleString()} chars · ~
                {metrics.rawBaselineTokens.toLocaleString()} tokens
              </span>
            </div>
            <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
              <div
                className="h-full rounded-full bg-slate-400 dark:bg-slate-600"
                style={{ width: metrics.rawBaselineChars > 0 ? '100%' : '0%' }}
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
