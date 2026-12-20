import { ArrowLeft } from 'lucide-react'
import { Link, useParams } from 'react-router'
import { ApiError } from '../api/httpClient'
import { NodeFactsSection } from '../components/node-details/NodeFactsSection'
import { NodeHeaderCard } from '../components/node-details/NodeHeaderCard'
import { NodeRelationsSection } from '../components/node-details/NodeRelationsSection'
import { ErrorState, PageSkeleton } from '../components/ui/StateViews'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useNodeDetailsQuery, useNodesQuery } from '../queries/useGraphQueries'

export function NodeDetailsPage() {
  const { nodeId = '' } = useParams()

  return <NodeDetailsContent key={nodeId} nodeId={nodeId} />
}

function NodeDetailsContent({ nodeId }: { nodeId: string }) {
  const detailsQuery = useNodeDetailsQuery(nodeId)
  const nodesQuery = useNodesQuery()

  const node = detailsQuery.data?.node
  useDocumentTitle(node ? node.label : 'Node Details')

  if (detailsQuery.isPending || nodesQuery.isPending) {
    return <PageSkeleton />
  }

  if (detailsQuery.isError) {
    const error = detailsQuery.error

    if (error instanceof ApiError && error.status === 404) {
      return (
        <ErrorState
          title="Node not found"
          message={`The node "${nodeId}" could not be found or may have been deleted.`}
          action={
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Back to Explorer
            </Link>
          }
        />
      )
    }

    const message = error instanceof Error ? error.message : 'Failed to load node details.'
    return (
      <ErrorState
        title="Unable to load node details"
        message={message}
        onRetry={() => {
          void detailsQuery.refetch()
          void nodesQuery.refetch()
        }}
      />
    )
  }

  if (nodesQuery.isError) {
    const message =
      nodesQuery.error instanceof Error ? nodesQuery.error.message : 'Failed to load graph nodes.'

    return (
      <ErrorState
        title="Unable to load graph nodes"
        message={message}
        onRetry={() => {
          void nodesQuery.refetch()
        }}
      />
    )
  }

  const { node: currentNode, incomingEdges, outgoingEdges, facts } = detailsQuery.data
  const allNodes = nodesQuery.data
  const nodesById = new Map(allNodes.map((item) => [item.id, item]))

  return (
    <div className="space-y-6">
      <NodeHeaderCard node={currentNode} />
      <NodeRelationsSection
        incomingEdges={incomingEdges}
        outgoingEdges={outgoingEdges}
        nodesById={nodesById}
      />
      <NodeFactsSection nodeId={currentNode.id} facts={facts} availableNodes={allNodes} />
    </div>
  )
}
