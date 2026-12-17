import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function TopologyExplorerPage() {
  useDocumentTitle('Topology Explorer')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Topology Explorer
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Interactive knowledge graph explorer and node management workspace.
      </p>
    </section>
  )
}
