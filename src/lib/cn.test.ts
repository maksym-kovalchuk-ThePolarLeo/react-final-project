import { describe, expect, it } from 'vitest'
import { cn } from './cn'

describe('cn', () => {
  it('merges conditional classes and resolves Tailwind conflicts', () => {
    const isActive = true
    const isDisabled = false

    expect(
      cn(
        'px-4 py-2 bg-slate-200',
        isActive && 'font-bold',
        isDisabled && 'opacity-50',
        'px-6 bg-indigo-600',
      ),
    ).toBe('py-2 font-bold px-6 bg-indigo-600')
  })
})
