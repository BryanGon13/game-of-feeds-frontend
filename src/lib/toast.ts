import { useSyncExternalStore } from 'react'

export type Toast = { id: number; message: string; tone: 'info' | 'error' }

/**
 * A tiny global store for short messages ("Link copied", "Couldn't like that post").
 * Any code can call toast(); the <Toaster> in the layout shows them.
 */
let toasts: Toast[] = []
let nextId = 1
const listeners = new Set<() => void>()

function emit() {
  for (const listener of listeners) listener()
}

export function dismissToast(id: number) {
  toasts = toasts.filter((item) => item.id !== id)
  emit()
}

export function toast(message: string, { tone = 'info' }: { tone?: Toast['tone'] } = {}) {
  const id = nextId++
  toasts = [...toasts.slice(-2), { id, message, tone }] // at most 3 on screen
  emit()
  setTimeout(() => dismissToast(id), 4000)
  return id
}

export function useToasts(): Toast[] {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    () => toasts,
    () => toasts,
  )
}

/** For tests: start every test with no toasts */
export function resetToasts() {
  toasts = []
  emit()
}
