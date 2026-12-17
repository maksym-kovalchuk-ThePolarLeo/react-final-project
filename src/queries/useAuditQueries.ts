import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { fetchAuditGaps, resolveAuditGap } from '../api/graphApi'
import type * as DTO from '../domain/dtos'
import type { AuditGap } from '../domain/entities'
import { queryKeys } from './queryKeys'

export function useAuditGapsQuery<TData = AuditGap[]>(select?: (data: AuditGap[]) => TData) {
  return useQuery({
    queryKey: queryKeys.audit.all,
    queryFn: ({ signal }) => fetchAuditGaps(signal),
    select,
  })
}

export function usePendingAuditCount() {
  return useAuditGapsQuery((gaps) => gaps.filter((gap) => gap.status === 'pending').length)
}

export function useResolveAuditMutation() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: DTO.ResolveAuditInput }) =>
      resolveAuditGap(id, input),
    onSuccess: (result) => {
      void queryClient.invalidateQueries({ queryKey: queryKeys.audit.all })
      if (result.createdEdge) {
        void queryClient.invalidateQueries({ queryKey: queryKeys.edges.all })
        void queryClient.invalidateQueries({ queryKey: queryKeys.nodes.all })
      }
    },
  })
}
