import { ArrowRight, Check, CheckCircle2, Clock, X, XCircle } from 'lucide-react'
import { Link } from 'react-router'
import type { AuditGap, EvidenceFact, GraphNode } from '../../domain/entities'
import type { AuditStatus } from '../../domain/types'
import { cn } from '../../lib/cn'
import { CATEGORY_META } from '../graph/categoryMeta'

const STATUS_BADGE_META: Record<AuditStatus, { label: string; className: string }> = {
  pending: {
    label: 'Pending',
    className:
      'border-amber-200 bg-amber-50 text-amber-800 dark:border-amber-800 dark:bg-amber-950/70 dark:text-amber-200',
  },
  approved: {
    label: 'Approved',
    className:
      'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-200',
  },
  dismissed: {
    label: 'Dismissed',
    className:
      'border-slate-200 bg-slate-100 text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300',
  },
}

export interface AuditGapCardProps {
  gap: AuditGap
  nodesById: Map<string, GraphNode>
  factsById: Map<string, EvidenceFact>
  isResolving: boolean
  onResolve: (id: string, status: Exclude<AuditStatus, 'pending'>) => void
}

export function AuditGapCard({
  gap,
  nodesById,
  factsById,
  isResolving,
  onResolve,
}: AuditGapCardProps) {
  const sourceNode = nodesById.get(gap.sourceNodeId)
  const targetNode = nodesById.get(gap.targetNodeId)
  const sourceMeta = sourceNode ? CATEGORY_META[sourceNode.category] : null
  const targetMeta = targetNode ? CATEGORY_META[targetNode.category] : null
  const statusMeta = STATUS_BADGE_META[gap.status]

  const supportingFacts = gap.supportingFactIds
    .map((factId) => factsById.get(factId))
    .filter((fact) => fact !== undefined)

  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3">
        {/* Proposed Triplet */}
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Link
            to={`/nodes/${gap.sourceNodeId}`}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-85',
              sourceMeta
                ? sourceMeta.badgeClass
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
            )}
          >
            {sourceMeta && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: sourceMeta.hex }}
                aria-hidden="true"
              />
            )}
            <span>{sourceNode?.label ?? gap.sourceNodeId}</span>
          </Link>

          <span className="inline-flex items-center gap-1.5 text-slate-400 dark:text-slate-500">
            <span className="h-px w-3 bg-current" aria-hidden="true" />
            <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2 py-0.5 font-mono text-[11px] font-semibold text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-200">
              {gap.proposedRelation} · {gap.proposedWeight.toFixed(2)}
            </span>
            <ArrowRight
              className="h-4 w-4 text-indigo-500 dark:text-indigo-400"
              aria-hidden="true"
            />
          </span>

          <Link
            to={`/nodes/${gap.targetNodeId}`}
            className={cn(
              'inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold transition-opacity hover:opacity-85',
              targetMeta
                ? targetMeta.badgeClass
                : 'border-slate-200 bg-slate-50 text-slate-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200',
            )}
          >
            {targetMeta && (
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: targetMeta.hex }}
                aria-hidden="true"
              />
            )}
            <span>{targetNode?.label ?? gap.targetNodeId}</span>
          </Link>
        </div>

        {/* Status Badge */}
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium',
            statusMeta.className,
          )}
        >
          {gap.status === 'pending' && <Clock className="h-3 w-3" aria-hidden="true" />}
          {gap.status === 'approved' && <CheckCircle2 className="h-3 w-3" aria-hidden="true" />}
          {gap.status === 'dismissed' && <XCircle className="h-3 w-3" aria-hidden="true" />}
          <span>{statusMeta.label}</span>
        </span>
      </div>

      {/* Rationale */}
      <p className="mt-3 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
        {gap.rationale}
      </p>

      {/* Supporting Facts */}
      {supportingFacts.length > 0 && (
        <div className="mt-4 space-y-1.5">
          <h3 className="text-xs font-semibold tracking-wide text-slate-500 uppercase dark:text-slate-400">
            Supporting Evidence ({supportingFacts.length})
          </h3>
          <ul className="space-y-1.5">
            {supportingFacts.map((fact) => (
              <li
                key={fact.id}
                className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-800/50 dark:text-slate-300"
              >
                <p className="font-medium text-slate-800 dark:text-slate-200">{fact.statement}</p>
                <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
                  Source: {fact.sourceTitle}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Actions / Resolution Status */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        {gap.status === 'pending' ? (
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              disabled={isResolving}
              onClick={() => onResolve(gap.id, 'approved')}
              className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-xs font-semibold text-white transition-colors bg-emerald-700 hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Check className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{isResolving ? 'Saving...' : 'Approve'}</span>
            </button>
            <button
              type="button"
              disabled={isResolving}
              onClick={() => onResolve(gap.id, 'dismissed')}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Dismiss</span>
            </button>
          </div>
        ) : gap.status === 'approved' ? (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-300">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
            <span>Edge created</span>
          </p>
        ) : (
          <p className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 dark:text-slate-400">
            <XCircle className="h-4 w-4" aria-hidden="true" />
            <span>Dismissed</span>
          </p>
        )}
      </div>
    </article>
  )
}
