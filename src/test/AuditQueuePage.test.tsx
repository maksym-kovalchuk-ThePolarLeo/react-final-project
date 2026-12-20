import { screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import { fetchEdges } from '../api/graphApi'
import { setMockNetworkConfig } from '../mocks/networkConfig'
import { AuditQueuePage } from '../pages/AuditQueuePage'
import { usePendingAuditCount } from '../queries/useAuditQueries'
import { renderWithProviders } from './renderWithProviders'

function PendingAuditCountProbe() {
  const { data: pendingCount = 0 } = usePendingAuditCount()
  return <span data-testid="pending-audit-count">{pendingCount}</span>
}

describe('AuditQueuePage', () => {
  it('renders skeleton, loads 5 proposals, approves a pending proposal, creates edge, and decrements pending count', async () => {
    const user = userEvent.setup()

    renderWithProviders(
      <>
        <PendingAuditCountProbe />
        <AuditQueuePage />
      </>,
    )

    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument()

    expect(await screen.findByRole('heading', { name: 'HITL Topology Audit' })).toBeInTheDocument()

    const cards = screen.getAllByRole('article')
    expect(cards).toHaveLength(5)
    expect(screen.getByRole('button', { name: 'All (5)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Pending (4)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Approved (0)' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Dismissed (1)' })).toBeInTheDocument()
    expect(screen.getByTestId('pending-audit-count')).toHaveTextContent('4')

    const edgesBefore = await fetchEdges()

    const approveButton = within(cards[0]).getByRole('button', { name: 'Approve' })
    await user.click(approveButton)

    await waitFor(() => {
      expect(within(cards[0]).getByText('Approved')).toBeInTheDocument()
      expect(within(cards[0]).getByText('Edge created')).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Pending (3)' })).toBeInTheDocument()
      expect(screen.getByRole('button', { name: 'Approved (1)' })).toBeInTheDocument()
      expect(screen.getByTestId('pending-audit-count')).toHaveTextContent('3')
    })

    const edgesAfter = await fetchEdges()
    expect(edgesAfter).toHaveLength(edgesBefore.length + 1)
  })

  it('displays error alert on 500 and recovers after Retry', async () => {
    const user = userEvent.setup()
    setMockNetworkConfig({ errorMode: '500' })

    renderWithProviders(<AuditQueuePage />)

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Simulated 500 Internal Server Error')

    setMockNetworkConfig({ errorMode: 'none' })
    await user.click(screen.getByRole('button', { name: 'Retry' }))

    expect(await screen.findByRole('heading', { name: 'HITL Topology Audit' })).toBeInTheDocument()
    expect(screen.getAllByRole('article')).toHaveLength(5)
  })
})
