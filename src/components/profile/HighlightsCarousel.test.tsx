import { fireEvent, screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderProfile() {
  const router = createMemoryRouter(routes, { initialEntries: ['/profiles/1'] })
  return renderWithProviders(<RouterProvider router={router} />)
}

const five = [1, 2, 3, 4, 5, 6].map((id) => makePost(id, { likes_count: 100 - id }))

async function carousel() {
  return screen.findByRole('region', { name: "Jon Snow's highlights" })
}

/** The slide that's in the centre (the only one not hidden) */
function centre(region: HTMLElement) {
  const [slide] = within(region).getAllByRole('article')
  return slide!
}

describe('Highlights carousel', () => {
  it("asks for the person's most-liked posts and shows 5, starting at 1 / 5", async () => {
    const requests = servePosts(five)
    renderProfile()
    const region = await carousel()

    expect(within(region).getAllByRole('article', { hidden: true })).toHaveLength(5)
    expect(centre(region)).toHaveAccessibleName('1 of 5')
    expect(within(centre(region)).getByRole('link', { name: /Post 1/ })).toHaveAttribute(
      'href',
      '/posts/1',
    )
    expect(within(centre(region)).getByText('1 / 5')).toBeInTheDocument()
    const params = requests.find((p) => p.get('ordering') === '-likes_count')
    expect(params?.get('owner__profile')).toBe('1')
  })

  it('moves with the arrows, wrapping around', async () => {
    servePosts(five)
    const { user } = renderProfile()
    const region = await carousel()

    await user.click(within(region).getByRole('button', { name: 'Next highlight' }))
    expect(centre(region)).toHaveAccessibleName('2 of 5')

    await user.click(within(region).getByRole('button', { name: 'Previous highlight' }))
    await user.click(within(region).getByRole('button', { name: 'Previous highlight' }))
    expect(centre(region)).toHaveAccessibleName('5 of 5')
  })

  it('moves with the ← → keys and the dots', async () => {
    servePosts(five)
    const { user } = renderProfile()
    const region = await carousel()

    within(region).getByRole('button', { name: 'Go to highlight 1' }).focus()
    await user.keyboard('{ArrowRight}{ArrowRight}')
    expect(centre(region)).toHaveAccessibleName('3 of 5')

    await user.click(within(region).getByRole('button', { name: 'Go to highlight 5' }))
    expect(centre(region)).toHaveAccessibleName('5 of 5')
    expect(within(region).getByRole('button', { name: 'Go to highlight 5' })).toHaveAttribute(
      'aria-current',
      'true',
    )
  })

  it('moves when you swipe', async () => {
    servePosts(five)
    renderProfile()
    const region = await carousel()
    const viewport = centre(region).parentElement!

    fireEvent.pointerDown(viewport, { clientX: 300 })
    fireEvent.pointerUp(viewport, { clientX: 150 })
    expect(centre(region)).toHaveAccessibleName('2 of 5')

    fireEvent.pointerDown(viewport, { clientX: 100 })
    fireEvent.pointerUp(viewport, { clientX: 300 })
    expect(centre(region)).toHaveAccessibleName('1 of 5')
  })

  it('is hidden when someone has fewer than 3 posts', async () => {
    servePosts([makePost(1), makePost(2)])
    renderProfile()
    await screen.findByRole('heading', { level: 1, name: 'Jon Snow' })
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(screen.queryByRole('region', { name: "Jon Snow's highlights" })).toBeNull()
  })
})
