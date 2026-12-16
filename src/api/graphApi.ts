import type * as DTO from '../domain/dtos'
import type { AuditGap, EvidenceFact, GraphEdge, GraphNode } from '../domain/entities'
import { request } from './httpClient'

export function fetchNodes(signal?: AbortSignal): Promise<GraphNode[]> {
  return request<GraphNode[]>('/api/nodes', { signal })
}

export function fetchNodeDetails(
  id: string,
  signal?: AbortSignal,
): Promise<DTO.NodeDetailsResponse> {
  return request<DTO.NodeDetailsResponse>(`/api/nodes/${encodeURIComponent(id)}`, { signal })
}

export function createNode(input: DTO.CreateNodeInput): Promise<GraphNode> {
  return request<GraphNode>('/api/nodes', { method: 'POST', body: input })
}

export function updateNode(id: string, input: DTO.UpdateNodeInput): Promise<GraphNode> {
  return request<GraphNode>(`/api/nodes/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteNode(id: string): Promise<GraphNode> {
  return request<GraphNode>(`/api/nodes/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function fetchEdges(signal?: AbortSignal): Promise<GraphEdge[]> {
  return request<GraphEdge[]>('/api/edges', { signal })
}

export function createEdge(input: DTO.CreateEdgeInput): Promise<GraphEdge> {
  return request<GraphEdge>('/api/edges', { method: 'POST', body: input })
}

export function deleteEdge(id: string): Promise<GraphEdge> {
  return request<GraphEdge>(`/api/edges/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function fetchFacts(
  filters?: DTO.FactFilter,
  signal?: AbortSignal,
): Promise<EvidenceFact[]> {
  const params = new URLSearchParams()

  if (filters?.sourceTitle) {
    params.set('sourceTitle', filters.sourceTitle)
  }
  if (filters?.nodeId) {
    params.set('nodeId', filters.nodeId)
  }

  const url = params.size > 0 ? `/api/facts?${params.toString()}` : '/api/facts'
  return request<EvidenceFact[]>(url, { signal })
}

export function createFact(input: DTO.CreateFactInput): Promise<EvidenceFact> {
  return request<EvidenceFact>('/api/facts', { method: 'POST', body: input })
}

export function updateFact(id: string, input: DTO.UpdateFactInput): Promise<EvidenceFact> {
  return request<EvidenceFact>(`/api/facts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  })
}

export function deleteFact(id: string): Promise<EvidenceFact> {
  return request<EvidenceFact>(`/api/facts/${encodeURIComponent(id)}`, { method: 'DELETE' })
}

export function fetchAuditGaps(signal?: AbortSignal): Promise<AuditGap[]> {
  return request<AuditGap[]>('/api/audit', { signal })
}

export function resolveAuditGap(
  id: string,
  input: DTO.ResolveAuditInput,
): Promise<DTO.ResolveAuditResponse> {
  return request<DTO.ResolveAuditResponse>(`/api/audit/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: input,
  })
}

export function runSubgraphQuery(
  payload: DTO.SubgraphQueryRequest,
  signal?: AbortSignal,
): Promise<DTO.SubgraphQueryResponse> {
  return request<DTO.SubgraphQueryResponse>('/api/query', {
    method: 'POST',
    body: payload,
    signal,
  })
}
