import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterAll, afterEach, beforeAll } from 'vitest'
import { server } from '@/test/msw/server'

// jsdom (the pretend browser) is missing a few browser features that
// Radix menus use for positioning; simple stand-ins are enough for tests.
globalThis.ResizeObserver ??= class {
  observe() {}
  unobserve() {}
  disconnect() {}
}
Element.prototype.scrollIntoView ??= () => {}
Element.prototype.hasPointerCapture ??= () => false
Element.prototype.releasePointerCapture ??= () => {}

// Start the fake API before the tests. Fail loudly if the app calls
// an endpoint that has no fake answer, so nothing reaches a real server.
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }))

afterEach(() => {
  cleanup() // remove what the last test rendered
  server.resetHandlers() // undo any per-test overrides
})

afterAll(() => server.close())
