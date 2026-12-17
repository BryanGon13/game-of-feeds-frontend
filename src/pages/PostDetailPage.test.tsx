import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/routes'
import { posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

const post = { ...posts[0]!, house_name: 'Targaryen' }

function renderPost(id = 1) {
  server.use(http.get('/api/posts/:id/', () => HttpResponse.json(post)))
  const router = createMemoryRouter(routes, { initialEntries: [`/posts/${id}`] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Post page', () => {
  it('shows the picture, title, author, house and date', async () => {
    renderPost()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Dragonstone at Dusk' }),
    ).toBeInTheDocument()
    expect(screen.getByRole('img', { name: 'Dragonstone at Dusk — by daenerys' })).toBeVisible()
    const article = screen.getByRole('article')
    // The first link is in the hero; "More from daenerys" links to the profile too
    expect(within(article).getAllByRole('link', { name: 'daenerys' })[0]).toHaveAttribute(
      'href',
      '/profiles/2',
    )
    expect(within(article).getByText('House Targaryen')).toBeInTheDocument()
    expect(within(article).getByText('09 Dec 2026')).toBeInTheDocument()
    expect(within(article).getByText('Fire and blood, and a really good sunset.')).toBeVisible()
  })

  it('uses a fallback heading when the post has no title', async () => {
    server.use(http.get('/api/posts/:id/', () => HttpResponse.json({ ...post, title: '' })))
    const router = createMemoryRouter(routes, { initialEntries: ['/posts/1'] })
    renderWithProviders(<RouterProvider router={router} />)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'A post by daenerys' }),
    ).toBeInTheDocument()
  })

  it('shows more posts from the same author, without this one', async () => {
    const requests = servePosts([1, 11, 12, 13, 14, 15].map((id) => makePost(id)))
    renderPost()
    const panel = await screen.findByRole('complementary', { name: 'More from daenerys' })

    const links = await within(panel).findAllByRole('link', { name: /Post 1\d/ })
    expect(links.map((link) => link.getAttribute('href'))).toEqual([
      '/posts/11',
      '/posts/12',
      '/posts/13',
      '/posts/14',
    ])
    expect(requests.at(-1)?.get('owner__profile')).toBe('2')
  })

  it('copies the link when sharing', async () => {
    const { user } = renderPost()
    const writeText = vi.spyOn(navigator.clipboard, 'writeText').mockResolvedValue()

    await user.click(await screen.findByRole('button', { name: 'Share' }))

    expect(writeText).toHaveBeenCalledWith('http://localhost:3000/posts/1')
    expect(await screen.findByText('Link copied')).toBeInTheDocument()
  })

  it('says the post is gone when it was deleted', async () => {
    server.use(
      http.get('/api/posts/:id/', () =>
        HttpResponse.json({ detail: 'No Post matches the given query.' }, { status: 404 }),
      ),
    )
    const router = createMemoryRouter(routes, { initialEntries: ['/posts/999'] })
    renderWithProviders(<RouterProvider router={router} />)
    expect(await screen.findByRole('heading', { name: 'This post is gone' })).toBeInTheDocument()
  })

  it('links back to the feed', async () => {
    renderPost()
    expect(await screen.findByRole('link', { name: 'Back to feed' })).toHaveAttribute('href', '/')
  })
})
