import { screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { renderWithProviders } from '@/test/render'

describe('Button', () => {
  it('shows its label and calls onClick when clicked', async () => {
    const onClick = vi.fn<() => void>()
    const { user } = renderWithProviders(<Button onClick={onClick}>Add post</Button>)

    await user.click(screen.getByRole('button', { name: 'Add post' }))

    expect(onClick).toHaveBeenCalledOnce()
  })

  it('is a plain button by default, so it never submits a form by accident', () => {
    renderWithProviders(<Button>Cancel</Button>)
    expect(screen.getByRole('button')).toHaveAttribute('type', 'button')
  })

  it('blocks clicks and announces it is busy while loading', async () => {
    const onClick = vi.fn<() => void>()
    const { user } = renderWithProviders(
      <Button loading onClick={onClick}>
        Save
      </Button>,
    )
    const button = screen.getByRole('button', { name: 'Save' })

    await user.click(button)

    expect(button).toBeDisabled()
    expect(button).toHaveAttribute('aria-busy', 'true')
    expect(onClick).not.toHaveBeenCalled()
  })

  it('can be icon-only with an accessible name', () => {
    renderWithProviders(
      <Button size="icon" aria-label="Notifications">
        <svg aria-hidden />
      </Button>,
    )
    expect(screen.getByRole('button', { name: 'Notifications' })).toBeInTheDocument()
  })

  it('lets a className override the defaults', () => {
    expect(buttonClasses({ className: 'px-10' })).toContain('px-10')
    expect(buttonClasses({ className: 'px-10' })).not.toContain('px-5')
  })
})
