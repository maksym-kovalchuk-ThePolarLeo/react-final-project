import type { NodeCategory, EdgeRelation, AuditStatus } from './types'

export interface GraphNode {
  id: string
  label: string
  category: NodeCategory
  description: string
  aliases: string[]
  createdAt: string
  updatedAt: string
}

export interface GraphEdge {
  id: string
  source: GraphNode['id']
  target: GraphNode['id']
  relation: EdgeRelation
  weight: number
  createdAt: string
}

export interface EvidenceFact {
  id: string
  statement: string
  sourceTitle: string
  rawExcerpt: string
  nodeIds: string[]
  confidence: number
  verified: boolean
  createdAt: string
  updatedAt: string
}

export interface AuditGap {
  id: string
  sourceNodeId: string
  targetNodeId: string
  proposedRelation: EdgeRelation
  proposedWeight: number
  rationale: string
  supportingFactIds: string[]
  status: AuditStatus
  createdAt: string
  reviewedAt?: string
  createdEdgeId?: string
}
