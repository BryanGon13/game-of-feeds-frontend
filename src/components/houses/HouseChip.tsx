import type { CSSProperties } from 'react'
import { cn } from '@/lib/cn'

/**
 * A round badge: a ring in the house colour, its first letter in Cinzel,
 * and the name underneath. The selected one glows.
 */
export function HouseChip({
  name,
  color,
  selected,
  onSelect,
}: {
  name: string
  color: string
  selected: boolean
  onSelect: () => void
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      style={{ '--house': color } as CSSProperties}
      className="group flex w-[4.5rem] shrink-0 snap-start flex-col items-center gap-1.5 rounded-xl py-1 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember"
    >
      <span
        aria-hidden
        className={cn(
          'grid size-14 place-items-center rounded-full border-2 border-(--house) bg-elevated font-display text-h2 text-(--house) transition',
          'group-hover:scale-105 motion-reduce:group-hover:scale-100',
          selected
            ? 'bg-(--house)/15 shadow-[0_0_0_3px_color-mix(in_srgb,var(--house)_25%,transparent),0_0_24px_color-mix(in_srgb,var(--house)_55%,transparent)]'
            : 'opacity-80 group-hover:opacity-100',
        )}
      >
        {name.charAt(0)}
      </span>
      <span
        className={cn(
          'w-full truncate text-center text-[0.6875rem] leading-tight',
          selected ? 'text-fg' : 'text-fg-secondary group-hover:text-fg',
        )}
      >
        {name}
      </span>
    </button>
  )
}
