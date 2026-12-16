import { delay, http, HttpResponse } from 'msw'
import type * as DTO from '../domain/dtos'
import * as db from './db'
import { getMockNetworkConfig, type SimulatedErrorMode } from './networkConfig'

async function simulateNetwork(request: Request) {
  const url = new URL(request.url)
  const config = getMockNetworkConfig()

  const delayParam = url.searchParams.get('delay')
  const effectiveDelay = delayParam !== null ? Number(delayParam) : config.delayMs
  if (effectiveDelay > 0) {
    await delay(effectiveDelay)
  }

  const errorMode =
    (url.searchParams.get('mockError') as SimulatedErrorMode | null) ?? config.errorMode
  if (errorMode === '500') {
    return HttpResponse.json<DTO.ApiErrorResponse>(
      { code: 'SIMULATED_SERVER_ERROR', message: 'Simulated 500 Internal Server Error' },
      { status: 500 },
    )
  }
  if (errorMode === '404') {
    return HttpResponse.json<DTO.ApiErrorResponse>(
      { code: 'SIMULATED_NOT_FOUND', message: 'Simulated 404 Not Found' },
      { status: 404 },
    )
  }

  return null
}

function notFound(entity: string, id: string) {
  return HttpResponse.json<DTO.ApiErrorResponse>(
    { code: 'NOT_FOUND', message: `${entity} with id "${id}" not found` },
    { status: 404 },
  )
}

export const handlers = [
  http.get('/api/nodes', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    return HttpResponse.json(db.getNodes())
  }),

  http.post('/api/nodes', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const body = (await request.json()) as DTO.CreateNodeInput
    const created = db.createNode(body)

    return HttpResponse.json(created, { status: 201 })
  }),

  http.get('/api/nodes/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const node = db.getNodeDetails(id)
    if (!node) return notFound('Node', id)

    return HttpResponse.json(node)
  }),

  http.patch('/api/nodes/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const body = (await request.json()) as DTO.UpdateNodeInput
    const updated = db.updateNode(id, body)
    if (!updated) return notFound('Node', id)

    return HttpResponse.json(updated)
  }),

  http.delete('/api/nodes/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const deleted = db.deleteNode(id)
    if (!deleted) return notFound('Node', id)

    return HttpResponse.json(deleted)
  }),

  http.get('/api/edges', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    return HttpResponse.json(db.getEdges())
  }),

  http.post('/api/edges', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const body = (await request.json()) as DTO.CreateEdgeInput
    const created = db.createEdge(body)

    return HttpResponse.json(created, { status: 201 })
  }),

  http.delete('/api/edges/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const deleted = db.deleteEdge(id)
    if (!deleted) return notFound('Edge', id)

    return HttpResponse.json(deleted)
  }),

  http.get('/api/facts', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const url = new URL(request.url)
    const sourceTitle = url.searchParams.get('sourceTitle') ?? undefined
    const nodeId = url.searchParams.get('nodeId') ?? undefined

    return HttpResponse.json(db.getFacts({ sourceTitle, nodeId }))
  }),

  http.post('/api/facts', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const body = (await request.json()) as DTO.CreateFactInput
    const created = db.createFact(body)

    return HttpResponse.json(created, { status: 201 })
  }),

  http.patch('/api/facts/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const body = (await request.json()) as DTO.UpdateFactInput
    const updated = db.updateFact(id, body)
    if (!updated) return notFound('Fact', id)

    return HttpResponse.json(updated)
  }),

  http.delete('/api/facts/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const deleted = db.deleteFact(id)
    if (!deleted) return notFound('Fact', id)

    return HttpResponse.json(deleted)
  }),

  http.get('/api/audit', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    return HttpResponse.json(db.getAuditGaps())
  }),

  http.patch('/api/audit/:id', async ({ request, params }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const id = String(params.id)
    const body = (await request.json()) as DTO.ResolveAuditInput
    const resolved = db.resolveAuditGap(id, body)
    if (!resolved) return notFound('AuditGap', id)

    return HttpResponse.json(resolved)
  }),

  http.post('/api/query', async ({ request }) => {
    const err = await simulateNetwork(request)
    if (err) return err

    const body = (await request.json()) as DTO.SubgraphQueryRequest
    const result = db.runSubgraphQuery(body)
    return HttpResponse.json(result)
  }),
]
