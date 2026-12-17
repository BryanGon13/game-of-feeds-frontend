import { act, render, screen } from '@testing-library/react'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { WakingBanner } from '@/components/ui/WakingBanner'
import { trackRequest } from '@/lib/serverWake'

beforeEach(() => vi.useFakeTimers())
afterEach(() => vi.useRealTimers())

describe('WakingBanner', () => {
  it('stays hidden for normal, quick requests', () => {
    render(<WakingBanner />)
    let finish!: () => void
    act(() => {
      finish = trackRequest()
    })
    act(() => vi.advanceTimersByTime(4000))
    act(() => finish())
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.queryByText('Waking the ravens…')).toBeNull()
  })

  it('explains after 5 seconds of waiting, and goes away once the server answers', () => {
    render(<WakingBanner />)
    let finish!: () => void
    act(() => {
      finish = trackRequest()
    })
    act(() => vi.advanceTimersByTime(5000))
    expect(screen.getByText('Waking the ravens…')).toBeInTheDocument()

    act(() => finish())
    expect(screen.queryByText('Waking the ravens…')).toBeNull()
  })

  it('waits for every slow request, not just the first', () => {
    render(<WakingBanner />)
    let first!: () => void
    let second!: () => void
    act(() => {
      first = trackRequest()
      second = trackRequest()
    })
    act(() => vi.advanceTimersByTime(6000))
    act(() => first())
    expect(screen.getByText('Waking the ravens…')).toBeInTheDocument()
    act(() => second())
    expect(screen.queryByText('Waking the ravens…')).toBeNull()
  })
})
