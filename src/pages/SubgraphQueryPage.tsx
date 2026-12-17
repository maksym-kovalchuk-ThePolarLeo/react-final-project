import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function SubgraphQueryPage() {
  useDocumentTitle('Subgraph Query')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Subgraph Query
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Run multi-hop subgraph retrieval queries and compare context reduction metrics.
      </p>
    </section>
  )
}
