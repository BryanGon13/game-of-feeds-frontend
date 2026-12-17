import { useEffect, useEffectEvent, useRef } from 'react'
import { Button } from '@/components/ui/Button'

/**
 * Loads the next page automatically when it scrolls into view (with some head start).
 * It's also a real button, for keyboards and as a fallback.
 */
export function LoadMore({
  label,
  loading,
  onLoadMore,
}: {
  label: string
  loading: boolean
  onLoadMore: () => void
}) {
  const ref = useRef<HTMLDivElement>(null)
  const loadMore = useEffectEvent(onLoadMore)

  useEffect(() => {
    const element = ref.current
    if (!element || loading || typeof IntersectionObserver === 'undefined') return
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) loadMore()
      },
      { rootMargin: '800px 0px' },
    )
    observer.observe(element)
    return () => observer.disconnect()
  }, [loading])

  return (
    <div ref={ref} className="flex justify-center pt-8">
      <Button variant="subtle" loading={loading} onClick={onLoadMore}>
        {loading ? 'Loading more…' : label}
      </Button>
    </div>
  )
}
