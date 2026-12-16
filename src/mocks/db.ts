import type * as DTO from '../domain/dtos'
import type { AuditGap, EvidenceFact, GraphEdge, GraphNode } from '../domain/entities'
import { SEED_AUDIT_GAPS, SEED_EDGES, SEED_FACTS, SEED_NODES } from './seed'

let nodes: GraphNode[] = structuredClone(SEED_NODES)
let edges: GraphEdge[] = structuredClone(SEED_EDGES)
let facts: EvidenceFact[] = structuredClone(SEED_FACTS)
let auditGaps: AuditGap[] = structuredClone(SEED_AUDIT_GAPS)

const DEFAULT_EDGE_WEIGHT = 0.8

function createId(prefix: string): string {
  return `${prefix}-${crypto.randomUUID().slice(0, 8)}`
}

function round1(value: number): number {
  return Math.round(value * 10) / 10
}

function toPercent(part: number, total: number): number {
  if (total === 0) return 0
  return round1((part / total) * 100)
}

export function resetDb() {
  nodes = structuredClone(SEED_NODES)
  edges = structuredClone(SEED_EDGES)
  facts = structuredClone(SEED_FACTS)
  auditGaps = structuredClone(SEED_AUDIT_GAPS)
}

export function getNodes(): GraphNode[] {
  return structuredClone(nodes)
}

export function getNodeDetails(id: string): DTO.NodeDetailsResponse | null {
  const foundNode = nodes.find((value) => value.id === id)
  if (!foundNode) {
    return null
  }

  return structuredClone({
    node: foundNode,
    incomingEdges: edges.filter((edge) => edge.target === id),
    outgoingEdges: edges.filter((edge) => edge.source === id),
    facts: facts.filter((fact) => fact.nodeIds.includes(foundNode.id)),
  })
}

export function createNode(input: DTO.CreateNodeInput): GraphNode {
  const date = new Date().toISOString()
  const node: GraphNode = {
    id: createId('node'),
    label: input.label,
    category: input.category,
    description: input.description,
    aliases: [...input.aliases],
    createdAt: date,
    updatedAt: date,
  }

  nodes.push(node)

  return structuredClone(node)
}

export function updateNode(id: string, input: DTO.UpdateNodeInput): GraphNode | null {
  const index = nodes.findIndex((node) => node.id === id)
  if (index === -1) return null

  const current = nodes[index]
  const update = {
    ...current,
    label: input.label ?? current.label,
    category: input.category ?? current.category,
    description: input.description ?? current.description,
    aliases: input.aliases ? [...input.aliases] : current.aliases,
    updatedAt: new Date().toISOString(),
  }

  nodes[index] = update
  return structuredClone(update)
}

export function deleteNode(id: string): GraphNode | null {
  const targetNode = nodes.find((node) => node.id === id)
  if (!targetNode) return null

  nodes = nodes.filter((node) => node.id !== id)

  edges = edges.filter((edge) => edge.source !== id && edge.target !== id)
  facts = facts.map((fact) =>
    fact.nodeIds.includes(id)
      ? { ...fact, nodeIds: fact.nodeIds.filter((nodeId) => nodeId !== id) }
      : fact,
  )
  auditGaps = auditGaps.filter((gap) => gap.sourceNodeId !== id && gap.targetNodeId !== id)

  return structuredClone(targetNode)
}

export function getEdges(): GraphEdge[] {
  return structuredClone(edges)
}

export function createEdge(input: DTO.CreateEdgeInput): GraphEdge {
  const edge = {
    id: createId('edge'),
    source: input.source,
    target: input.target,
    relation: input.relation,
    weight: input.weight ?? DEFAULT_EDGE_WEIGHT,
    createdAt: new Date().toISOString(),
  }

  edges.push(structuredClone(edge))

  return structuredClone(edge)
}

export function deleteEdge(id: string): GraphEdge | null {
  const targetEdge = edges.find((edge) => edge.id === id)
  if (!targetEdge) return null

  edges = edges.filter((edge) => edge.id !== id)

  return structuredClone(targetEdge)
}

export function getFacts(filters?: DTO.FactFilter): EvidenceFact[] {
  const sourceTitle = filters?.sourceTitle?.trim()
  const nodeId = filters?.nodeId?.trim()

  const filtered = facts.filter((fact) => {
    const matchesSource = !sourceTitle || fact.sourceTitle === sourceTitle
    const matchesNode = !nodeId || fact.nodeIds.includes(nodeId)
    return matchesSource && matchesNode
  })

  return structuredClone(filtered)
}

export function createFact(input: DTO.CreateFactInput): EvidenceFact {
  const date = new Date().toISOString()
  const fact = {
    id: createId('fact'),
    statement: input.statement,
    sourceTitle: input.sourceTitle,
    rawExcerpt: input.rawExcerpt,
    nodeIds: [...input.nodeIds],
    confidence: input.confidence,
    verified: input.verified,
    createdAt: date,
    updatedAt: date,
  }

  facts.push(fact)

  return structuredClone(fact)
}

