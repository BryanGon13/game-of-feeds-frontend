import { screen, waitFor, within } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { routes } from '@/app/routes'
import { profile } from '@/test/fixtures'
import { server } from '@/test/msw/server'
import { renderWithProviders } from '@/test/render'

class FakeImage {
  naturalWidth = 400
  naturalHeight = 400
  private onLoad?: () => void
  addEventListener(type: string, listener: () => void) {
    if (type === 'load') this.onLoad = listener
  }
  set src(_: string) {
    queueMicrotask(() => this.onLoad?.())
  }
}
beforeEach(() => vi.stubGlobal('Image', FakeImage))
afterEach(() => vi.unstubAllGlobals())

function renderEdit(id = 1) {
  const router = createMemoryRouter(routes, { initialEntries: [`/profiles/${id}/edit`] })
  return { router, ...renderWithProviders(<RouterProvider router={router} />) }
}

describe('Edit profile', () => {
  it('opens with my current details and house', async () => {
    renderEdit()
    expect(await screen.findByLabelText('Display name')).toHaveValue('Jon Snow')
    expect(screen.getByLabelText('Bio')).toHaveValue('I know nothing.')
    const houses = screen.getByRole('group', { name: 'Your house' })
    expect(await within(houses).findByRole('button', { name: 'Stark' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  })

  it('saves name, bio, house and picture, then the sidebar shows the change straight away', async () => {
    let sent: FormData | undefined
    server.use(
      http.patch('/api/profiles/1/', async ({ request }) => {
        sent = await request.formData()
        return HttpResponse.json({
          ...profile,
          display_name: 'Lord Snow',
          bio: 'King in the North.',
          house: 3,
          house_name: 'Targaryen',
        })
      }),
    )
    const { user, router } = renderEdit()
    const name = await screen.findByLabelText('Display name')

    await user.clear(name)
    await user.type(name, 'Lord Snow')
    await user.clear(screen.getByLabelText('Bio'))
    await user.type(screen.getByLabelText('Bio'), 'King in the North.')
    await user.click(await screen.findByRole('button', { name: 'Targaryen' }))
    await user.upload(
      screen.getByLabelText('Change picture'),
      new File([new Uint8Array(100)], 'me.png', { type: 'image/png' }),
    )
    await user.click(screen.getByRole('button', { name: 'Save changes' }))

    await waitFor(() => expect(router.state.location.pathname).toBe('/profiles/1'))
    expect(sent?.get('display_name')).toBe('Lord Snow')
    expect(sent?.get('bio')).toBe('King in the North.')
    expect(sent?.get('house')).toBe('3')
    // (jsdom's fetch renames uploaded files to "blob", so check the content instead)
    expect(sent?.get('profile_image')).toHaveProperty('size', 100)
    expect(sent?.get('profile_image')).toHaveProperty('type', 'image/png')
    const sidebar = screen.getByRole('complementary', { name: 'Sidebar' })
    expect(await within(sidebar).findByText('@jon.snow · House Targaryen')).toBeInTheDocument()
    expect(within(sidebar).getByRole('link', { name: 'Lord Snow' })).toBeInTheDocument()
    expect(await screen.findByText('Profile updated')).toBeInTheDocument()
  })

  it('can leave all houses', async () => {
    let sent: FormData | undefined
    server.use(
      http.patch('/api/profiles/1/', async ({ request }) => {
        sent = await request.formData()
        return HttpResponse.json({ ...profile, house: null, house_name: null })
      }),
    )
    const { user } = renderEdit()
    await user.click(await screen.findByRole('button', { name: 'No house' }))
    await user.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(() => expect(sent?.get('house')).toBe(''))
  })

  it('refuses a picture over 2MB before uploading', async () => {
    const { user } = renderEdit()
    await user.upload(
      await screen.findByLabelText('Change picture'),
      new File([new Uint8Array(3 * 1024 * 1024)], 'big.png', { type: 'image/png' }),
    )
    expect(await screen.findByRole('alert')).toHaveTextContent('That image is 3.0MB')
  })

  it('shows server errors next to the right box', async () => {
    server.use(
      http.patch('/api/profiles/1/', () =>
        HttpResponse.json(
          { bio: ['Ensure this field has no more than 500 characters.'] },
          { status: 400 },
        ),
      ),
    )
    const { user, router } = renderEdit()
    await user.click(await screen.findByRole('button', { name: 'Save changes' }))
    expect(
      await screen.findByText('Ensure this field has no more than 500 characters.'),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/profiles/1/edit')
  })

  it("won't let me edit someone else's profile", async () => {
    server.use(
      http.get('/api/profiles/4/', () => HttpResponse.json({ ...profile, id: 4, is_owner: false })),
    )
    renderEdit(4)
    expect(
      await screen.findByRole('heading', { name: "You can't edit this profile" }),
    ).toBeInTheDocument()
  })
})
