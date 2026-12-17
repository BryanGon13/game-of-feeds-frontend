import { PageTitle } from '@/components/layout/PageTitle'
import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import type { PostFilters } from '@/api/posts'
import { GreatHousesRow } from '@/components/houses/GreatHousesRow'
import { PostGrid } from '@/components/posts/PostGrid'
import { SearchBox } from '@/components/posts/SearchBox'
import { buttonClasses } from '@/components/ui/buttonClasses'
import { EmptyState } from '@/components/ui/EmptyState'
import { ImageIcon, SearchIcon, UsersIcon } from '@/components/ui/icons'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/Tabs'
import { useCurrentUser } from '@/hooks/useCurrentUser'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useHouses } from '@/hooks/useHouses'
import { useInfinitePosts } from '@/hooks/usePosts'
import { houseSlug } from '@/lib/houses'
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

  // ?house=stark → the house's id, once the list of houses has loaded
  const houseParam = searchParams.get('house')
  const { data: houses, isPending: housesLoading } = useHouses()
  const house = houseParam ? houses?.find((item) => houseSlug(item) === houseParam) : undefined
  const waitingForHouse = Boolean(houseParam) && housesLoading

  function changeHouse(slug: string | null) {
    setSearchParams(
      (params) => {
        if (slug) params.set('house', slug)
        else params.delete('house')
        return params
      },
      { replace: true },
    )
  }

  // What's in the box updates instantly; the address (and the search) 300ms after typing stops
  const [text, setText] = useState(() => searchParams.get('q') ?? '')
  const search = useDebouncedValue(text.trim(), 300)
  const searchInUrl = searchParams.get('q') ?? ''
  useEffect(() => {
    if (search === searchInUrl) return
    setSearchParams(
      (params) => {
        if (search) params.set('q', search)
        else params.delete('q')
        return params
      },
      { replace: true },
    )
  }, [search, searchInUrl, setSearchParams])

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
      <PageTitle title={searchInUrl ? `“${searchInUrl}”` : undefined} />
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <h1 className="text-h1 text-fg">Feed</h1>
        <SearchBox value={text} onChange={setText} />
      </div>

      <GreatHousesRow selected={house ? houseParam : null} onSelect={changeHouse} />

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
            <FeedTab
              tab={item.value}
              search={searchInUrl}
              house={house ? { id: house.id, name: house.name } : undefined}
              waiting={waitingForHouse}
            />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  )
}

/** The posts for one tab. Radix only shows the active tab, so only that one loads. */
function FeedTab({
  tab,
  search,
  house,
  waiting,
}: {
  tab: Tab
  search: string
  house?: { id: number; name: string }
  waiting: boolean
}) {
  const { user, isLoading } = useCurrentUser()
  const needsAccount = tab === 'following'
  const profileId = user?.profile_id ?? undefined

  const filters: Omit<PostFilters, 'page'> = {
    ...(tab === 'popular' && { sort: 'popular' }),
    ...(tab === 'following' && { followedByProfileId: profileId }),
    ...(search && { search }),
    ...(house && { houseId: house.id }),
  }
  const query = useInfinitePosts(filters, {
    enabled: !waiting && (!needsAccount || profileId !== undefined),
  })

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
        house && !search ? (
          <EmptyState icon={ImageIcon} title={`No posts from House ${house.name} yet`}>
            Pick another house, or be the first to post for them.
          </EmptyState>
        ) : search ? (
          <EmptyState icon={SearchIcon} title={`No posts found for “${search}”`}>
            Try another name, or check the spelling.
          </EmptyState>
        ) : tab === 'following' ? (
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
