import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { toColumns } from '@/components/posts/postLayout'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderFeed() {
  const router = createMemoryRouter(routes, { initialEntries: ['/'] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('toColumns', () => {
  it('puts each post in the shortest column, keeping their order within a column', () => {
    // ids 3, 4, 5 → shapes 4:5 (tall), square, 3:4 (tallest)
    const columns = toColumns(
      [3, 4, 5, 6].map((id) => makePost(id)),
      2,
    )
    expect(columns.map((column) => column.map((post) => post.id))).toEqual([
      [3, 6],
      [4, 5],
    ])
  })

  it('makes a single column on phones', () => {
    expect(toColumns([makePost(1), makePost(2)], 1)).toHaveLength(1)
  })
})

describe('Feed', () => {
  it('shows loading cards, then the posts', async () => {
    renderFeed()
    expect(await screen.findByRole('status', { name: 'Loading posts' })).toBeInTheDocument()

    const list = await screen.findByRole('region', { name: 'Latest posts' })
    const card = within(list).getByRole('link', { name: /Open post: Dragonstone at Dusk/ })
    expect(card).toHaveAttribute('href', '/posts/1')
    expect(within(list).getByRole('link', { name: 'daenerys' })).toHaveAttribute(
      'href',
      '/profiles/2',
    )
    expect(within(list).getByRole('button', { name: 'Like. 4.6k likes' })).toBeInTheDocument()
    expect(within(list).getByText('230')).toBeInTheDocument()
  })

  it('describes each image and asks Cloudinary for a smaller version', async () => {
    renderFeed()
    const image = await screen.findByRole('img', { name: 'Dragonstone at Dusk — by daenerys' })
    expect(image).toHaveAttribute(
      'src',
      'https://res.cloudinary.com/demo/image/upload/f_auto,q_auto,c_limit,w_960/dragonstone.jpg',
    )
    // No title: the caption describes it
    expect(screen.getByRole('img', { name: 'Cold up here. — by jon.snow' })).toBeInTheDocument()
  })

  it('loads the next page when asked, keeping the first page', async () => {
    const requests = servePosts(
      Array.from({ length: 13 }, (_, i) => makePost(i + 1)),
      10,
    )
    const { user } = renderFeed()
    const list = await screen.findByRole('region', { name: 'Latest posts' })
    expect(within(list).getAllByRole('article')).toHaveLength(10)

    await user.click(within(list).getByRole('button', { name: 'Load more posts' }))

    expect(await within(list).findByRole('link', { name: /Open post: Post 13/ })).toBeVisible()
    expect(within(list).getAllByRole('article')).toHaveLength(13)
    expect(within(list).queryByRole('button', { name: 'Load more posts' })).not.toBeInTheDocument()
    expect(requests.map((params) => params.get('page'))).toEqual(['1', '2'])
  })

  it('shows a friendly message when there are no posts', async () => {
    servePosts([])
    renderFeed()
    expect(await screen.findByRole('heading', { name: 'No posts yet' })).toBeInTheDocument()
  })

  it('offers to try again when loading fails', async () => {
    server.use(http.get('/api/posts/', () => new HttpResponse(null, { status: 500 })))
    const { user } = renderFeed()
    expect(await screen.findByText("We couldn't load the posts.")).toBeInTheDocument()

    servePosts([makePost(1)])
    await user.click(screen.getByRole('button', { name: 'Try again' }))
    expect(await screen.findByRole('link', { name: /Open post: Post 1/ })).toBeInTheDocument()
  })
})
