import { useState } from 'react'
import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { fetchNodes } from '../api/graphApi'
import type * as DTO from '../domain/dtos'
import { NodeForm } from '../forms/NodeForm'
import { setMockNetworkConfig } from '../mocks/networkConfig'
import { useCreateNodeMutation } from '../queries/useGraphQueries'
import { renderWithProviders } from './renderWithProviders'

function CreateNodeFormHarness({ onCreated }: { onCreated?: (id: string) => void }) {
  const createNodeMutation = useCreateNodeMutation()
  const [serverError, setServerError] = useState<string | null>(null)

  const handleSubmit = async (input: DTO.CreateNodeInput) => {
    setServerError(null)
    try {
      const created = await createNodeMutation.mutateAsync(input)
      onCreated?.(created.id)
    } catch (error) {
      setServerError(error instanceof Error ? error.message : 'Unexpected server error')
    }
  }

  return (
    <NodeForm
      onSubmit={handleSubmit}
      isSubmitting={createNodeMutation.isPending}
      serverError={serverError}
      submitLabel="Create Node"
    />
  )
}

describe('NodeForm', () => {
  it('validates empty fields with Zod and wires ARIA error attributes', async () => {
    const user = userEvent.setup()
    const onSubmit = vi.fn()

    renderWithProviders(<NodeForm onSubmit={onSubmit} />, { withRouter: false })

    await user.click(screen.getByRole('button', { name: 'Create Node' }))

    const labelInput = screen.getByLabelText('Label')
    await waitFor(() => {
      expect(labelInput).toHaveAttribute('aria-invalid', 'true')
    })

    const describedById = labelInput.getAttribute('aria-describedby')
    expect(describedById).toBeTruthy()

    const errorElement = document.getElementById(describedById!)
    expect(errorElement).not.toBeNull()
    expect(errorElement).toHaveAttribute('role', 'alert')
    expect(errorElement).toHaveTextContent('Label must be at least 2 characters')
    expect(onSubmit).not.toHaveBeenCalled()
  })

  it('submits a valid node via TanStack Query and MSW and persists 16 nodes', async () => {
    const user = userEvent.setup()
    const onCreated = vi.fn()

    renderWithProviders(<CreateNodeFormHarness onCreated={onCreated} />, { withRouter: false })

    await user.type(screen.getByLabelText('Label'), 'Query Rewriter')
    await user.selectOptions(screen.getByLabelText('Category'), 'pipeline')
    await user.type(
      screen.getByLabelText('Description'),
      'Rewrites ambiguous user queries into focused search queries for higher recall.',
    )
    await user.type(screen.getByLabelText('Aliases'), 'Rewriter, Query Expansion')

    await user.click(screen.getByRole('button', { name: 'Create Node' }))

    await waitFor(() => {
      expect(onCreated).toHaveBeenCalledTimes(1)
    })

    const nodes = await fetchNodes()
    expect(nodes).toHaveLength(16)
    expect(nodes).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          label: 'Query Rewriter',
          category: 'pipeline',
          aliases: ['Rewriter', 'Query Expansion'],
        }),
      ]),
    )
  })

  it('shows server error alert banner when MSW responds with 500', async () => {
    const user = userEvent.setup()
    setMockNetworkConfig({ errorMode: '500' })

    renderWithProviders(<CreateNodeFormHarness />, { withRouter: false })

    await user.type(screen.getByLabelText('Label'), 'Query Rewriter')
    await user.type(
      screen.getByLabelText('Description'),
      'Rewrites ambiguous user queries into focused search queries for higher recall.',
    )

    await user.click(screen.getByRole('button', { name: 'Create Node' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Simulated 500 Internal Server Error')
  })
})
