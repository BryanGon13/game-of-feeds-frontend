import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/routes'
import { posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

/** jsdom can't decode images, so pretend every picture is this size */
let fakeSize = { width: 1200, height: 800 }
class FakeImage {
  naturalWidth = 0
  naturalHeight = 0
  private listeners: Record<string, () => void> = {}
  addEventListener(type: string, listener: () => void) {
    this.listeners[type] = listener
  }
  set src(_: string) {
    this.naturalWidth = fakeSize.width
    this.naturalHeight = fakeSize.height
    queueMicrotask(() => this.listeners.load?.())
  }
}

beforeEach(() => {
  fakeSize = { width: 1200, height: 800 }
  vi.stubGlobal('Image', FakeImage)
})
afterEach(() => vi.unstubAllGlobals())

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Edit post', () => {
  const mine = { ...posts[0]!, is_owner: true }

  it('opens pre-filled and saves the changes, keeping the picture', async () => {
    let sent: FormData | undefined
    server.use(
      http.get('/api/posts/1/', () => HttpResponse.json(mine)),
      http.put('/api/posts/1/', async ({ request }) => {
        sent = await request.formData()
        return HttpResponse.json({ ...mine, title: 'Dragonstone at Dawn' })
      }),
    )
    const { user, router } = renderAt('/posts/1/edit')

    const title = await screen.findByLabelText('Title (optional)')
    expect(title).toHaveValue('Dragonstone at Dusk')
    expect(screen.getByLabelText('Caption')).toHaveValue(mine.caption)
    expect(screen.getByRole('img', { name: 'Preview of your post' })).toBeInTheDocument()

    await user.clear(title)
    await user.type(title, 'Dragonstone at Dawn')
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/posts/1'))
    expect(sent?.get('title')).toBe('Dragonstone at Dawn')
    expect(sent?.has('image')).toBe(false)
  })

  it("won't let you edit someone else's post", async () => {
    server.use(http.get('/api/posts/1/', () => HttpResponse.json({ ...mine, is_owner: false })))
    renderAt('/posts/1/edit')
    expect(
      await screen.findByRole('heading', { name: "You can't edit this post" }),
    ).toBeInTheDocument()
  })
})

describe('Delete post', () => {
  it('only shows the menu to the owner', async () => {
    renderAt('/posts/1')
    await screen.findByRole('heading', { level: 1, name: 'Dragonstone at Dusk' })
    expect(screen.queryByRole('button', { name: 'Post options' })).toBeNull()
  })

  it('asks first, then deletes and goes back to the feed without the post', async () => {
    let deleted = false
    servePosts([makePost(1, { title: 'Dragonstone at Dusk' }), makePost(2)])
    server.use(
      http.get('/api/posts/1/', () => HttpResponse.json({ ...posts[0], is_owner: true })),
      http.delete('/api/posts/1/', () => {
        deleted = true
        return new HttpResponse(null, { status: 204 })
      }),
    )
    const { user, router } = renderAt('/posts/1')

    await user.click(await screen.findByRole('button', { name: 'Post options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Delete post' }))
    expect(screen.getByText("Delete this post? This can't be undone.")).toBeInTheDocument()
    servePosts([makePost(2)])
    await user.click(screen.getByRole('button', { name: 'Delete' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/'))
    expect(deleted).toBe(true)
    const list = await screen.findByRole('region', { name: 'Latest posts' })
    expect(within(list).queryByRole('link', { name: /Dragonstone at Dusk/ })).toBeNull()
    expect(await screen.findByText('Post deleted')).toBeInTheDocument()
  })

  it('opens the edit page from the menu', async () => {
    server.use(http.get('/api/posts/1/', () => HttpResponse.json({ ...posts[0], is_owner: true })))
    const { user, router } = renderAt('/posts/1')
    await user.click(await screen.findByRole('button', { name: 'Post options' }))
    await user.click(await screen.findByRole('menuitem', { name: 'Edit post' }))
    await waitFor(() => expect(router.state.location.pathname).toBe('/posts/1/edit'))
  })
})
