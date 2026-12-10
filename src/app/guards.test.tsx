import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function renderAt(path: string, state?: unknown) {
  const router = createMemoryRouter(routes, { initialEntries: [{ pathname: path, state }] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('RequireAuth', () => {
  it.each(['/following', '/liked', '/posts/new', '/posts/5/edit', '/profiles/1/edit'])(
    'sends signed-out visitors from %s to sign in, remembering where they were going',
    async (path) => {
      signedOut()
      const { router } = renderAt(path)

      expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
      expect(router.state.location.pathname).toBe('/signin')
      expect(router.state.location.state).toEqual({
        from: { pathname: path, search: '', hash: '' },
      })
    },
  )

  it('lets signed-in users in', async () => {
    const { router } = renderAt('/liked')
    expect(await screen.findByRole('heading', { level: 1, name: 'Liked' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/liked')
  })

  it.each([
    ['/', 'Feed'],
    ['/houses', 'The Great Houses'],
    ['/posts/5', 'Dragonstone at Dusk'],
    ['/profiles/1', 'Profile 1'],
  ])('lets signed-out visitors browse %s', async (path, title) => {
    signedOut()
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })
})

describe('RedirectIfSignedIn', () => {
  it.each(['/signin', '/signup'])('sends signed-in users from %s to the feed', async (path) => {
    const { router } = renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
  })

  it('sends them back to the page they were trying to open', async () => {
    const { router } = renderAt('/signin', { from: { pathname: '/liked', search: '', hash: '' } })
    expect(await screen.findByRole('heading', { level: 1, name: 'Liked' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/liked')
  })
})

describe('Sign out', () => {
  it('stays signed out after a refresh and private pages send you to sign in', async () => {
    let signedIn = true
    server.use(
      http.get('/api/dj-rest-auth/user/', () =>
        signedIn
          ? HttpResponse.json({
              pk: 1,
              username: 'jon.snow',
              email: '',
              first_name: '',
              last_name: '',
              profile_id: 1,
              profile_image: '',
            })
          : new HttpResponse(null, { status: 401 }),
      ),
      http.post('/api/dj-rest-auth/token/refresh/', () =>
        signedIn ? HttpResponse.json({}) : new HttpResponse(null, { status: 401 }),
      ),
      http.post('/api/dj-rest-auth/logout/', () => {
        signedIn = false
        return HttpResponse.json({})
      }),
    )

    const first = renderAt('/liked')
    await screen.findByRole('heading', { level: 1, name: 'Liked' })
    const [logOut] = await screen.findAllByRole('button', { name: 'Log out' })
    await first.user.click(logOut!)
    await screen.findByRole('heading', { level: 1, name: 'Feed' })
    first.unmount()

    // "Refresh": a brand-new app with an empty cache asks the server again
    const second = renderAt('/liked')
    expect(await screen.findByRole('heading', { name: 'Welcome back' })).toBeInTheDocument()
    expect(second.router.state.location.pathname).toBe('/signin')
  })
})
