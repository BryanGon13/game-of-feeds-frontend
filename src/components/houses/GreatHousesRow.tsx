import { HouseChip } from '@/components/houses/HouseChip'
import { Skeleton } from '@/components/ui/Skeleton'
import { useHouses } from '@/hooks/useHouses'
import { houseColor, houseSlug } from '@/lib/houses'

/** "The Great Houses" row above the feed. Picking one shows only that house's posts. */
export function GreatHousesRow({
  selected,
  onSelect,
}: {
  /** The selected house's slug, e.g. "stark"; null for all houses */
  selected: string | null
  onSelect: (slug: string | null) => void
}) {
  const { data: houses, isPending, isError } = useHouses()
  if (isError) return null // the feed still works without the filter

  return (
    <fieldset className="flex min-w-0 flex-col gap-3">
      <legend className="mb-1 text-label tracking-wide text-fg-muted uppercase">
        The Great Houses
      </legend>
      <div
        // Scrolls sideways on phones; the negative margin lets chips reach the screen edge
        className="-mx-4 flex snap-x scroll-px-4 gap-2 overflow-x-auto px-4 py-2 [scrollbar-width:none] lg:mx-0 lg:flex-wrap lg:overflow-visible lg:px-0"
      >
        <HouseChip
          name="All houses"
          color="var(--color-gold)"
          selected={selected === null}
          onSelect={() => onSelect(null)}
        />
        {isPending
          ? [0, 1, 2, 3, 4].map((key) => (
              <div
                key={key}
                className="flex w-[4.5rem] shrink-0 flex-col items-center gap-1.5 py-1"
              >
                <Skeleton className="size-14 rounded-full" />
                <Skeleton className="h-3 w-12" />
              </div>
            ))
          : houses.map((house) => (
              <HouseChip
                key={house.id}
                name={house.name}
                color={houseColor(house)}
                selected={selected === houseSlug(house)}
                onSelect={() => onSelect(houseSlug(house))}
              />
            ))}
      </div>
    </fieldset>
  )
}
