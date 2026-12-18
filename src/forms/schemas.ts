import { z } from 'zod'
import { NODE_CATEGORIES } from '../domain/types'

export const nodeFormSchema = z.object({
  label: z
    .string()
    .trim()
    .min(2, 'Label must be at least 2 characters')
    .max(80, 'Label is too long'),
  category: z.enum(NODE_CATEGORIES),
  description: z
    .string()
    .trim()
    .min(10, 'Description must be at least 10 characters')
    .max(600, 'Description is too long'),
  aliasesText: z.string().max(250, 'Aliases text is too long'),
})

export const factFormSchema = z.object({
  statement: z
    .string()
    .trim()
    .min(10, 'Statement must be at least 10 characters')
    .max(300, 'Statement is too long'),
  sourceTitle: z
    .string()
    .trim()
    .min(3, 'Source title is required')
    .max(150, 'Source title is too long'),
  rawExcerpt: z
    .string()
    .trim()
    .min(20, 'Raw excerpt must be at least 20 characters')
    .max(2000, 'Raw excerpt is too long'),
  nodeIds: z.array(z.string()).min(1, 'Select at least one linked node'),
  confidence: z
    .number({ message: 'Enter a valid number between 0 and 1' })
    .min(0, 'Must be at least 0')
    .max(1, 'Must be at most 1'),
  verified: z.boolean(),
})

export type NodeFormValues = z.infer<typeof nodeFormSchema>
export type FactFormValues = z.infer<typeof factFormSchema>

export function parseAliases(raw: string): string[] {
  const seen = new Set<string>()
  const aliases: string[] = []

  for (const item of raw.split(',')) {
    const trimmed = item.trim()
    if (!trimmed) continue

    const normalized = trimmed.toLowerCase()
    if (seen.has(normalized)) continue

    seen.add(normalized)
    aliases.push(trimmed)
  }

  return aliases
}
