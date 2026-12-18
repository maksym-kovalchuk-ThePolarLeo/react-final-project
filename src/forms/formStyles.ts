import { cn } from '../lib/cn'

export function getInputClassName(hasError: boolean, extra?: string) {
  return cn(
    'w-full rounded-lg border bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:ring-2 focus:outline-none dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500',
    hasError
      ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/20 dark:border-rose-600 dark:focus:border-rose-500 dark:focus:ring-rose-500/25'
      : 'border-slate-200 focus:border-indigo-500 focus:ring-indigo-500/20 dark:border-slate-700 dark:focus:border-indigo-400 dark:focus:ring-indigo-400/25',
    extra,
  )
}
