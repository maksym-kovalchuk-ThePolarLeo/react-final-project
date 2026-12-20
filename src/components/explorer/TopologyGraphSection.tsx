import { memo, useState } from 'react'
import type { GraphEdge, GraphNode } from '../../domain/entities'
import type { GraphLayout, ThemeMode } from '../../store/uiSlice'
import { CytoscapeGraph } from '../graph/CytoscapeGraph'

export interface TopologyGraphSectionProps {
  filteredNodes: GraphNode[]
  totalNodesCount: number
  edges: GraphEdge[]
  visibleEdgesCount: number
  nodesById: Map<string, GraphNode>
  layout: GraphLayout
  theme: ThemeMode
  showEdgeLabels: boolean
  selectedNodeId: string | null
  onSelectNode: (nodeId: string | null) => void
}

export const TopologyGraphSection = memo(function TopologyGraphSection({
  filteredNodes,
  totalNodesCount,
  edges,
  visibleEdgesCount,
  nodesById,
  layout,
  theme,
  showEdgeLabels,
  selectedNodeId,
  onSelectNode,
}: TopologyGraphSectionProps) {
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null)
  const hoveredNode = hoveredNodeId ? (nodesById.get(hoveredNodeId) ?? null) : null

  return (
    <>
      <CytoscapeGraph
        nodes={filteredNodes}
        edges={edges}
        layout={layout}
        theme={theme}
        showEdgeLabels={showEdgeLabels}
        selectedNodeId={selectedNodeId}
        onSelectNode={onSelectNode}
        onHoverNode={setHoveredNodeId}
      />

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-3.5 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <span>
          Showing{' '}
          <strong className="text-slate-900 dark:text-slate-100">{filteredNodes.length}</strong> of{' '}
          {totalNodesCount} nodes ·{' '}
          <strong className="text-slate-900 dark:text-slate-100">{visibleEdgesCount}</strong>{' '}
          relations
        </span>
        <span aria-live="polite" className="truncate font-medium">
          {hoveredNode ? `Hovering: ${hoveredNode.label}` : 'Click a node to inspect'}
        </span>
      </div>
    </>
  )
})
