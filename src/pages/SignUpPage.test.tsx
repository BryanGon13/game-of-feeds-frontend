import { screen } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { currentUser } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function renderSignUp() {
  signedOut()
  const router = createMemoryRouter(routes, { initialEntries: ['/signup'] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

async function fillIn(
  user: ReturnType<typeof renderSignUp>['user'],
  {
    username = 'arya',
    password = 'valarmorghulis',
    confirm,
  }: { username?: string; password?: string; confirm?: string } = {},
) {
  await user.type(await screen.findByLabelText('Username'), username)
  await user.type(screen.getByLabelText('Password'), password)
  await user.type(screen.getByLabelText('Confirm password'), confirm ?? password)
  await user.click(screen.getByRole('button', { name: 'Create account' }))
}

describe('Sign up page', () => {
  it('checks the passwords in the browser first', async () => {
    const { user } = renderSignUp()
    await fillIn(user, { password: '12345678', confirm: 'different1' })

    expect(await screen.findByText('Use some letters, not only numbers')).toBeInTheDocument()
    expect(screen.getByText("The passwords don't match")).toBeInTheDocument()
  })

  it('creates the account, signs in automatically and lands on the feed', async () => {
    const calls: string[] = []
    server.use(
      http.post('/api/dj-rest-auth/registration/', async ({ request }) => {
        calls.push(`register ${JSON.stringify(await request.json())}`)
        return HttpResponse.json({}, { status: 201 })
      }),
      http.post('/api/dj-rest-auth/login/', async ({ request }) => {
        calls.push(`login ${JSON.stringify(await request.json())}`)
        return HttpResponse.json({ user: { ...currentUser, username: 'arya' } })
      }),
    )
    const { user, router } = renderSignUp()
    await fillIn(user)

    expect(await screen.findByRole('heading', { level: 1, name: 'Feed' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/')
    expect(calls).toEqual([
      'register {"username":"arya","password1":"valarmorghulis","password2":"valarmorghulis"}',
      'login {"username":"arya","password":"valarmorghulis"}',
    ])
  })

  it('shows "username taken" and "too common" next to the right boxes', async () => {
    server.use(
      http.post('/api/dj-rest-auth/registration/', () =>
        HttpResponse.json(
          {
            username: ['A user with that username already exists.'],
            password1: ['This password is too common.'],
          },
          { status: 400 },
        ),
      ),
    )
    const { user, router } = renderSignUp()
    await fillIn(user, { password: 'password123' })

    expect(await screen.findByText('A user with that username already exists.')).toBeInTheDocument()
    expect(screen.getByText('This password is too common.')).toBeInTheDocument()
    expect(screen.getByLabelText('Username')).toHaveAttribute('aria-invalid', 'true')
    expect(router.state.location.pathname).toBe('/signup')
  })
})
