import { memo, useEffect, useRef } from 'react'
import cytoscape, {
  type Core,
  type ElementDefinition,
  type LayoutOptions,
  type StylesheetCSS,
} from 'cytoscape'
import { Maximize2, ZoomIn, ZoomOut } from 'lucide-react'
import type { GraphEdge, GraphNode } from '../../domain/entities'
import { cn } from '../../lib/cn'
import type { GraphLayout, ThemeMode } from '../../store/uiSlice'
import { CATEGORY_META } from './categoryMeta'

export interface CytoscapeGraphProps {
  nodes: GraphNode[]
  edges: GraphEdge[]
  layout: GraphLayout
  theme: ThemeMode
  showEdgeLabels?: boolean
  selectedNodeId?: string | null
  onSelectNode?: (nodeId: string | null) => void
  onHoverNode?: (nodeId: string | null) => void
  /** Режим підсвічування підграфа (для /query) */
  seedNodeIds?: string[]
  highlightedNodeIds?: string[]
  highlightedEdgeIds?: string[]
  className?: string
}

const FIT_PADDING = 32
const ZOOM_STEP = 1.25

function getLayoutOptions(layout: GraphLayout): LayoutOptions {
  switch (layout) {
    case 'cose':
      return {
        name: 'cose',
        animate: false,
        padding: FIT_PADDING,
        nodeRepulsion: () => 8000,
        idealEdgeLength: () => 110,
      }
    case 'breadthfirst':
      return {
        name: 'breadthfirst',
        directed: true,
        animate: false,
        padding: FIT_PADDING,
        spacingFactor: 1.35,
      }
    case 'circle':
      return {
        name: 'circle',
        animate: false,
        padding: FIT_PADDING,
      }
    case 'grid':
      return {
        name: 'grid',
        animate: false,
        padding: FIT_PADDING,
      }
    case 'concentric':
      return {
        name: 'concentric',
        animate: false,
        padding: FIT_PADDING,
        minNodeSpacing: 50,
      }
  }
}

function buildStylesheet(theme: ThemeMode, showEdgeLabels: boolean): StylesheetCSS[] {
  const isDark = theme === 'dark'

  const nodeLabelColor = isDark ? '#f1f5f9' : '#0f172a'
  const nodeLabelBg = isDark ? '#0f172a' : '#ffffff'
  const nodeBorderColor = isDark ? '#0f172a' : '#ffffff'
  const selectedBorderColor = isDark ? '#f8fafc' : '#1e1b4b'
  const edgeColor = isDark ? '#64748b' : '#94a3b8'
  const edgeLabelColor = isDark ? '#cbd5e1' : '#475569'
  const edgeLabelBg = isDark ? '#0f172a' : '#f8fafc'
  const highlightColor = isDark ? '#818cf8' : '#4f46e5'

  return [
    {
      selector: 'node',
      css: {
        'background-color': 'data(color)',
        label: 'data(label)',
        color: nodeLabelColor,
        'font-size': 11,
        'font-weight': 500,
        'text-valign': 'bottom',
        'text-halign': 'center',
        'text-margin-y': 6,
        'text-wrap': 'wrap',
        'text-max-width': '110px',
        'text-background-color': nodeLabelBg,
        'text-background-opacity': 0.85,
        'text-background-padding': '2px',
        'text-background-shape': 'roundrectangle',
        width: 34,
        height: 34,
        'border-width': 2,
        'border-color': nodeBorderColor,
        'overlay-padding': 6,
      },
    },
    {
      selector: 'edge',
      css: {
        'curve-style': 'bezier',
        'target-arrow-shape': 'triangle',
        'arrow-scale': 0.85,
        width: 'mapData(weight, 0, 1, 1.5, 4)',
        'line-color': edgeColor,
        'target-arrow-color': edgeColor,
        label: showEdgeLabels ? 'data(relation)' : '',
        'font-size': 9,
        color: edgeLabelColor,
        'text-rotation': 'autorotate',
        'text-background-color': edgeLabelBg,
        'text-background-opacity': 0.9,
        'text-background-padding': '2px',
      },
    },
    {
      selector: '.dimmed',
      css: {
        opacity: 0.2,
        'text-opacity': 0.25,
      },
    },
    {
      selector: 'node.highlighted',
      css: {
        opacity: 1,
        'text-opacity': 1,
        'border-width': 3,
        'border-color': highlightColor,
        'z-index': 15,
      },
    },
    {
      selector: 'edge.highlighted',
      css: {
        opacity: 1,
        'text-opacity': 1,
        'line-color': highlightColor,
        'target-arrow-color': highlightColor,
        width: 3,
        'z-index': 15,
      },
    },
    {
      selector: 'node.seed',
      css: {
        opacity: 1,
        'text-opacity': 1,
        width: 44,
        height: 44,
        'border-width': 4,
        'border-color': '#f59e0b',
        'font-weight': 700,
        'z-index': 25,
      },
    },
    {
      selector: 'node.is-selected, node:selected',
      css: {
        width: 42,
        height: 42,
        'border-width': 4,
        'border-color': selectedBorderColor,
        'font-weight': 700,
        'z-index': 30,
      },
    },
  ]
}

