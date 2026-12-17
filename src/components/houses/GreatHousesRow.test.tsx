import { screen, within } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { describe, expect, it } from 'vitest'
import { routes } from '@/app/routes'
import { houseColor, houseSlug } from '@/lib/houses'
import { makePost, servePosts } from '@/test/posts'
import { renderWithProviders } from '@/test/render'

function renderFeed(path = '/') {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

async function row() {
  return screen.findByRole('group', { name: 'The Great Houses' })
}

describe('Great Houses row', () => {
  it('shows "All houses" first, selected, then each house', async () => {
    servePosts([makePost(1)])
    renderFeed()
    const group = await row()
    await within(group).findByRole('button', { name: 'Stark' })

    const chips = within(group).getAllByRole('button')
    expect(chips.map((chip) => chip.textContent)).toEqual([
      'AAll houses',
      'SStark',
      'LLannister',
      'TTargaryen',
    ])
    expect(chips[0]).toHaveAttribute('aria-pressed', 'true')
  })

  it("filters the feed to a house's posts and keeps it in the address", async () => {
    const requests = servePosts([makePost(1)])
    const { user, router } = renderFeed()
    const group = await row()

    await user.click(await within(group).findByRole('button', { name: 'Stark' }))

    expect(within(group).getByRole('button', { name: 'Stark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    expect(within(group).getByRole('button', { name: 'All houses' })).toHaveAttribute(
      'aria-pressed',
      'false',
    )
    expect(router.state.location.search).toBe('?house=stark')
    await screen.findByRole('region', { name: 'Latest posts' })
    expect(requests.at(-1)?.get('owner__profile__house')).toBe('1')
  })

  it('opens with the house from the address, together with the tab', async () => {
    const requests = servePosts([makePost(1)])
    renderFeed('/?house=targaryen&tab=popular')
    const group = await row()

    expect(await within(group).findByRole('button', { name: 'Targaryen' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await screen.findByRole('region', { name: 'Popular posts' })
    // Never asked for the unfiltered feed while the houses were loading
    expect(requests.every((params) => params.get('owner__profile__house') === '3')).toBe(true)
  })

  it('"All houses" clears the filter', async () => {
    const requests = servePosts([makePost(1)])
    const { user, router } = renderFeed('/?house=stark')
    const group = await row()

    await user.click(await within(group).findByRole('button', { name: 'All houses' }))

    expect(router.state.location.search).toBe('')
    await screen.findByRole('region', { name: 'Latest posts' })
    expect(requests.at(-1)?.get('owner__profile__house')).toBeNull()
  })

  it('says when a house has no posts yet', async () => {
    servePosts([])
    renderFeed('/?house=lannister')
    expect(
      await screen.findByRole('heading', { name: 'No posts from House Lannister yet' }),
    ).toBeInTheDocument()
  })
})

describe('house helpers', () => {
  it('makes address-friendly names and picks the house colour', () => {
    expect(houseSlug({ name: 'House Stark' })).toBe('stark')
    expect(houseColor({ name: 'Greyjoy' })).toBe('var(--color-greyjoy)')
    expect(houseColor({ name: 'Night Watch' })).toBe('var(--color-gold)')
  })
})
