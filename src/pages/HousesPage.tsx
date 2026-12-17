import { PageTitle } from '@/components/layout/PageTitle'
import type { CSSProperties } from 'react'
import { Link } from 'react-router'
import type { House } from '@/api/schemas'
import { Button } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useHouses } from '@/hooks/useHouses'
import { useProfile } from '@/hooks/useProfile'
import { formatCount } from '@/lib/formatCount'
import { houseColor, houseSlug } from '@/lib/houses'
import { paths } from '@/lib/paths'

const gridClasses = 'grid gap-4 sm:grid-cols-2 xl:grid-cols-3'

function plural(count: number, word: string) {
  return `${formatCount(count)} ${word}${count === 1 ? '' : 's'}`
}

export default function HousesPage() {
  const { data: houses, isPending, isError, refetch } = useHouses()
  const { user } = useCurrentUser()
  const { data: me } = useProfile(user?.profile_id)

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <PageTitle title="The Great Houses" />
      <div className="flex flex-col gap-1.5">
        <h1 className="text-h1 text-fg">The Great Houses</h1>
        <p className="text-body text-fg-secondary">
          Pick a house to see what its members are posting.
        </p>
      </div>

      {isPending ? (
        <output aria-label="Loading houses" className={gridClasses}>
          {[0, 1, 2, 3, 4, 5].map((key) => (
            <Skeleton key={key} className="h-44 rounded-panel" />
          ))}
        </output>
      ) : isError ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
          <p className="text-body text-fg-secondary">We couldn't load the houses.</p>
          <Button variant="ghost" onClick={() => void refetch()}>
            Try again
          </Button>
        </div>
      ) : (
        <ul className={gridClasses}>
          {houses.map((house) => (
            <li key={house.id}>
              <HouseCard house={house} isMine={me?.house === house.id} />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

/** One house: glowing in its colour, with its initial, description and counts. Opens the filtered feed. */
function HouseCard({ house, isMine }: { house: House; isMine: boolean }) {
  const hasCounts = typeof house.members_count === 'number' && typeof house.posts_count === 'number'

  return (
    <Link
      to={`${paths.home}?house=${houseSlug(house)}`}
      style={{ '--house': houseColor(house) } as CSSProperties}
      className="group relative flex h-full min-h-44 flex-col gap-3 overflow-hidden rounded-panel border border-border-subtle bg-surface p-6 transition hover:-translate-y-0.5 hover:border-(--house)/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ember motion-reduce:transition-none motion-reduce:hover:translate-y-0"
    >
      <span
        aria-hidden
        className="pointer-events-none absolute -top-16 -right-10 size-48 rounded-full bg-(--house) opacity-15 blur-3xl transition group-hover:opacity-30"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute -right-2 -bottom-10 font-display text-[9rem] leading-none text-(--house) opacity-10"
      >
        {house.name.charAt(0)}
      </span>

      <span className="relative flex items-center gap-3">
        <span
          aria-hidden
          className="grid size-12 place-items-center rounded-full border-2 border-(--house) bg-elevated font-display text-h2 text-(--house)"
        >
          {house.name.charAt(0)}
        </span>
        <span className="flex flex-col">
          <span className="font-display text-h3 text-fg">House {house.name}</span>
          {isMine && (
            <span className="text-caption text-[color-mix(in_srgb,var(--house)_65%,var(--color-fg))]">
              Your house
            </span>
          )}
        </span>
      </span>

      {house.description.trim() && (
        <span className="relative text-body text-fg-secondary">{house.description}</span>
      )}

      {hasCounts && (
        <span className="relative mt-auto flex gap-4 text-caption text-fg-muted">
          <span>{plural(house.members_count!, 'member')}</span>
          <span>{plural(house.posts_count!, 'post')}</span>
        </span>
      )}
    </Link>
  )
}
