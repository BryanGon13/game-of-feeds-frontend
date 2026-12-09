import { screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { renderWithProviders } from '@/test/render'

function SortTabs() {
  return (
    <Tabs defaultValue="latest">
      <TabsList aria-label="Sort posts">
        <TabsTrigger value="latest">Latest</TabsTrigger>
        <TabsTrigger value="popular">Popular</TabsTrigger>
      </TabsList>
      <TabsContent value="latest">Newest first</TabsContent>
      <TabsContent value="popular">Most liked first</TabsContent>
    </Tabs>
  )
}

describe('Tabs', () => {
  it('shows the selected tab’s content', () => {
    renderWithProviders(<SortTabs />)
    expect(screen.getByRole('tab', { name: 'Latest' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Newest first')
  })

  it('switches tab on click', async () => {
    const { user } = renderWithProviders(<SortTabs />)

    await user.click(screen.getByRole('tab', { name: 'Popular' }))

    expect(screen.getByRole('tab', { name: 'Popular' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Most liked first')
  })

  it('can be used with the keyboard arrow keys', async () => {
    const { user } = renderWithProviders(<SortTabs />)

    await user.click(screen.getByRole('tab', { name: 'Latest' }))
    await user.keyboard('{ArrowRight}')

    expect(screen.getByRole('tab', { name: 'Popular' })).toHaveFocus()
  })
})
