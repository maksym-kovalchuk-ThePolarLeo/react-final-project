import type { ReactElement, ReactNode } from 'react'
import { QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import { MemoryRouter, type MemoryRouterProps } from 'react-router'
import { createQueryClient } from '../queries/queryClient'

export interface RenderWithProvidersOptions extends Omit<RenderOptions, 'wrapper'> {
  withRouter?: boolean
  initialEntries?: MemoryRouterProps['initialEntries']
}

export function renderWithProviders(
  ui: ReactElement,
  { withRouter = true, initialEntries = ['/'], ...renderOptions }: RenderWithProvidersOptions = {},
) {
  const queryClient = createQueryClient()

  function Wrapper({ children }: { children: ReactNode }) {
    const content = withRouter ? (
      <MemoryRouter initialEntries={initialEntries}>{children}</MemoryRouter>
    ) : (
      children
    )

    return <QueryClientProvider client={queryClient}>{content}</QueryClientProvider>
  }

  return {
    queryClient,
    ...render(ui, { wrapper: Wrapper, ...renderOptions }),
  }
}
