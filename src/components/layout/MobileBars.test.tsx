import { screen, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

function renderApp(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

/** The layout loads lazily, so wait for the bars before looking inside them */
const findTabBar = () => screen.findByRole('navigation', { name: 'Tabs' })
const findTopBar = () => screen.findByRole('banner')

function signedOut() {
  server.use(
    http.get('/api/dj-rest-auth/user/', () => new HttpResponse(null, { status: 401 })),
    http.post('/api/dj-rest-auth/token/refresh/', () => new HttpResponse(null, { status: 401 })),
  )
}

const tabNames = (tabBar: HTMLElement) =>
  within(tabBar)
    .getAllByRole('link')
    .map((link) => link.getAttribute('aria-label'))

describe('Mobile top bar', () => {
  it('shows the logo linking home', async () => {
    renderApp()
    const topBar = await findTopBar()
    expect(within(topBar).getByRole('link', { name: 'Game of Feeds' })).toHaveAttribute('href', '/')
  })

  it('offers Log out when signed in', async () => {
    renderApp()
    const topBar = await findTopBar()
    expect(await within(topBar).findByRole('button', { name: 'Log out' })).toBeInTheDocument()
  })

  it('offers Sign in when signed out', async () => {
    signedOut()
    renderApp()
    const topBar = await findTopBar()
    expect(await within(topBar).findByRole('link', { name: 'Sign in' })).toHaveAttribute(
      'href',
      '/signin',
    )
  })
})

describe('Mobile tab bar', () => {
  it('shows Home, Houses, Add post, Liked and Profile when signed in', async () => {
    renderApp()
    const tabBar = await findTabBar()
    await within(tabBar).findByRole('link', { name: 'Profile' })

    expect(tabNames(tabBar)).toEqual(['Home', 'Houses', 'Add post', 'Liked', 'Profile'])
    expect(within(tabBar).getByRole('link', { name: 'Add post' })).toHaveAttribute(
      'href',
      '/posts/new',
    )
    expect(within(tabBar).getByRole('link', { name: 'Profile' })).toHaveAttribute(
      'href',
      '/profiles/1',
    )
  })

  it('shows only Home, Houses and Sign in when signed out', async () => {
    signedOut()
    renderApp()
    const tabBar = await findTabBar()
    await within(tabBar).findByRole('link', { name: 'Sign in' })

    expect(tabNames(tabBar)).toEqual(['Home', 'Houses', 'Sign in'])
  })

  it('marks the current tab and moves between pages', async () => {
    const { user, router } = renderApp('/houses')
    const tabBar = await findTabBar()

    expect(within(tabBar).getByRole('link', { name: 'Houses' })).toHaveAttribute(
      'aria-current',
      'page',
    )

    await user.click(await within(tabBar).findByRole('link', { name: 'Liked' }))

    expect(await screen.findByRole('heading', { name: 'Liked' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/liked')
    expect(within(tabBar).getByRole('link', { name: 'Liked' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })

  it('keeps Profile highlighted on the edit profile page', async () => {
    renderApp('/profiles/1/edit')
    const tabBar = await findTabBar()
    expect(await within(tabBar).findByRole('link', { name: 'Profile' })).toHaveAttribute(
      'aria-current',
      'page',
    )
  })
})