export function updateFact(id: string, input: DTO.UpdateFactInput): EvidenceFact | null {
  const index = facts.findIndex((fact) => fact.id === id)
  if (index === -1) return null

  const current = facts[index]
  const update = {
    ...current,
    statement: input.statement ?? current.statement,
    sourceTitle: input.sourceTitle ?? current.sourceTitle,
    rawExcerpt: input.rawExcerpt ?? current.rawExcerpt,
    nodeIds: input.nodeIds ? [...input.nodeIds] : current.nodeIds,
    confidence: input.confidence ?? current.confidence,
    verified: input.verified ?? current.verified,
    updatedAt: new Date().toISOString(),
  }

  facts[index] = update
  return structuredClone(update)
}

export function deleteFact(id: string): EvidenceFact | null {
  const targetFact = facts.find((fact) => fact.id === id)
  if (!targetFact) return null

  facts = facts.filter((fact) => fact.id !== id)
  auditGaps = auditGaps.map((auditGap) =>
    auditGap.supportingFactIds.includes(id)
      ? {
          ...auditGap,
          supportingFactIds: auditGap.supportingFactIds.filter(
            (supportingFactId) => supportingFactId !== id,
          ),
        }
      : auditGap,
  )

  return structuredClone(targetFact)
}

export function getAuditGaps(): AuditGap[] {
  return structuredClone(auditGaps)
}

export function resolveAuditGap(
  id: string,
  input: DTO.ResolveAuditInput,
): DTO.ResolveAuditResponse | null {
  const auditGap = auditGaps.find((auditGap) => auditGap.id === id)

  if (!auditGap) return null
  if (auditGap.status !== 'pending') return { auditGap: structuredClone(auditGap) }

  auditGap.reviewedAt = new Date().toISOString()

  if (input.status === 'approved') {
    auditGap.status = 'approved'

    const createdEdge = createEdge({
      source: auditGap.sourceNodeId,
      target: auditGap.targetNodeId,
      relation: auditGap.proposedRelation,
      weight: auditGap.proposedWeight,
    })

    auditGap.createdEdgeId = createdEdge.id
    return { auditGap: structuredClone(auditGap), createdEdge: structuredClone(createdEdge) }
  } else {
    auditGap.status = 'dismissed'
    return { auditGap: structuredClone(auditGap) }
  }
}

export function runSubgraphQuery({
  keywords,
  hops,
}: DTO.SubgraphQueryRequest): DTO.SubgraphQueryResponse {
  const tokens = keywords.trim().toLowerCase().split(/\s+|,/).filter(Boolean)
  const seedNodeIds =
    tokens.length === 0
      ? []
      : nodes
          .filter((node) => {
            const haystack = [node.label, node.description, ...node.aliases].join(' ').toLowerCase()
            return tokens.some((token) => haystack.includes(token))
          })
          .map((node) => node.id)

  const visited = new Set<string>(seedNodeIds)
  let frontier = new Set<string>(seedNodeIds)

  for (let step = 0; step < hops; step++) {
    if (frontier.size === 0) break

    const nextFrontier = new Set<string>()
    edges.forEach((edge) => {
      if (frontier.has(edge.source) && !visited.has(edge.target)) nextFrontier.add(edge.target)
      if (frontier.has(edge.target) && !visited.has(edge.source)) nextFrontier.add(edge.source)
    })

    nextFrontier.forEach((id) => visited.add(id))
    frontier = nextFrontier
  }

  const activatedNodeIds = [...visited]

  const activatedEdgeIds = edges
    .filter((edge) => visited.has(edge.source) && visited.has(edge.target))
    .map((edge) => edge.id)

  const selectedFacts = facts.filter((fact) => fact.nodeIds.some((nodeId) => visited.has(nodeId)))

  const subgraphFactsText = selectedFacts.map((fact) => `- ${fact.statement}`).join('\n')
  const subgraphChars = subgraphFactsText.length
  const subgraphTokens = Math.ceil(subgraphChars / 4)

  const rawBaselineText = [...new Set(facts.map((fact) => fact.rawExcerpt))].join('\n\n')
  const rawBaselineChars = rawBaselineText.length
  const rawBaselineTokens = Math.ceil(rawBaselineChars / 4)

  const contextReductionPercent =
    selectedFacts.length === 0 || rawBaselineChars === 0
      ? 0
      : round1(Math.max(0, (1 - subgraphChars / rawBaselineChars) * 100))

  return {
    seedNodeIds,
    activatedNodeIds,
    activatedEdgeIds,
    facts: structuredClone(selectedFacts),
    subgraphFactsText,
    metrics: {
      subgraphNodes: activatedNodeIds.length,
      totalNodes: nodes.length,
      nodesPercent: toPercent(activatedNodeIds.length, nodes.length),
      subgraphEdges: activatedEdgeIds.length,
      totalEdges: edges.length,
      edgesPercent: toPercent(activatedEdgeIds.length, edges.length),
      selectedFacts: selectedFacts.length,
      totalFacts: facts.length,
      factsPercent: toPercent(selectedFacts.length, facts.length),
      subgraphChars,
      subgraphTokens,
      rawBaselineChars,
      rawBaselineTokens,
      contextReductionPercent,
    },
  }
}
