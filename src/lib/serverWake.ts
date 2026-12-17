import { useEffect, useState, useSyncExternalStore } from 'react'

/**
 * The free Render server sleeps after 15 minutes and takes up to a minute to
 * wake. We count requests that are still waiting, so the app can explain a
 * slow first load instead of looking broken.
 */
let waiting = 0
/** Goes up each time requests start after a quiet moment; 0 while nothing is waiting */
let busySince = 0
let nextBusy = 1
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

/** Call when a request starts; call the returned function when it finishes */
export function trackRequest(): () => void {
  if (waiting === 0) busySince = nextBusy++
  waiting += 1
  emit()
  let done = false
  return () => {
    if (done) return
    done = true
    waiting -= 1
    if (waiting === 0) busySince = 0
    emit()
  }
}

function useBusySince() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => busySince,
    () => 0,
  )
}

/** True once requests have been waiting for longer than `delay` ms without a quiet moment */
export function useServerIsSlow(delay = 5000): boolean {
  const busy = useBusySince()
  const [slowFor, setSlowFor] = useState(0)

  useEffect(() => {
    if (busy === 0) return
    const timer = setTimeout(() => setSlowFor(busy), delay)
    return () => clearTimeout(timer)
  }, [busy, delay])

  return busy !== 0 && slowFor === busy
}

/** For tests */
export function resetServerWake() {
  waiting = 0
  busySince = 0
  emit()
}