export const CytoscapeGraph = memo(function CytoscapeGraph({
  nodes,
  edges,
  layout,
  theme,
  showEdgeLabels = true,
  selectedNodeId = null,
  onSelectNode,
  onHoverNode,
  seedNodeIds,
  highlightedNodeIds,
  highlightedEdgeIds,
  className,
}: CytoscapeGraphProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const cyRef = useRef<Core | null>(null)
  const lastElementsKeyRef = useRef('')
  const lastLayoutRef = useRef<GraphLayout | null>(null)
  const lastSelectionKeyRef = useRef('')

  const onSelectNodeRef = useRef(onSelectNode)
  const onHoverNodeRef = useRef(onHoverNode)

  useEffect(() => {
    onSelectNodeRef.current = onSelectNode
  }, [onSelectNode])

  useEffect(() => {
    onHoverNodeRef.current = onHoverNode
  }, [onHoverNode])

  useEffect(() => {
    const container = containerRef.current
    if (!container) return

    const cy = cytoscape({
      container,
      elements: [],
      minZoom: 0.25,
      maxZoom: 2.5,
    })

    cyRef.current = cy

    cy.on('tap', 'node', (event) => {
      onSelectNodeRef.current?.(event.target.id())
    })

    cy.on('tap', (event) => {
      if (event.target === cy) {
        onSelectNodeRef.current?.(null)
      }
    })

    cy.on('mouseover', 'node', (event) => {
      container.style.cursor = 'pointer'
      onHoverNodeRef.current?.(event.target.id())
    })

    cy.on('mouseout', 'node', () => {
      container.style.cursor = 'default'
      onHoverNodeRef.current?.(null)
    })

    let resizeObserver: ResizeObserver | undefined
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        cy.resize()
      })
      resizeObserver.observe(container)
    }

    return () => {
      resizeObserver?.disconnect()
      container.style.cursor = ''
      cy.destroy()
      cyRef.current = null
      lastElementsKeyRef.current = ''
      lastLayoutRef.current = null
      lastSelectionKeyRef.current = ''
    }
  }, [])

  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return

    cy.style(buildStylesheet(theme, showEdgeLabels))
  }, [theme, showEdgeLabels])

  const nodeIds = new Set(nodes.map((node) => node.id))
  const validEdges = edges.filter((edge) => nodeIds.has(edge.source) && nodeIds.has(edge.target))
  const elementsKey = `${nodes
    .map((node) => `${node.id}:${node.label}:${node.category}`)
    .join('|')}||${validEdges
    .map((edge) => `${edge.id}:${edge.source}->${edge.target}:${edge.relation}:${edge.weight}`)
    .join('|')}`

  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return

    const elementsChanged = elementsKey !== lastElementsKeyRef.current
    const layoutChanged = layout !== lastLayoutRef.current

    if (!elementsChanged && !layoutChanged) {
      return
    }

    lastElementsKeyRef.current = elementsKey
    lastLayoutRef.current = layout

    if (elementsChanged) {
      const elements: ElementDefinition[] = [
        ...nodes.map((node) => ({
          data: {
            id: node.id,
            label: node.label,
            category: node.category,
            color: CATEGORY_META[node.category].hex,
          },
        })),
        ...validEdges.map((edge) => ({
          data: {
            id: edge.id,
            source: edge.source,
            target: edge.target,
            relation: edge.relation,
            weight: edge.weight,
          },
        })),
      ]

      cy.batch(() => {
        cy.elements().remove()
        cy.add(elements)
      })
    }

    if (cy.elements().length === 0) return

    const activeLayout = cy.layout(getLayoutOptions(layout))
    activeLayout.run()

    return () => {
      activeLayout.stop()
    }
  }, [elementsKey, nodes, validEdges, layout])

  useEffect(() => {
    const cy = cyRef.current
    if (!cy) return

    const selectionKey = `${elementsKey}::${selectedNodeId ?? ''}::${(seedNodeIds ?? []).join(',')}::${(highlightedNodeIds ?? []).join(',')}::${(highlightedEdgeIds ?? []).join(',')}`
    if (selectionKey === lastSelectionKeyRef.current) {
      return
    }
    lastSelectionKeyRef.current = selectionKey

    const hasHighlight =
      (seedNodeIds !== undefined && seedNodeIds.length > 0) ||
      (highlightedNodeIds !== undefined && highlightedNodeIds.length > 0) ||
      (highlightedEdgeIds !== undefined && highlightedEdgeIds.length > 0)

    const seedSet = new Set(seedNodeIds ?? [])
    const highlightedNodeSet = new Set([...(highlightedNodeIds ?? []), ...(seedNodeIds ?? [])])
    const highlightedEdgeSet = new Set(highlightedEdgeIds ?? [])

    cy.batch(() => {
      cy.elements().removeClass('is-selected seed highlighted dimmed')
      cy.elements().unselect()

      if (hasHighlight) {
        cy.nodes().forEach((node) => {
          const id = node.id()
          if (seedSet.has(id)) {
            node.addClass('seed highlighted')
          } else if (highlightedNodeSet.has(id)) {
            node.addClass('highlighted')
          } else {
            node.addClass('dimmed')
          }
        })

        cy.edges().forEach((edge) => {
          if (highlightedEdgeSet.has(edge.id())) {
            edge.addClass('highlighted')
          } else {
            edge.addClass('dimmed')
          }
        })
      }

      if (selectedNodeId) {
        const selected = cy.getElementById(selectedNodeId)
        if (selected.nonempty()) {
          if (!hasHighlight) {
            const neighborhood = selected.closedNeighborhood()
            cy.elements().not(neighborhood).addClass('dimmed')
            neighborhood.addClass('highlighted')
          }
          selected.addClass('is-selected')
          selected.select()
        }
      }
    })
  }, [elementsKey, selectedNodeId, seedNodeIds, highlightedNodeIds, highlightedEdgeIds])

  const handleZoomIn = () => {
    const cy = cyRef.current
    if (!cy) return
    cy.zoom({
      level: cy.zoom() * ZOOM_STEP,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    })
  }

  const handleZoomOut = () => {
    const cy = cyRef.current
    if (!cy) return
    cy.zoom({
      level: cy.zoom() / ZOOM_STEP,
      renderedPosition: { x: cy.width() / 2, y: cy.height() / 2 },
    })
  }

  const handleFit = () => {
    cyRef.current?.fit(undefined, FIT_PADDING)
  }

  return (
    <div
      role="region"
      aria-label="Interactive knowledge graph visualization"
      className={cn(
        'relative h-120 w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900',
        className,
      )}
    >
      <div ref={containerRef} className="h-full w-full" />

      <div className="absolute top-3 right-3 z-10 flex items-center gap-1 rounded-lg border border-slate-200 bg-white/90 p-1 shadow-sm backdrop-blur-xs dark:border-slate-700 dark:bg-slate-900/90">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          title="Zoom in"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <ZoomIn className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          title="Zoom out"
          className="inline-flex h-7 w-7 items-center justify-center rounded-md text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <ZoomOut className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleFit}
          aria-label="Fit graph to view"
          title="Fit graph to view"
          className="inline-flex h-7 items-center gap-1 rounded-md px-2 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100 hover:text-slate-900 dark:text-slate-200 dark:hover:bg-slate-800 dark:hover:text-slate-100"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Fit</span>
        </button>
      </div>
    </div>
  )
})
