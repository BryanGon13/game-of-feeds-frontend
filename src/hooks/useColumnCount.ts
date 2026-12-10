import { useSyncExternalStore } from 'react'

const queries = [
  { media: '(min-width: 1280px)', columns: 3 },
  { media: '(min-width: 640px)', columns: 2 },
] as const

function read(): number {
  if (typeof window.matchMedia !== 'function') return 1
  return queries.find((q) => window.matchMedia(q.media).matches)?.columns ?? 1
}

function subscribe(onChange: () => void) {
  if (typeof window.matchMedia !== 'function') return () => {}
  const lists = queries.map((q) => window.matchMedia(q.media))
  for (const list of lists) list.addEventListener('change', onChange)
  return () => {
    for (const list of lists) list.removeEventListener('change', onChange)
  }
}

/** How many masonry columns fit: 3 on desktop, 2 on tablet, 1 on phone */
export function useColumnCount(): number {
  return useSyncExternalStore(subscribe, read, () => 1)
}
