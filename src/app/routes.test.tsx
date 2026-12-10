import { screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { signedOut } from '@/test/auth'
import { renderWithProviders } from '@/test/render'

function renderAt(path: string) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('routes', () => {
  it.each([
    ['/', 'Feed'],
    ['/following', 'Following'],
    ['/liked', 'Liked'],
    ['/houses', 'The Great Houses'],
    ['/posts/new', 'New post'],
    ['/posts/5', 'Dragonstone at Dusk'],
    ['/posts/5/edit', 'Edit post'],
    ['/profiles/1', 'Profile 1'],
    ['/profiles/1/edit', 'Edit profile'],
  ])('%s shows the "%s" page', async (path, title) => {
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('shows the 404 page for an unknown address', async () => {
    renderAt('/not-a-real-page')
    expect(
      await screen.findByRole('heading', { name: /lost beyond the wall/i }),
    ).toBeInTheDocument()
  })

  it('shows the sidebar on app pages but not on sign in', async () => {
    renderAt('/')
    await screen.findByRole('heading', { name: 'Feed' })
    expect(screen.getByRole('complementary', { name: 'Sidebar' })).toBeInTheDocument()
  })

  it.each([
    ['/signin', 'Welcome back'],
    ['/signup', 'Join the realm'],
  ])('%s shows the "%s" page when signed out', async (path, title) => {
    signedOut()
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('does not show the sidebar on the sign-in page', async () => {
    signedOut()
    renderAt('/signin')
    await screen.findByRole('heading', { name: 'Welcome back' })
    expect(screen.queryByRole('complementary', { name: 'Sidebar' })).not.toBeInTheDocument()
  })

  it('highlights the current page and navigates when a link is clicked', async () => {
    const { user, router } = renderAt('/')
    await screen.findByRole('heading', { name: 'Feed' })
    const nav = screen.getByRole('navigation', { name: 'Main' })

    expect(within(nav).getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page')

    // "Liked" only appears once we know the user is signed in
    await user.click(await within(nav).findByRole('link', { name: 'Liked' }))

    expect(await screen.findByRole('heading', { name: 'Liked' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/liked')
    expect(within(nav).getByRole('link', { name: 'Liked' })).toHaveAttribute('aria-current', 'page')
  })
})
