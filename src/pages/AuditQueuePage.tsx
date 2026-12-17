import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function AuditQueuePage() {
  useDocumentTitle('Audit Queue')

  return (
    <section className="space-y-2">
      <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-100">
        Audit Queue
      </h1>
      <p className="text-sm text-slate-600 dark:text-slate-400">
        Review proposed knowledge graph relations and approve or dismiss audit gaps.
      </p>
    </section>
  )
}
