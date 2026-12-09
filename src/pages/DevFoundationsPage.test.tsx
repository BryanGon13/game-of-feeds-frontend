import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import DevFoundationsPage from '@/pages/DevFoundationsPage'
import { renderWithProviders } from '@/test/render'

describe('DevFoundationsPage', () => {
  it('shows the page title', () => {
    renderWithProviders(<DevFoundationsPage />)

    expect(
      screen.getByRole('heading', { level: 1, name: /game of feeds — foundations/i }),
    ).toBeInTheDocument()
  })

  it('shows a swatch for every house', () => {
    renderWithProviders(<DevFoundationsPage />)

    for (const house of [
      'stark',
      'lannister',
      'targaryen',
      'baratheon',
      'greyjoy',
      'tyrell',
      'martell',
    ]) {
      expect(screen.getByText(house)).toBeInTheDocument()
    }
  })

  it('has a primary button that can be clicked', async () => {
    const { user } = renderWithProviders(<DevFoundationsPage />)
    const button = screen.getByRole('button', { name: /primary button/i })

    await user.click(button)

    expect(button).toBeEnabled()
  })
})
