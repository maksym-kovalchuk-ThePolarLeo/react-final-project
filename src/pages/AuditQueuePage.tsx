import { useState } from 'react'
import {
  AuditFilterTabs,
  type AuditStatusCounts,
  type AuditStatusFilter,
} from '../components/audit/AuditFilterTabs'
import { AuditGapCard } from '../components/audit/AuditGapCard'
import { EmptyState, ErrorState, PageSkeleton } from '../components/ui/StateViews'
import type { AuditStatus } from '../domain/types'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useAuditGapsQuery, useResolveAuditMutation } from '../queries/useAuditQueries'
import { useFactsQuery, useNodesQuery } from '../queries/useGraphQueries'
import { useAppStore } from '../store/useAppStore'

export function AuditQueuePage() {
  useDocumentTitle('HITL Topology Audit')

  const auditQuery = useAuditGapsQuery()
  const nodesQuery = useNodesQuery()
  const factsQuery = useFactsQuery()

  const resolveMutation = useResolveAuditMutation()
  const addToast = useAppStore((state) => state.addToast)

  const [selectedStatus, setSelectedStatus] = useState<AuditStatusFilter>('all')
  const [resolvingId, setResolvingId] = useState<string | null>(null)

  if (auditQuery.isPending || nodesQuery.isPending || factsQuery.isPending) {
    return <PageSkeleton />
  }

  if (auditQuery.isError || nodesQuery.isError || factsQuery.isError) {
    const error = auditQuery.error ?? nodesQuery.error ?? factsQuery.error
    const message = error instanceof Error ? error.message : 'Failed to load audit queue.'

    return (
      <ErrorState
        title="Unable to load audit queue"
        message={message}
        onRetry={() => {
          void auditQuery.refetch()
          void nodesQuery.refetch()
          void factsQuery.refetch()
        }}
      />
    )
  }

  const gaps = auditQuery.data
  const nodesById = new Map(nodesQuery.data.map((node) => [node.id, node]))
  const factsById = new Map(factsQuery.data.map((fact) => [fact.id, fact]))

  const counts: AuditStatusCounts = {
    all: gaps.length,
    pending: gaps.filter((gap) => gap.status === 'pending').length,
    approved: gaps.filter((gap) => gap.status === 'approved').length,
    dismissed: gaps.filter((gap) => gap.status === 'dismissed').length,
  }

  const visibleGaps =
    selectedStatus === 'all' ? gaps : gaps.filter((gap) => gap.status === selectedStatus)

  const handleResolve = async (id: string, status: Exclude<AuditStatus, 'pending'>) => {
    setResolvingId(id)
    try {
      await resolveMutation.mutateAsync({ id, input: { status } })
      addToast(
        status === 'approved'
          ? {
              type: 'success',
              title: 'Proposal approved',
              message: 'New relation has been added to the knowledge graph.',
            }
          : {
              type: 'info',
              title: 'Proposal dismissed',
              message: 'Audit proposal marked as dismissed.',
            },
      )
    } catch (error) {
      addToast({
        type: 'error',
        title: 'Failed to resolve proposal',
        message: error instanceof Error ? error.message : 'Unexpected server error.',
      })
    } finally {
      setResolvingId(null)
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
          HITL Topology Audit
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Review extracted relation proposals with supporting evidence before committing them to the
          graph.
        </p>
      </div>

      <AuditFilterTabs
        selectedStatus={selectedStatus}
        counts={counts}
        onChange={setSelectedStatus}
      />

      {visibleGaps.length === 0 ? (
        <EmptyState
          title="No proposals in this status"
          description="Switch to another status filter to review other audit proposals."
          action={
            selectedStatus !== 'all' ? (
              <button
                type="button"
                onClick={() => setSelectedStatus('all')}
                className="rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Show all proposals
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="space-y-4">
          {visibleGaps.map((gap) => (
            <AuditGapCard
              key={gap.id}
              gap={gap}
              nodesById={nodesById}
              factsById={factsById}
              isResolving={resolvingId === gap.id}
              onResolve={(id, status) => void handleResolve(id, status)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
