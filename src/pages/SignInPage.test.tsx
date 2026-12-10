import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { currentUser } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function renderSignIn(state?: unknown) {
  signedOut()
  const router = createMemoryRouter(routes, { initialEntries: [{ pathname: '/signin', state }] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Sign in page', () => {
  it('asks for both fields before sending anything', async () => {
    let called = false
    server.use(
      http.post('/api/dj-rest-auth/login/', () => {
        called = true
        return HttpResponse.json({ user: currentUser })
      }),
    )
    const { user } = renderSignIn()
    await user.click(await screen.findByRole('button', { name: 'Sign in' }))

    expect(await screen.findByText('Enter your username')).toBeInTheDocument()
    expect(screen.getByText('Enter your password')).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true')
    expect(called).toBe(false)
  })

  it('signs in and goes to the feed', async () => {
    let sent: unknown
    server.use(
      http.post('/api/dj-rest-auth/login/', async ({ request }) => {
        sent = await request.json()
        server.use(http.get('/api/dj-rest-auth/user/', () => HttpResponse.json(currentUser)))
        return HttpResponse.json({ user: currentUser })
      }),
    )
    const { user, router } = renderSignIn()

    await user.type(await screen.findByLabelText('Username'), 'jon.snow')
    await user.type(screen.getByLabelText('Password'), 'winteriscoming')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(sent).toEqual({ username: 'jon.snow', password: 'winteriscoming' })
  })

  it('returns to the page they were trying to open', async () => {
    server.use(
      http.post('/api/dj-rest-auth/login/', () => HttpResponse.json({ user: currentUser })),
    )
    const { user, router } = renderSignIn({ from: { pathname: '/liked', search: '', hash: '' } })

    await user.type(await screen.findByLabelText('Username'), 'jon.snow')
    await user.type(screen.getByLabelText('Password'), 'winteriscoming')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Liked' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/liked')
  })

  it('shows the API error when the details are wrong', async () => {
    server.use(
      http.post('/api/dj-rest-auth/login/', () =>
        HttpResponse.json(
          { non_field_errors: ['Unable to log in with provided credentials.'] },
          { status: 400 },
        ),
      ),
    )
    const { user, router } = renderSignIn()

    await user.type(await screen.findByLabelText('Username'), 'jon.snow')
    await user.type(screen.getByLabelText('Password'), 'wrong')
    await user.click(screen.getByRole('button', { name: 'Sign in' }))

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to log in with provided credentials.',
    )
    expect(router.state.location.pathname).toBe('/signin')
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeEnabled()
  })

  it('links to sign up', async () => {
    renderSignIn()
    expect(await screen.findByRole('link', { name: 'Create an account' })).toHaveAttribute(
      'href',
      '/signup',
    )
  })
})
