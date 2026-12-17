import { useParams } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NodeDetailsPage() {
  const { nodeId } = useParams()

  useDocumentTitle(nodeId ? `Node ${nodeId}` : 'Node Details')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Node Details
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Inspecting node:{' '}
        <span className="font-mono font-medium text-slate-900 dark:text-slate-100">
          {nodeId ?? 'unknown'}
        </span>
      </p>
    </section>
  )
}
