import { useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  ExternalLink,
  Pin,
  PinOff,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Tag,
} from 'lucide-react'
import { Link } from 'react-router'
import { CATEGORY_META } from '../components/graph/categoryMeta'
import { CytoscapeGraph } from '../components/graph/CytoscapeGraph'
import { Inspector } from '../components/inspector/Inspector'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import type * as DTO from '../domain/dtos'
import { NODE_CATEGORIES } from '../domain/types'
import { NodeForm } from '../forms/NodeForm'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useToggle } from '../hooks/useToggle'
import { cn } from '../lib/cn'
import { useCreateNodeMutation, useEdgesQuery, useNodesQuery } from '../queries/useGraphQueries'
import { GRAPH_LAYOUTS, type GraphLayout } from '../store/uiSlice'
import { useAppStore } from '../store/useAppStore'

const LAYOUT_LABELS: Record<GraphLayout, string> = {
  cose: 'Force-directed (COSE)',
  breadthfirst: 'Hierarchy (Breadthfirst)',
  circle: 'Circle',
  grid: 'Grid',
  concentric: 'Concentric',
}

export function TopologyExplorerPage() {
  useDocumentTitle('Topology Explorer')

  const nodesQuery = useNodesQuery()
  const edgesQuery = useEdgesQuery()
  const createNodeMutation = useCreateNodeMutation()

  const theme = useAppStore((state) => state.theme)
  const graphLayout = useAppStore((state) => state.graphLayout)
  const setGraphLayout = useAppStore((state) => state.setGraphLayout)
  const showEdgeLabels = useAppStore((state) => state.showEdgeLabels)
  const toggleEdgeLabels = useAppStore((state) => state.toggleEdgeLabels)
  const selectedCategories = useAppStore((state) => state.selectedCategories)
  const toggleCategoryFilter = useAppStore((state) => state.toggleCategoryFilter)
  const resetCategoryFilters = useAppStore((state) => state.resetCategoryFilters)
  const pinnedNodeIds = useAppStore((state) => state.pinnedNodeIds)
  const togglePinNode = useAppStore((state) => state.togglePinNode)
  const addToast = useAppStore((state) => state.addToast)

  const [searchQuery, setSearchQuery] = useState('')
  const debouncedSearch = useDebouncedValue(searchQuery, 200)
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null)
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const newNodeToggle = useToggle(false)
  const [createNodeError, setCreateNodeError] = useState<string | null>(null)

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
  const pinnedNodes = pinnedNodeIds
    .map((id) => nodesById.get(id))
    .filter((node) => node !== undefined)

  const connectedEdges = selectedNode
    ? edges.filter((edge) => edge.source === selectedNode.id || edge.target === selectedNode.id)
    : []

  const hasActiveFilters = selectedCategories.length > 0 || searchQuery.trim().length > 0

  const handleResetFilters = () => {
    resetCategoryFilters()
    setSearchQuery('')
  }

  const handleTogglePin = (nodeId: string, label: string) => {
    const wasPinned = pinnedNodeIds.includes(nodeId)
    togglePinNode(nodeId)
    addToast({
      type: 'info',
      title: wasPinned ? `Unpinned "${label}"` : `Pinned "${label}"`,
      message: wasPinned ? 'Removed from pinned context.' : 'Added to pinned context.',
    })
  }

  const handleCreateNode = async (input: DTO.CreateNodeInput) => {
    setCreateNodeError(null)
    try {
      const created = await createNodeMutation.mutateAsync(input)
      newNodeToggle.setFalse()
      setSelectedNodeId(created.id)
      addToast({
        type: 'success',
        title: `Created "${created.label}"`,
        message: 'New entity added to the knowledge graph.',
      })
    } catch (error) {
      setCreateNodeError(error instanceof Error ? error.message : 'Failed to create node.')
    }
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
          onClick={() => {
            setCreateNodeError(null)
            newNodeToggle.toggle()
          }}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>New Node</span>
        </button>
      </div>

      {newNodeToggle.value && (
        <section
          aria-label="Create new node"
          className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
        >
          <h2 className="mb-4 text-base font-semibold text-slate-900 dark:text-slate-100">
            Create New Node
          </h2>
          <NodeForm
            onSubmit={handleCreateNode}
            isSubmitting={createNodeMutation.isPending}
            serverError={createNodeError}
            submitLabel="Create Node"
            onCancel={() => {
              setCreateNodeError(null)
              newNodeToggle.setFalse()
            }}
          />
        </section>
      )}

      {/* Filter & Graph Controls Toolbar */}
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
              onChange={(event) => setSearchQuery(event.target.value)}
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
              onClick={handleResetFilters}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-3 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            >
              <RotateCcw className="h-3 w-3" aria-hidden="true" />
              <span>Reset</span>
            </button>
          )}
        </div>
      </section>

      {/* Main Two-Column Workspace */}
      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        {/* Left Column: Graph + Status Bar + Accessible Node List */}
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

              {/* Compact Status Bar */}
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

              {/* Keyboard-Accessible Node Directory */}
              <section
                aria-label="Visible graph nodes"
                className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="mb-3 text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
                  Nodes ({filteredNodes.length})
                </h2>
                <ul className="grid gap-2 sm:grid-cols-2">
                  {filteredNodes.map((node) => {
                    const meta = CATEGORY_META[node.category]
                    const connectionCount = edges.filter(
                      (edge) => edge.source === node.id || edge.target === node.id,
                    ).length
                    const isSelected = selectedNodeId === node.id
                    const isPinned = pinnedNodeIds.includes(node.id)

                    return (
                      <li key={node.id}>
                        <button
                          type="button"
                          onClick={() => setSelectedNodeId(node.id)}
                          aria-pressed={isSelected}
                          className={cn(
                            'flex w-full items-center justify-between gap-2 rounded-lg border px-3 py-2.5 text-left transition-colors',
                            isSelected
                              ? 'border-indigo-500 bg-indigo-50/70 ring-1 ring-indigo-500 dark:border-indigo-400 dark:bg-indigo-950/50 dark:ring-indigo-400'
                              : 'border-slate-200 bg-slate-50/50 hover:border-slate-300 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-800/40 dark:hover:border-slate-700 dark:hover:bg-slate-800',
                          )}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className="truncate text-sm font-medium text-slate-900 dark:text-slate-100">
                                {node.label}
                              </span>
                              {isPinned && (
                                <Pin
                                  className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                                  aria-hidden="true"
                                />
                              )}
                            </div>
                            <div className="mt-1 flex items-center gap-2">
                              <span
                                className={cn(
                                  'inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium',
                                  meta.badgeClass,
                                )}
                              >
                                {meta.label}
                              </span>
                              <span className="text-xs text-slate-500 dark:text-slate-400">
                                {connectionCount} {connectionCount === 1 ? 'link' : 'links'}
                              </span>
                            </div>
                          </div>
                        </button>
                      </li>
                    )
                  })}
                </ul>
              </section>
            </>
          )}
        </div>

        {/* Right Column: Compound Inspector */}
        <div className="min-w-0">
          {selectedNode ? (
            <Inspector onClose={() => setSelectedNodeId(null)} className="lg:sticky lg:top-20">
              <Inspector.Header
                title={selectedNode.label}
                badge={
                  <span
                    className={cn(
                      'inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-xs font-medium',
                      CATEGORY_META[selectedNode.category].badgeClass,
                    )}
                  >
                    <span
                      className="h-1.5 w-1.5 rounded-full"
                      style={{ backgroundColor: CATEGORY_META[selectedNode.category].hex }}
                      aria-hidden="true"
                    />
                    {CATEGORY_META[selectedNode.category].label}
                  </span>
                }
              />

              <Inspector.Body>
                <Inspector.Section title="Description">
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                    {selectedNode.description}
                  </p>
                </Inspector.Section>

                <Inspector.Section title="Aliases" collapsible>
                  {selectedNode.aliases.length > 0 ? (
                    <div className="flex flex-wrap gap-1.5">
                      {selectedNode.aliases.map((alias) => (
                        <span
                          key={alias}
                          className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
                        >
                          {alias}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      No aliases recorded.
                    </p>
                  )}
                </Inspector.Section>

                <Inspector.Section title={`Connections (${connectedEdges.length})`} collapsible>
                  {connectedEdges.length > 0 ? (
                    <ul className="space-y-1.5">
                      {connectedEdges.map((edge) => {
                        const isOutgoing = edge.source === selectedNode.id
                        const neighborId = isOutgoing ? edge.target : edge.source
                        const neighbor = nodesById.get(neighborId)

                        if (!neighbor) return null

                        return (
                          <li key={edge.id}>
                            <button
                              type="button"
                              onClick={() => setSelectedNodeId(neighbor.id)}
                              className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                            >
                              <span className="flex min-w-0 items-center gap-1.5">
                                {isOutgoing ? (
                                  <ArrowRight
                                    className="h-3.5 w-3.5 shrink-0 text-indigo-500"
                                    aria-hidden="true"
                                  />
                                ) : (
                                  <ArrowLeft
                                    className="h-3.5 w-3.5 shrink-0 text-emerald-500"
                                    aria-hidden="true"
                                  />
                                )}
                                <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                                  {neighbor.label}
                                </span>
                              </span>
                              <span className="shrink-0 rounded bg-slate-200/80 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-slate-700 dark:bg-slate-700 dark:text-slate-200">
                                {edge.relation}
                              </span>
                            </button>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      This node has no connections yet.
                    </p>
                  )}
                </Inspector.Section>
              </Inspector.Body>

              <Inspector.Actions>
                <button
                  type="button"
                  onClick={() => handleTogglePin(selectedNode.id, selectedNode.label)}
                  className={cn(
                    'inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors',
                    pinnedNodeIds.includes(selectedNode.id)
                      ? 'border-indigo-200 bg-indigo-50 text-indigo-700 hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200 dark:hover:bg-indigo-900/70'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700',
                  )}
                >
                  {pinnedNodeIds.includes(selectedNode.id) ? (
                    <>
                      <PinOff className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Unpin</span>
                    </>
                  ) : (
                    <>
                      <Pin className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Pin</span>
                    </>
                  )}
                </button>

                <Link
                  to={`/nodes/${selectedNode.id}`}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
                >
                  <span>Open Details</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </Link>
              </Inspector.Actions>
            </Inspector>
          ) : (
            <Inspector className="lg:sticky lg:top-20">
              <Inspector.Header
                title="Node Inspector"
                subtitle="Select a node on the canvas or from the list to inspect its details and links."
              />

              <Inspector.Body>
                <div className="flex flex-col items-center rounded-lg border border-dashed border-slate-200 bg-slate-50/70 px-4 py-6 text-center dark:border-slate-700 dark:bg-slate-800/40">
                  <Sparkles
                    className="mb-2 h-5 w-5 text-indigo-500 dark:text-indigo-400"
                    aria-hidden="true"
                  />
                  <p className="text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                    Click any entity in the graph or choose one from the keyboard-accessible node
                    list to inspect aliases, neighbors, and pin items to your working context.
                  </p>
                </div>

                {pinnedNodes.length > 0 && (
                  <Inspector.Section title={`Pinned Nodes (${pinnedNodes.length})`}>
                    <ul className="space-y-1.5">
                      {pinnedNodes.map((node) => (
                        <li key={node.id}>
                          <button
                            type="button"
                            onClick={() => setSelectedNodeId(node.id)}
                            className="flex w-full items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50/70 px-2.5 py-2 text-left text-xs transition-colors hover:border-indigo-300 hover:bg-indigo-50/50 dark:border-slate-800 dark:bg-slate-800/50 dark:hover:border-indigo-700 dark:hover:bg-indigo-950/40"
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              <Pin
                                className="h-3.5 w-3.5 shrink-0 text-indigo-600 dark:text-indigo-400"
                                aria-hidden="true"
                              />
                              <span className="truncate font-medium text-slate-800 dark:text-slate-200">
                                {node.label}
                              </span>
                            </span>
                            <span
                              className={cn(
                                'shrink-0 rounded-full border px-2 py-0.5 text-[10px] font-medium',
                                CATEGORY_META[node.category].badgeClass,
                              )}
                            >
                              {CATEGORY_META[node.category].label}
                            </span>
                          </button>
                        </li>
                      ))}
                    </ul>
                  </Inspector.Section>
                )}
              </Inspector.Body>
            </Inspector>
          )}
        </div>
      </div>
    </div>
  )
}
