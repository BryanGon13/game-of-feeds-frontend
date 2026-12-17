import type { CSSProperties, ReactNode } from 'react'
import { Link } from 'react-router'
import type { Profile } from '@/api/schemas'
import { FollowButton } from '@/components/profile/FollowButton'
import { Avatar } from '@/components/ui/Avatar'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EditIcon } from '@/components/ui/icons'
import { Skeleton } from '@/components/ui/Skeleton'
import { formatCount } from '@/lib/formatCount'
import { houseColor } from '@/lib/houses'
import { paths } from '@/lib/paths'

/** The banner behind the profile, glowing in the person's house colour */
function Cover({ color }: { color: string }) {
  return (
    <div
      aria-hidden
      style={{ '--house': color } as CSSProperties}
      className="relative h-40 overflow-hidden rounded-t-panel bg-surface sm:h-52"
    >
      <div className="absolute inset-0 bg-[radial-gradient(90%_140%_at_15%_0%,color-mix(in_srgb,var(--house)_70%,transparent),transparent_65%),radial-gradient(70%_120%_at_95%_20%,color-mix(in_srgb,var(--house)_35%,transparent),transparent_70%)]" />
      <div className="absolute inset-0 bg-[repeating-linear-gradient(135deg,var(--color-fg)_0_1px,transparent_1px_16px)] opacity-[0.05]" />
      {/* Fades into the card below */}
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-surface" />
    </div>
  )
}

/**
 * The top of a profile: house-coloured cover, a big avatar overlapping it,
 * name, house badge, @username, bio and the three counts.
 * `action` is the Edit profile / Follow button.
 */
export function ProfileHeader({ profile, action }: { profile: Profile; action?: ReactNode }) {
  const name = profile.display_name || profile.owner
  const color = profile.house_name ? houseColor({ name: profile.house_name }) : 'var(--color-gold)'
  const stats = [
    { label: 'Posts', value: profile.posts_count },
    { label: 'Followers', value: profile.followers_count },
    { label: 'Following', value: profile.following_count },
  ]

  return (
    <section
      aria-label={`${profile.display_name || profile.owner}'s profile`}
      className="overflow-hidden rounded-panel border border-border-subtle bg-surface"
    >
      <Cover color={color} />
      <div className="relative flex flex-col gap-5 px-5 pb-6 sm:px-8">
        <div className="-mt-16 flex flex-wrap items-end justify-between gap-4 sm:-mt-20">
          <Avatar
            src={profile.profile_image}
            name={name}
            size="xl"
            ring
            className="shadow-[0_0_0_6px_var(--color-surface)]"
          />
          {action ??
            (profile.is_owner ? (
              <Link
                to={paths.editProfile(profile.id)}
                className={buttonClasses({ variant: 'ghost', size: 'sm' })}
              >
                <EditIcon aria-hidden className="size-4" />
                Edit profile
              </Link>
            ) : (
              <FollowButton profile={profile} />
            ))}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h1 className="text-h1 text-fg">{name}</h1>
            {profile.house_name && (
              <span
                style={{ '--house': color } as CSSProperties}
                className="rounded-full border border-(--house)/60 bg-(--house)/12 px-3 py-0.5 text-caption text-[color-mix(in_srgb,var(--house)_65%,var(--color-fg))]"
              >
                House {profile.house_name}
              </span>
            )}
          </div>
          <p className="text-body text-fg-muted">@{profile.owner}</p>
          {profile.bio.trim() && (
            <p className="max-w-2xl text-body whitespace-pre-line text-fg-secondary">
              {profile.bio}
            </p>
          )}
        </div>

        <dl className="flex gap-8">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse">
              <dt className="text-caption text-fg-muted">{stat.label}</dt>
              <dd className="text-h3 text-fg">{formatCount(stat.value)}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}

export function ProfileHeaderSkeleton() {
  return (
    <output
      aria-label="Loading profile"
      className="overflow-hidden rounded-panel border border-border-subtle bg-surface"
    >
      <Skeleton className="h-40 rounded-none sm:h-52" />
      <div className="flex flex-col gap-4 px-5 pb-6 sm:px-8">
        <Skeleton className="-mt-16 size-30 rounded-full sm:-mt-20" />
        <Skeleton className="h-7 w-48" />
        <Skeleton className="h-4 w-28" />
        <Skeleton className="h-10 w-64" />
      </div>
    </output>
  )
}
