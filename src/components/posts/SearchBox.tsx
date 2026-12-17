import { useEffect, useRef, type ChangeEvent } from 'react'
import { CloseIcon, SearchIcon } from '@/components/ui/icons'

function isTyping(target: EventTarget | null) {
  if (!(target instanceof HTMLElement)) return false
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName)
}

/** The search box above the feed. Press "/" anywhere to jump into it. */
export function SearchBox({
  value,
  onChange,
}: {
  value: string
  onChange: (value: string) => void
}) {
  const input = useRef<HTMLInputElement>(null)

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== '/' || event.metaKey || event.ctrlKey || isTyping(event.target)) return
      event.preventDefault()
      input.current?.focus()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [])

  return (
    <search className="relative w-full sm:w-80">
      <label htmlFor="feed-search" className="sr-only">
        Search posts
      </label>
      <SearchIcon
        aria-hidden
        strokeWidth={1.8}
        className="pointer-events-none absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-fg-muted"
      />
      <input
        ref={input}
        id="feed-search"
        type="search"
        value={value}
        onChange={(event: ChangeEvent<HTMLInputElement>) => onChange(event.target.value)}
        onKeyDown={(event) => {
          if (event.key === 'Escape' && value) {
            event.preventDefault()
            onChange('')
          }
        }}
        placeholder="Search posts and people"
        autoComplete="off"
        enterKeyHint="search"
        className="w-full rounded-full border border-border-subtle bg-surface py-2.5 pr-16 pl-10 text-body text-fg placeholder:text-fg-muted transition focus:border-ember/50 focus:ring-2 focus:ring-ember/40 focus:outline-none [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <button
          type="button"
          aria-label="Clear search"
          onClick={() => {
            onChange('')
            input.current?.focus()
          }}
          className="absolute top-1/2 right-1.5 grid size-8 -translate-y-1/2 pointer-coarse:size-10 place-items-center rounded-full text-fg-muted hover:bg-elevated hover:text-fg focus-visible:outline-2 focus-visible:outline-ember"
        >
          <CloseIcon aria-hidden className="size-4" />
        </button>
      ) : (
        <kbd
          aria-hidden
          className="absolute top-1/2 right-3 hidden -translate-y-1/2 rounded-md border border-border-subtle px-1.5 font-sans text-caption text-fg-muted sm:block"
        >
          /
        </kbd>
      )}
    </search>
  )
}
