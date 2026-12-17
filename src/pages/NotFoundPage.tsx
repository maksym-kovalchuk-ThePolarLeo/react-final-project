import { ArrowLeft, Compass } from 'lucide-react'
import { Link } from 'react-router'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export function NotFoundPage() {
  useDocumentTitle('Not Found')

  return (
    <section className="mx-auto flex max-w-lg flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/70 dark:text-indigo-400">
        <Compass className="h-6 w-6" aria-hidden="true" />
      </div>
      <p className="text-sm font-semibold tracking-wider text-indigo-600 uppercase dark:text-indigo-400">
        404
      </p>
      <h1 className="mt-1 text-2xl font-bold text-slate-900 dark:text-slate-100">Page not found</h1>
      <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
        The route you requested does not exist in GraphRAG Studio.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to Topology Explorer
      </Link>
    </section>
  )
}
