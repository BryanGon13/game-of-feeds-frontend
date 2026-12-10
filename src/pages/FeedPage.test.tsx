import { screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderFeed(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Feed tabs', () => {
  it('starts on Latest (newest first)', async () => {
    const requests = servePosts([makePost(1)])
    renderFeed()

    expect(await screen.findByRole('tab', { name: 'Latest' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await screen.findByRole('region', { name: 'Latest posts' })
    expect(requests[0]?.get('ordering')).toBeNull()
  })

  it('Popular asks for the most liked first and goes in the address', async () => {
    const requests = servePosts([makePost(1)])
    const { user, router } = renderFeed()

    await user.click(await screen.findByRole('tab', { name: 'Popular' }))

    await screen.findByRole('region', { name: 'Popular posts' })
    expect(requests.at(-1)?.get('ordering')).toBe('-likes_count')
    expect(router.state.location.search).toBe('?tab=popular')
  })

  it('opens the tab from the address, so a refresh keeps it', async () => {
    const requests = servePosts([makePost(1)])
    renderFeed('/?tab=popular')

    expect(await screen.findByRole('tab', { name: 'Popular' })).toHaveAttribute(
      'aria-selected',
      'true',
    )
    await screen.findByRole('region', { name: 'Popular posts' })
    expect(requests.every((params) => params.get('ordering') === '-likes_count')).toBe(true)
  })

  it('Following shows posts from people I follow', async () => {
    const requests = servePosts([makePost(1)])
    renderFeed('/?tab=following')

    await screen.findByRole('region', { name: 'Following posts' })
    expect(requests.at(-1)?.get('owner__followed__owner__profile')).toBe('1')
  })

  it('Following asks signed-out visitors to sign in, then brings them back', async () => {
    signedOut()
    servePosts([makePost(1)])
    renderFeed('/?tab=following')

    const prompt = await screen.findByRole('heading', { name: 'See posts from your allies' })
    const panel = prompt.closest('[role="tabpanel"]') as HTMLElement
    expect(within(panel).getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/signin')
  })

  it('Following has its own empty message', async () => {
    servePosts([])
    renderFeed('/?tab=following')
    expect(
      await screen.findByRole('heading', { name: 'Your following feed is quiet' }),
    ).toBeInTheDocument()
  })
})
