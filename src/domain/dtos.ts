import type { AuditGap, EvidenceFact, GraphEdge, GraphNode } from './entities'
import type { AuditStatus, QueryHops } from './types'

export type CreateNodeInput = Pick<GraphNode, 'label' | 'category' | 'description' | 'aliases'>

export type UpdateNodeInput = Partial<CreateNodeInput>

export interface NodeDetailsResponse {
  node: GraphNode
  incomingEdges: GraphEdge[]
  outgoingEdges: GraphEdge[]
  facts: EvidenceFact[]
}

export type CreateEdgeInput = Pick<GraphEdge, 'source' | 'target' | 'relation'> & {
  weight?: number
}

export type CreateFactInput = Pick<
  EvidenceFact,
  'statement' | 'sourceTitle' | 'rawExcerpt' | 'nodeIds' | 'confidence' | 'verified'
>

export type UpdateFactInput = Partial<CreateFactInput>

export interface ResolveAuditInput {
  status: Exclude<AuditStatus, 'pending'>
}

export interface ResolveAuditResponse {
  auditGap: AuditGap
  createdEdge?: GraphEdge
}

export interface FactFilter {
  sourceTitle?: string
  nodeId?: string
}

export interface SubgraphQueryRequest {
  keywords: string
  hops: QueryHops
}

export interface ContextComparisonMetrics {
  subgraphNodes: number
  totalNodes: number
  nodesPercent: number

  subgraphEdges: number
  totalEdges: number
  edgesPercent: number

  selectedFacts: number
  totalFacts: number
  factsPercent: number

  subgraphChars: number
  subgraphTokens: number

  rawBaselineChars: number
  rawBaselineTokens: number

  contextReductionPercent: number
}

export interface SubgraphQueryResponse {
  seedNodeIds: string[]
  activatedNodeIds: string[]
  activatedEdgeIds: string[]
  facts: EvidenceFact[]
  subgraphFactsText: string
  metrics: ContextComparisonMetrics
}

export interface ApiErrorResponse {
  code: string
  message: string
  details?: Record<string, string[]>
}
