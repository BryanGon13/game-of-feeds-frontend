import { screen, waitFor } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { renderWithProviders } from '@/test/render'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return renderWithProviders(<RouterProvider router={router} />)
}

describe('Page titles', () => {
  it.each([
    ['/', 'Game of Feeds'],
    ['/?q=arya', '“arya” · Game of Feeds'],
    ['/posts/1', 'Dragonstone at Dusk · Game of Feeds'],
    ['/profiles/1', 'Jon Snow · Game of Feeds'],
    ['/houses', 'The Great Houses · Game of Feeds'],
    ['/liked', 'Liked · Game of Feeds'],
    ['/posts/new', 'New post · Game of Feeds'],
    ['/does-not-exist', 'Page not found · Game of Feeds'],
  ])('%s → "%s"', async (path, title) => {
    renderAt(path)
    await screen.findByRole('heading', { level: 1 })
    await waitFor(() => expect(document.title).toBe(title))
  })
})
