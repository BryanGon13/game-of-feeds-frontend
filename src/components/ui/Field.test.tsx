import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Input, Textarea } from '@/components/ui/Field'
import { renderWithProviders } from '@/test/render'

describe('Input', () => {
  it('is connected to its label, so clicking the label focuses it', async () => {
    const { user } = renderWithProviders(<Input label="Username" />)

    await user.click(screen.getByText('Username'))

    expect(screen.getByLabelText('Username')).toHaveFocus()
  })

  it('accepts typing', async () => {
    const { user } = renderWithProviders(<Input label="Username" />)
    const input = screen.getByLabelText('Username')

    await user.type(input, 'jon.snow')

    expect(input).toHaveValue('jon.snow')
  })

  it('shows the hint and links it to the box', () => {
    renderWithProviders(<Input label="Username" hint="Letters and numbers" />)
    expect(screen.getByLabelText('Username')).toHaveAccessibleDescription('Letters and numbers')
  })

  it('shows the error instead of the hint and marks the box as invalid', () => {
    renderWithProviders(
      <Input label="Username" hint="Letters and numbers" error="This username is taken." />,
    )
    const input = screen.getByLabelText('Username')

    expect(input).toBeInvalid()
    expect(input).toHaveAccessibleDescription('This username is taken.')
    expect(screen.getByRole('alert')).toHaveTextContent('This username is taken.')
    expect(screen.queryByText('Letters and numbers')).not.toBeInTheDocument()
  })
})

describe('Textarea', () => {
  it('is labelled and accepts typing', async () => {
    const { user } = renderWithProviders(<Textarea label="Caption" />)
    const box = screen.getByLabelText('Caption')

    await user.type(box, 'Winter is coming')

    expect(box).toHaveValue('Winter is coming')
  })
})
