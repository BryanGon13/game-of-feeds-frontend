import { Link } from 'react-router'
import type { User } from '@/api/schemas'
import { Avatar } from '@/components/ui/Avatar'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { Skeleton } from '@/components/ui/Skeleton'
import { useProfile } from '@/hooks/useProfile'
import { formatCount } from '@/lib/formatCount'
import { paths } from '@/lib/paths'

const cardClasses =
  'relative flex flex-col items-center rounded-card border border-border-subtle bg-elevated/60 px-4 pt-5 pb-4.5 text-center'

/** The signed-in user's card: picture, name, @username · house and their three counts */
export function ProfileSummary({ user }: { user: User }) {
  const { data: profile, isPending } = useProfile(user.profile_id)

  if (user.profile_id !== null && isPending) return <ProfileSummarySkeleton />

  const name = profile?.display_name || user.username
  const subtitle = profile?.house_name
    ? `@${user.username} · House ${profile.house_name}`
    : `@${user.username}`

  const stats = profile
    ? [
        { label: 'Posts', value: profile.posts_count },
        { label: 'Followers', value: profile.followers_count },
        { label: 'Following', value: profile.following_count },
      ]
    : []

  return (
    <section aria-label="Your profile" className={cardClasses}>
      <Avatar src={profile?.profile_image ?? user.profile_image} name={name} size="lg" ring />
      {user.profile_id !== null ? (
        // The link stretches over the whole card, so clicking anywhere opens the profile
        <Link
          to={paths.profile(user.profile_id)}
          className="mt-3 text-body-medium text-fg after:absolute after:inset-0 after:rounded-card hover:text-gold focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:outline-ember"
        >
          {name}
        </Link>
      ) : (
        <p className="mt-3 text-body-medium text-fg">{name}</p>
      )}
      <p className="mt-0.5 text-caption text-fg-muted">{subtitle}</p>

      {stats.length > 0 && (
        <dl className="mt-3 flex gap-5">
          {stats.map((stat) => (
            <div key={stat.label} className="flex flex-col-reverse items-center gap-0.5">
              <dt className="text-caption text-fg-muted">{stat.label}</dt>
              <dd className="text-body-medium text-fg">{formatCount(stat.value)}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}

export function ProfileSummarySkeleton() {
  return (
    <div className={cardClasses}>
      <Skeleton className="size-18 rounded-full" />
      <Skeleton className="mt-3 h-5 w-24" />
      <Skeleton className="mt-1.5 h-3.5 w-32" />
      <Skeleton className="mt-4 h-9 w-44" />
      <span className="sr-only">Loading your profile…</span>
    </div>
  )
}

/** Shown instead of the profile card when nobody is signed in */
export function SignedOutCard() {
  return (
    <section aria-label="Join Game of Feeds" className={cardClasses}>
      <p className="font-display text-h3 text-fg">Join the realm</p>
      <p className="mt-1.5 text-caption text-fg-secondary">
        Sign in to post, like and follow your favourite houses.
      </p>
      <div className="mt-4 flex w-full flex-col gap-2">
        <Link to={paths.signIn} className={buttonClasses({ size: 'sm', className: 'w-full' })}>
          Sign in
        </Link>
        <Link
          to={paths.signUp}
          className={buttonClasses({ variant: 'ghost', size: 'sm', className: 'w-full' })}
        >
          Sign up
        </Link>
      </div>
    </section>
  )
}
