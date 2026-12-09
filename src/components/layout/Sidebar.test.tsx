import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { profile } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  const utils = renderWithProviders(<RouterProvider router={router} />)
  return { router, ...utils, sidebar: () => screen.getByRole('complementary', { name: 'Sidebar' }) }
}

/** The layout loads lazily, so wait for the sidebar before looking inside it */
async function findSidebar() {
  return screen.findByRole('complementary', { name: 'Sidebar' })
}

function signedOut() {
  server.use(
    http.get('/api/dj-rest-auth/user/', () => new HttpResponse(null, { status: 401 })),
    http.post('/api/dj-rest-auth/token/refresh/', () => new HttpResponse(null, { status: 401 })),
  )
}

describe('Sidebar', () => {
  it('shows the logo linking home', async () => {
    const { sidebar } = renderApp('/liked')
    await screen.findByRole('heading', { name: 'Liked' })
    expect(within(sidebar()).getByRole('link', { name: 'Game of Feeds' })).toHaveAttribute(
      'href',
      '/',
    )
  })

  it("shows the signed-in user's profile card with their counts", async () => {
    renderApp()
    const card = await within(await findSidebar()).findByRole('region', { name: 'Your profile' })

    expect(within(card).getByRole('link', { name: 'Jon Snow' })).toHaveAttribute(
      'href',
      '/profiles/1',
    )
    expect(within(card).getByText('@jon.snow · House Stark')).toBeInTheDocument()
    expect(within(card).getByText('46')).toBeInTheDocument()
    expect(within(card).getByText('2.8k')).toBeInTheDocument()
    expect(within(card).getByText('526')).toBeInTheDocument()
    expect(within(card).getByText('Followers')).toBeInTheDocument()
  })

  it('leaves the house out when the user has not picked one', async () => {
    server.use(
      http.get('/api/profiles/:id/', () =>
        HttpResponse.json({ ...profile, house: null, house_name: undefined }),
      ),
    )
    renderApp()
    const card = await within(await findSidebar()).findByRole('region', { name: 'Your profile' })
    expect(within(card).getByText('@jon.snow')).toBeInTheDocument()
  })

  it('shows every link and Log out when signed in', async () => {
    const { sidebar } = renderApp()
    await within(await findSidebar()).findByRole('region', { name: 'Your profile' })
    const nav = within(sidebar()).getByRole('navigation', { name: 'Main' })

    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Home', 'Following', 'Liked', 'Houses'])
    expect(within(sidebar()).getByRole('button', { name: 'Log out' })).toBeInTheDocument()
    expect(within(sidebar()).queryByText('Notifications')).not.toBeInTheDocument()
  })

  it('shows Sign in / Sign up and hides account-only links when signed out', async () => {
    signedOut()
    const { sidebar } = renderApp()
    const card = await within(await findSidebar()).findByRole('region', {
      name: 'Join Game of Feeds',
    })

    expect(within(card).getByRole('link', { name: 'Sign in' })).toHaveAttribute('href', '/signin')
    expect(within(card).getByRole('link', { name: 'Sign up' })).toHaveAttribute('href', '/signup')

    const nav = within(sidebar()).getByRole('navigation', { name: 'Main' })
    expect(
      within(nav)
        .getAllByRole('link')
        .map((link) => link.textContent),
    ).toEqual(['Home', 'Houses'])
    expect(within(sidebar()).queryByRole('button', { name: 'Log out' })).not.toBeInTheDocument()
  })

  it('logs out, then shows the signed-out card on the home feed', async () => {
    let loggedOut = false
    server.use(
      http.post('/api/dj-rest-auth/logout/', () => {
        loggedOut = true
        return HttpResponse.json({})
      }),
    )
    const { user, router, sidebar } = renderApp('/liked')
    await within(await findSidebar()).findByRole('region', { name: 'Your profile' })

    await user.click(within(sidebar()).getByRole('button', { name: 'Log out' }))

    expect(
      await within(await findSidebar()).findByRole('region', { name: 'Join Game of Feeds' }),
    ).toBeInTheDocument()
    expect(loggedOut).toBe(true)
    expect(router.state.location.pathname).toBe('/')
  })
})
