import type * as DTO from '../domain/dtos'

export const queryKeys = {
  nodes: {
    all: ['nodes'] as const,
    detail: (id: string) => ['nodes', 'detail', id] as const,
  },
  edges: {
    all: ['edges'] as const,
  },
  facts: {
    all: ['facts'] as const,
    list: (filters?: DTO.FactFilter) => ['facts', 'list', filters ?? {}] as const,
  },
  audit: {
    all: ['audit'] as const,
  },
} as const
