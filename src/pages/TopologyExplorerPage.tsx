import { useState } from 'react'
import { Plus, RotateCcw } from 'lucide-react'
import { CreateNodePanel } from '../components/explorer/CreateNodePanel'
import { NodeDirectory } from '../components/explorer/NodeDirectory'
import { NodeInspectorPanel } from '../components/explorer/NodeInspectorPanel'
import { TopologyToolbar } from '../components/explorer/TopologyToolbar'
import { CytoscapeGraph } from '../components/graph/CytoscapeGraph'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToggle } from '../hooks/useToggle'
import { useEdgesQuery, useNodesQuery } from '../queries/useGraphQueries'
import { useAppStore } from '../store/useAppStore'

export function TopologyExplorerPage() {
  useDocumentTitle('Topology Explorer')

  const nodesQuery = useNodesQuery()
  const edgesQuery = useEdgesQuery()

  const theme = useAppStore((state) => state.theme)
  const graphLayout = useAppStore((state) => state.graphLayout)
  const showEdgeLabels = useAppStore((state) => state.showEdgeLabels)
  const selectedCategories = useAppStore((state) => state.selectedCategories)
  const resetCategoryFilters = useAppStore((state) => state.resetCategoryFilters)

  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebouncedValue(searchQuery, 200)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const newNodeToggle = useToggle(false)

  if (nodesQuery.isPending || edgesQuery.isPending) {
    return <PageSkeleton />
  }

  if (nodesQuery.isError || edgesQuery.isError) {
    const error = nodesQuery.error ?? edgesQuery.error
    const message = error instanceof Error ? error.message : 'Failed to load knowledge graph.'

    return (
      <ErrorState
        title="Unable to load topology"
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

  const normalizedSearch = debouncedSearch.trim().toLowerCase()
  const filteredNodes = nodes.filter((node) => {
    const matchesCategory =
      selectedCategories.length === 0 || selectedCategories.includes(node.category)

    if (!matchesCategory) return false
    if (!normalizedSearch) return true

    return (
      node.label.toLowerCase().includes(normalizedSearch) ||
      node.description.toLowerCase().includes(normalizedSearch) ||
      node.aliases.some((alias) => alias.toLowerCase().includes(normalizedSearch))
    )
  })

  const filteredNodeIds = new Set(filteredNodes.map((node) => node.id))
  const visibleEdges = edges.filter(
    (edge) => filteredNodeIds.has(edge.source) && filteredNodeIds.has(edge.target),
  )

  const nodesById = new Map(nodes.map((node) => [node.id, node]))
  const selectedNode = selectedNodeId ? (nodesById.get(selectedNodeId) ?? null) : null
  const hoveredNode = hoveredNodeId ? (nodesById.get(hoveredNodeId) ?? null) : null

  const handleResetFilters = () => {
    resetCategoryFilters()
    setSearchQuery('')
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
            Topology Explorer
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Explore entities, relations, and structural neighborhoods across the knowledge graph.
          </p>
        </div>

        <button
          type="button"
          aria-expanded={newNodeToggle.value}
          onClick={newNodeToggle.toggle}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Node</span>
        </button>
      </div>

      {newNodeToggle.value && (
        <CreateNodePanel
          onCreated={(nodeId) => {
            newNodeToggle.setFalse()
            setSelectedNodeId(nodeId)
          }}
          onCancel={newNodeToggle.setFalse}
        />
      )}

      <TopologyToolbar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onResetFilters={handleResetFilters}
      />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="min-w-0 space-y-4">
          {filteredNodes.length === 0 ? (
            <EmptyState
              title="No matching nodes"
              description="No entities match your current search or category filters."
              action={
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                >
                  <RotateCcw className="h-4 w-4" aria-hidden="true" />
                  Reset filters
                </button>
              }
            />
          ) : (
            <>
              <CytoscapeGraph
                nodes={filteredNodes}
                edges={edges}
                layout={graphLayout}
                theme={theme}
                showEdgeLabels={showEdgeLabels}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
                onHoverNode={setHoveredNodeId}
              />

              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                <span>
                  Showing{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {filteredNodes.length}
                  </strong>{' '}
                  of {nodes.length} nodes ·{' '}
                  <strong className="text-slate-900 dark:text-slate-100">
                    {visibleEdges.length}
                  </strong>{' '}
                  relations
                </span>
                <span aria-live="polite" className="truncate font-medium">
                  {hoveredNode ? `Hovering: ${hoveredNode.label}` : 'Click a node to inspect'}
                </span>
              </div>

              <NodeDirectory
                nodes={filteredNodes}
                edges={edges}
                selectedNodeId={selectedNodeId}
                onSelectNode={setSelectedNodeId}
              />
            </>
          )}
        </div>

        <div className="min-w-0">
          <NodeInspectorPanel
            selectedNode={selectedNode}
            nodesById={nodesById}
            edges={edges}
            onSelectNode={setSelectedNodeId}
            onClose={() => setSelectedNodeId(null)}
          />
        </div>
      </div>
    </div>
  )
}
