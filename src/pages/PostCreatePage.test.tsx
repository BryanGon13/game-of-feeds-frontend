import { screen, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/routes'
import { server } from '@/test/msw/server'
import { makePost } from '@/test/posts'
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

const photo = (bytes = 5000, type = 'image/jpeg') =>
  new File([new Uint8Array(bytes)], 'sunset.jpg', { type })

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Create post', () => {
  it('previews the picture and publishes it with the title and caption', async () => {
    let sent: FormData | undefined
    server.use(
      http.post('/api/posts/', async ({ request }) => {
        sent = await request.formData()
        return HttpResponse.json(makePost(99, { title: 'Sunset', is_owner: true }), { status: 201 })
      }),
      http.get('/api/posts/99/', () => HttpResponse.json(makePost(99, { title: 'Sunset' }))),
    )
    const { user, router } = renderAt('/posts/new')

    await user.upload(await screen.findByLabelText('Choose an image'), photo())
    expect(await screen.findByRole('img', { name: 'Preview of your post' })).toHaveAttribute(
      'src',
      expect.stringMatching(/^blob:/),
    )
    await user.type(screen.getByLabelText('Title (optional)'), 'Sunset')
    await user.type(screen.getByLabelText('Caption'), 'Gold over the bay')
    await user.click(screen.getByRole('button', { name: 'Publish' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/posts/99'))
    expect(sent?.get('title')).toBe('Sunset')
    expect(sent?.get('caption')).toBe('Gold over the bay')
    expect(sent?.get('image')).toHaveProperty('name', 'sunset.jpg')
    expect(await screen.findByText('Posted')).toBeInTheDocument()
  })

  it('needs a picture', async () => {
    const { user } = renderAt('/posts/new')
    await user.click(await screen.findByRole('button', { name: 'Publish' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Choose an image for your post.')
  })

  it('refuses pictures that are too big before uploading', async () => {
    let uploaded = false
    server.use(
      http.post('/api/posts/', () => {
        uploaded = true
        return HttpResponse.json({})
      }),
    )
    const { user } = renderAt('/posts/new')
    const input = await screen.findByLabelText('Choose an image')

    await user.upload(input, photo(3 * 1024 * 1024))
    expect(await screen.findByRole('alert')).toHaveTextContent('That image is 3.0MB')

    fakeSize = { width: 6000, height: 4000 }
    await user.upload(input, photo())
    expect(await screen.findByRole('alert')).toHaveTextContent('6000×4000px')

    expect(screen.queryByRole('img', { name: 'Preview of your post' })).toBeNull()
    expect(uploaded).toBe(false)
  })

  it('counts the title characters and stops at 80', async () => {
    const { user } = renderAt('/posts/new')
    const title = await screen.findByLabelText('Title (optional)')
    await user.type(title, 'Winter')
    expect(screen.getByText('6/80')).toBeInTheDocument()
    expect(title).toHaveAttribute('maxLength', '80')
  })

  it('shows the server error next to the picture', async () => {
    server.use(
      http.post('/api/posts/', () =>
        HttpResponse.json({ image: ['Image size is larger than 2MB!'] }, { status: 400 }),
      ),
    )
    const { user, router } = renderAt('/posts/new')
    await user.upload(await screen.findByLabelText('Choose an image'), photo())
    await user.click(screen.getByRole('button', { name: 'Publish' }))

    expect(await screen.findByRole('alert')).toHaveTextContent('Image size is larger than 2MB!')
    expect(router.state.location.pathname).toBe('/posts/new')
    expect(screen.getByRole('button', { name: 'Publish' })).toBeEnabled()
  })
})
