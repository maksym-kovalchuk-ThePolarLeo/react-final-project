import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function FactsRegistryPage() {
  useDocumentTitle('Facts Registry')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Facts Registry
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Browse, filter, and curate verified evidence facts linked to graph nodes.
      </p>
    </section>
  )
}
