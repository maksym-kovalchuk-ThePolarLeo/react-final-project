export const NODE_CATEGORIES = ['model', 'retrieval', 'pipeline', 'storage', 'evaluation'] as const

export type NodeCategory = (typeof NODE_CATEGORIES)[number]

export const EDGE_RELATIONS = [
  'USES',
  'MITIGATES',
  'DEPENDS_ON',
  'PRODUCES',
  'EXTENDS',
  'EVALUATES',
  'PART_OF',
] as const

export type EdgeRelation = (typeof EDGE_RELATIONS)[number]

export const AUDIT_STATUSES = ['pending', 'approved', 'dismissed'] as const

export type AuditStatus = (typeof AUDIT_STATUSES)[number]

export const QUERY_HOPS = [1, 2] as const

export type QueryHops = (typeof QUERY_HOPS)[number]
