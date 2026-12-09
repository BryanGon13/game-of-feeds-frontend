import { fireEvent, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Avatar } from '@/components/ui/Avatar'
import { renderWithProviders } from '@/test/render'

describe('Avatar', () => {
  it('shows the picture with the person’s name as alt text', () => {
    renderWithProviders(<Avatar name="Jon Snow" src="https://example.com/jon.jpg" />)
    expect(screen.getByRole('img', { name: 'Jon Snow' })).toHaveAttribute(
      'src',
      'https://example.com/jon.jpg',
    )
  })

  it('shows the first letter (and the name for screen readers) when there is no picture', () => {
    renderWithProviders(<Avatar name="arya" />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('arya')).toHaveClass('sr-only')
  })

  it('falls back to the first letter when the picture fails to load', () => {
    renderWithProviders(<Avatar name="Sansa" src="https://example.com/broken.jpg" />)

    fireEvent.error(screen.getByRole('img', { name: 'Sansa' }))

    expect(screen.queryByRole('img')).not.toBeInTheDocument()
    expect(screen.getByText('S')).toBeInTheDocument()
  })
})
