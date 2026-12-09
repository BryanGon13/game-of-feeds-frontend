import { QueryClientProvider } from '@tanstack/react-query'
import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement, ReactNode } from 'react'
import { createQueryClient } from '@/lib/queryClient'

/**
 * Renders a component the way the app does, and returns a `user`
 * for clicking and typing. Each test gets its own data cache with
 * retries off, so tests never affect each other or wait on retries.
 */
export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  const queryClient = createQueryClient()
  queryClient.setDefaultOptions({ queries: { retry: false, staleTime: 0 } })

  function Providers({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  }

  return {
    user: userEvent.setup(),
    queryClient,
    ...render(ui, { wrapper: Providers, ...options }),
  }
}
