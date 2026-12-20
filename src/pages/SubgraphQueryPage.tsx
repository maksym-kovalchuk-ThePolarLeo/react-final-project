import { useState } from 'react'
import { CytoscapeGraph } from '../components/graph/CytoscapeGraph'
import { ContextMetricsDashboard } from '../components/query/ContextMetricsDashboard'
import { QueryControlBar } from '../components/query/QueryControlBar'
import { SelectedFactsPanel } from '../components/query/SelectedFactsPanel'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import type * as DTO from '../domain/dtos'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useEdgesQuery, useNodesQuery, useSubgraphQueryMutation } from '../queries/useGraphQueries'
import { useAppStore } from '../store/useAppStore'

export function SubgraphQueryPage() {
  useDocumentTitle('Subgraph Query')

  const nodesQuery = useNodesQuery()
  const edgesQuery = useEdgesQuery()
  const subgraphMutation = useSubgraphQueryMutation()

  const theme = useAppStore((state) => state.theme)
  const graphLayout = useAppStore((state) => state.graphLayout)
  const showEdgeLabels = useAppStore((state) => state.showEdgeLabels)

  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)

  if (nodesQuery.isPending || edgesQuery.isPending) {
    return <PageSkeleton />
  }

  if (nodesQuery.isError || edgesQuery.isError) {
    const error = nodesQuery.error ?? edgesQuery.error
    const message = error instanceof Error ? error.message : 'Failed to load knowledge graph.'

    return (
      <ErrorState
        title="Unable to load graph for query"
        message={message}
        onRetry={() => {
          void nodesQuery.refetch()
          void edgesQuery.refetch()
        }}
      />
    )
  }

  const nodes = nodesQuery.data
  const edges = edgesQuery.data
  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const result = subgraphMutation.data

  const handleRunQuery = (payload: DTO.SubgraphQueryRequest) => {
    subgraphMutation.mutate(payload)
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          Subgraph Query
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Run 1-hop or 2-hop subgraph retrieval queries and measure context reduction against the
          full raw baseline.
        </p>
      </div>

      <QueryControlBar
        isRunning={subgraphMutation.isPending}
        hasResult={Boolean(result)}
        onRunQuery={handleRunQuery}
        onClearResult={subgraphMutation.reset}
      />

      {subgraphMutation.isError && (
        <ErrorState
          title="Subgraph query failed"
          message={
            subgraphMutation.error instanceof Error
              ? subgraphMutation.error.message
              : 'Failed to execute subgraph query.'
          }
          onRetry={
            subgraphMutation.variables
              ? () => subgraphMutation.mutate(subgraphMutation.variables!)
              : undefined
          }
        />
      )}

      <div className="space-y-2">
        <CytoscapeGraph
          nodes={nodes}
          edges={edges}
          layout={graphLayout}
          theme={theme}
          showEdgeLabels={showEdgeLabels}
          selectedNodeId={selectedNodeId}
          onSelectNode={setSelectedNodeId}
          seedNodeIds={result?.seedNodeIds}
          highlightedNodeIds={result?.activatedNodeIds}
          highlightedEdgeIds={result?.activatedEdgeIds}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          <div className="flex flex-wrap items-center gap-4">
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border-2 border-amber-500 bg-amber-100 dark:bg-amber-950"
                aria-hidden="true"
              />
              <span>Seed nodes{result ? ` (${result.seedNodeIds.length})` : ''}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full border-2 border-indigo-600 bg-indigo-100 dark:border-indigo-400 dark:bg-indigo-950"
                aria-hidden="true"
              />
              <span>Activated subgraph{result ? ` (${result.activatedNodeIds.length})` : ''}</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span
                className="h-2.5 w-2.5 rounded-full bg-slate-300 opacity-50 dark:bg-slate-600"
                aria-hidden="true"
              />
              <span>Outside context</span>
            </span>
          </div>

          <span>
            {result
              ? `${result.activatedEdgeIds.length} activated relations`
              : 'Run a query or click a preset to highlight a subgraph'}
          </span>
        </div>
      </div>

      {result &&
        (result.seedNodeIds.length === 0 ? (
          <EmptyState
            title="No matching seed nodes"
            description="No entities matched your keywords. Try another term or click one of the example presets above."
          />
        ) : (
          <>
            <ContextMetricsDashboard
              metrics={result.metrics}
              seedCount={result.seedNodeIds.length}
            />
            <SelectedFactsPanel
              facts={result.facts}
              subgraphFactsText={result.subgraphFactsText}
              nodesById={nodesById}
            />
          </>
        ))}
    </div>
  )
}
