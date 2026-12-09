import { render, type RenderOptions } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ReactElement } from 'react'

/**
 * Renders a component the way the app does, and returns a `user`
 * for clicking and typing. Providers (router, data fetching) get
 * added here as those tickets land, so every test stays the same.
 */
export function renderWithProviders(ui: ReactElement, options?: RenderOptions) {
  return {
    user: userEvent.setup(),
    ...render(ui, options),
  }
}
