import { PageTitle } from '@/components/layout/PageTitle'
import { Link, useParams } from 'react-router'
import { ApiError } from '@/api/client'
import { HighlightsCarousel } from '@/components/profile/HighlightsCarousel'
import { ProfileHeader, ProfileHeaderSkeleton } from '@/components/profile/ProfileHeader'
import { ProfilePostsGrid } from '@/components/profile/ProfilePostsGrid'
import { Button } from '@/components/ui/Button'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { UserIcon } from '@/components/ui/icons'
import { useProfile } from '@/hooks/useProfile'
import { paths } from '@/lib/paths'

export default function ProfilePage() {
  const profileId = Number(useParams().profileId)
  const valid = Number.isInteger(profileId) && profileId > 0
  const { data: profile, isPending, error, refetch } = useProfile(valid ? profileId : null)

  if (!valid || (error instanceof ApiError && error.status === 404)) {
    return (
      <div className="mx-auto max-w-6xl">
        <PageTitle title="Profile not found" />
        <EmptyState
          icon={UserIcon}
          title="This profile doesn't exist"
          action={
            <Link to={paths.home} className={buttonClasses({})}>
              Explore the feed
            </Link>
          }
        >
          The account may have been deleted, or the link is wrong.
        </EmptyState>
      </div>
    )
  }

  if (error) {
    return (
      <div role="alert" className="flex flex-col items-center gap-4 py-14 text-center">
        <p className="text-body text-fg-secondary">We couldn't load this profile.</p>
        <Button variant="ghost" onClick={() => void refetch()}>
          Try again
        </Button>
      </div>
    )
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-10">
      <PageTitle title={profile ? profile.display_name || profile.owner : undefined} />
      {isPending ? (
        <ProfileHeaderSkeleton />
      ) : (
        <>
          <ProfileHeader profile={profile} />
          <HighlightsCarousel profileId={profile.id} name={profile.display_name || profile.owner} />
          <ProfilePostsGrid
            profileId={profile.id}
            name={profile.display_name || profile.owner}
            isOwner={profile.is_owner}
          />
        </>
      )}
    </div>
  )
}
