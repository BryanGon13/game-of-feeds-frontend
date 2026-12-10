import { act, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderFeed(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Feed search', () => {
  it('searches 300ms after you stop typing and keeps it in the address', async () => {
    const requests = servePosts([makePost(1)])
    const { user, router } = renderFeed()
    await screen.findByRole('region', { name: 'Latest posts' })

    await user.type(screen.getByRole('searchbox', { name: 'Search posts' }), 'arya')

    await screen.findByRole('region', { name: 'Latest posts' })
    await act(() => new Promise((resolve) => setTimeout(resolve, 400)))
    expect(router.state.location.search).toBe('?q=arya')
    const searches = requests.map((params) => params.get('search'))
    expect(searches).toContain('arya')
    // Not one request per letter
    expect(searches.filter((value) => value !== null)).toEqual(['arya'])
  })

  it('opens with the search from the address', async () => {
    const requests = servePosts([makePost(1)])
    renderFeed('/?q=jon&tab=popular')

    expect(await screen.findByRole('searchbox', { name: 'Search posts' })).toHaveValue('jon')
    await screen.findByRole('region', { name: 'Popular posts' })
    expect(requests.at(-1)?.get('search')).toBe('jon')
    expect(requests.at(-1)?.get('ordering')).toBe('-likes_count')
  })

  it('says when nothing matches', async () => {
    servePosts([])
    renderFeed('/?q=hodor')
    expect(
      await screen.findByRole('heading', { name: 'No posts found for “hodor”' }),
    ).toBeInTheDocument()
  })

  it('jumps into the box when you press "/"', async () => {
    servePosts([makePost(1)])
    const { user } = renderFeed()
    const box = await screen.findByRole('searchbox', { name: 'Search posts' })

    await user.keyboard('/')

    expect(box).toHaveFocus()
    expect(box).toHaveValue('')
  })

  it('clears with the × button or Escape', async () => {
    servePosts([makePost(1)])
    const { user } = renderFeed('/?q=jon')
    const box = await screen.findByRole('searchbox', { name: 'Search posts' })

    await user.click(screen.getByRole('button', { name: 'Clear search' }))
    expect(box).toHaveValue('')
    expect(box).toHaveFocus()

    await user.type(box, 'sam{Escape}')
    expect(box).toHaveValue('')
  })
})
