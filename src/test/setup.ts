import '@testing-library/jest-dom/vitest'
import { cleanup, configure } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { resetServerWake } from '@/lib/serverWake'
import { resetToasts } from '@/lib/toast'
import { server } from '@/test/msw/server'

// Lazy pages + several fake API calls can take over a second when the whole
// suite runs in parallel on CI, so give "findBy…" a little longer than 1s
configure({ asyncUtilTimeout: 3000 })

// jsdom (the pretend browser) is missing a few browser features that
// Radix menus use for positioning; simple stand-ins are enough for tests.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
// Image previews use temporary local addresses
URL.createObjectURL ??= () => 'blob:preview'
URL.revokeObjectURL ??= () => {}

// Infinite scroll watches for the "Load more" button; tests click it instead
globalThis.IntersectionObserver ??= class {
  readonly root = null
  readonly rootMargin = ''
  readonly scrollMargin = ''
  readonly thresholds = []
  observe() {}
  unobserve() {}
  disconnect() {}
  takeRecords() {
    return []
  }
} as unknown as typeof IntersectionObserver
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}

// Start the fake API before the tests. Fail loudly if the app calls
// an endpoint that has no fake answer, so nothing reaches a real server.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup() // remove what the last test rendered
  resetToasts()
  resetServerWake()
  server.resetHandlers() // undo any per-test overrides
})

afterAll(() => server.close())
