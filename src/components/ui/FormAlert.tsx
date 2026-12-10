import type { ReactNode } from 'react'

/** A red banner at the top of a form, for errors that aren't about one box */
export function FormAlert({ children }: { children: ReactNode }) {
  return (
    <p
      role="alert"
      className="rounded-xl border border-lannister/50 bg-lannister/12 px-4 py-3 text-caption text-fg"
    >
      {children}
    </p>
  )
}
