import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import * as API from '../api/graphApi'
import type * as DTO from '../domain/dtos'
import { queryKeys } from './queryKeys'

export function useNodesQuery() {
  return useQuery({
    queryKey: queryKeys.nodes.all,
    queryFn: ({ signal }) => API.fetchNodes(signal),
  })
}

export function useNodeDetailsQuery(nodeId: string) {
  return useQuery({
    queryKey: queryKeys.nodes.detail(nodeId),
    queryFn: ({ signal }) => API.fetchNodeDetails(nodeId, signal),
    enabled: Boolean(nodeId),
  })
}

export function useEdgesQuery() {
  return useQuery({
    queryKey: queryKeys.edges.all,
    queryFn: ({ signal }) => API.fetchEdges(signal),
  })
}

export function useFactsQuery(filters?: DTO.FactFilter) {
  return useQuery({
    queryKey: queryKeys.facts.list(filters),
    queryFn: ({ signal }) => API.fetchFacts(filters, signal),
  })
}

export function useCreateNodeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: DTO.CreateNodeInput) => API.createNode(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
    },
  })
}

export function useUpdateNodeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DTO.UpdateNodeInput }) =>
      API.updateNode(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
    },
  })
}

export function useDeleteNodeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => API.deleteNode(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.edges.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.facts.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.audit.all })
    },
  })
}
export function useCreateEdgeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (input: DTO.CreateEdgeInput) => API.createEdge(input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.edges.all })
    },
  })
}

export function useDeleteEdgeMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => API.deleteEdge(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.edges.all })
    },
  })
}

export function useCreateFactMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (payload: DTO.CreateFactInput) => API.createFact(payload),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.facts.all })
    },
  })
}

export function useUpdateFactMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DTO.UpdateFactInput }) =>
      API.updateFact(id, input),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.facts.all })
    },
  })
}

export function useDeleteFactMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: (id: string) => API.deleteFact(id),
    onSuccess: () => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.facts.all })
      void queryClient.invalidateQueries({ queryKey: queryKeys.audit.all })
    },
  })
}

export function useSubgraphQueryMutation() {
  return useMutation({
    mutationFn: (payload: DTO.SubgraphQueryRequest) => API.runSubgraphQuery(payload),
  })
}
