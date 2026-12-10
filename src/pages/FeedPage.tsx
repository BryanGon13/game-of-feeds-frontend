import { Link, useSearchParams } from 'react-router'
import type { PostFilters } from '@/api/posts'
import { PostGrid } from '@/components/posts/PostGrid'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { ImageIcon, UsersIcon } from '@/components/ui/icons'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useInfinitePosts } from '@/hooks/usePosts'
import { paths } from '@/lib/paths'
import type { FromState } from '@/lib/redirect'

const tabs = [
  { value: 'latest', label: 'Latest' },
  { value: 'popular', label: 'Popular' },
  { value: 'following', label: 'Following' },
] as const
type Tab = (typeof tabs)[number]['value']

function readTab(value: string | null): Tab {
  return tabs.find((tab) => tab.value === value)?.value ?? 'latest'
}

export default function FeedPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const tab = readTab(searchParams.get('tab'))

  function changeTab(value: string) {
    setSearchParams(
      (params) => {
        if (value === 'latest') params.delete('tab')
        else params.set('tab', value)
        return params
      },
      { replace: true },
    )
  }

  return (
    <div className="mx-auto flex max-w-6xl flex-col gap-6">
      <h1 className="text-h1 text-fg">Feed</h1>

      <Tabs value={tab} onValueChange={changeTab}>
        <TabsList aria-label="Sort the feed">
          {tabs.map((item) => (
            <TabsTrigger key={item.value} value={item.value}>
              {item.label}
            </TabsTrigger>
          ))}
        </TabsList>
        {tabs.map((item) => (
          <TabsContent key={item.value} value={item.value}>
            <FeedTab tab={item.value} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

/** The posts for one tab. Radix only shows the active tab, so only that one loads. */
function FeedTab({ tab }: { tab: Tab }) {
  const { user, isLoading } = useCurrentUser()
  const needsAccount = tab === 'following'
  const profileId = user?.profile_id ?? undefined

  const filters: Omit<PostFilters, 'page'> =
    tab === 'popular'
      ? { sort: 'popular' }
      : tab === 'following'
        ? { followedByProfileId: profileId }
        : {}
  const query = useInfinitePosts(filters, { enabled: !needsAccount || profileId !== undefined })

  if (needsAccount && !isLoading && !user) {
    const state: FromState = { from: { pathname: paths.home, search: '?tab=following', hash: '' } }
    return (
      <EmptyState
        icon={UsersIcon}
        title="See posts from your allies"
        action={
          <Link to={paths.signIn} state={state} className={buttonClasses({})}>
            Sign in
          </Link>
        }
      >
        Sign in to see posts from the people you follow.
      </EmptyState>
    )
  }

  return (
    <PostGrid
      query={query}
      label={`${tabs.find((item) => item.value === tab)!.label} posts`}
      empty={
        tab === 'following' ? (
          <EmptyState icon={UsersIcon} title="Your following feed is quiet">
            Follow people to see their posts here.
          </EmptyState>
        ) : (
          <EmptyState icon={ImageIcon} title="No posts yet">
            Be the first to raise your banner.
          </EmptyState>
        )
      }
    />
  )
}
