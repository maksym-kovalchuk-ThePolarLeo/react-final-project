import { describe, expect, it } from 'vitest'
import { setMockNetworkConfig } from '../mocks/networkConfig'
import {
  fetchEdges,
  fetchNodeDetails,
  fetchNodes,
  resolveAuditGap,
  runSubgraphQuery,
} from './graphApi'
import { ApiError } from './httpClient'

describe('graphApi', () => {
  it('fetchNodes returns 15 seeded nodes', async () => {
    const nodes = await fetchNodes()

    expect(nodes).toHaveLength(15)
  })

  it('resolveAuditGap approves a gap, returns createdEdge, and increments edge count', async () => {
    const edgesBefore = await fetchEdges()
    const result = await resolveAuditGap('audit-01', { status: 'approved' })
    const edgesAfter = await fetchEdges()

    expect(result.auditGap.status).toBe('approved')
    expect(result.createdEdge).toBeDefined()
    expect(result.auditGap.createdEdgeId).toBe(result.createdEdge?.id)
    expect(edgesAfter).toHaveLength(edgesBefore.length + 1)
    expect(edgesAfter.some((edge) => edge.id === result.createdEdge?.id)).toBe(true)
  })

  it('runSubgraphQuery finds seed nodes, expands 1-hop subgraph, and computes metrics', async () => {
    const result = await runSubgraphQuery({ keywords: 'bm25', hops: 1 })

    expect(result.seedNodeIds).toContain('node-bm25')
    expect(result.activatedNodeIds.length).toBeGreaterThan(result.seedNodeIds.length)
    expect(result.metrics.contextReductionPercent).toBeGreaterThan(0)
    expect(result.metrics.subgraphTokens).toBe(Math.ceil(result.metrics.subgraphChars / 4))
  })

  it('fetchNodeDetails rejects with ApiError 404 for a missing node id', async () => {
    const error = await fetchNodeDetails('missing-id').catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(404)
  })

  it('fetchNodes rejects with ApiError 500 when mock errorMode is set to 500', async () => {
    setMockNetworkConfig({ errorMode: '500' })

    const error = await fetchNodes().catch((err: unknown) => err)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(500)
  })
})
