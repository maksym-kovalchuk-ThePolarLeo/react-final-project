import type { NodeCategory } from '../../domain/types'

export interface CategoryMeta {
  label: string
  hex: string
  badgeClass: string
}

export const CATEGORY_META: Record<NodeCategory, CategoryMeta> = {
  model: {
    label: 'Model',
    hex: '#4f46e5',
    badgeClass:
      'border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200',
  },
  retrieval: {
    label: 'Retrieval',
    hex: '#059669',
    badgeClass:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200',
  },
  pipeline: {
    label: 'Pipeline',
    hex: '#d97706',
    badgeClass:
      'border-amber-200 bg-amber-50 text-amber-700 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200',
  },
  storage: {
    label: 'Storage',
    hex: '#0284c7',
    badgeClass:
      'border-sky-200 bg-sky-50 text-sky-700 dark:border-sky-800 dark:bg-sky-950/70 dark:text-sky-200',
  },
  evaluation: {
    label: 'Evaluation',
    hex: '#e11d48',
    badgeClass:
      'border-rose-200 bg-rose-50 text-rose-700 dark:border-rose-800 dark:bg-rose-950/70 dark:text-rose-200',
  },
}
