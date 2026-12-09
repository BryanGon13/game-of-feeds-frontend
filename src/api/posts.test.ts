import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { getPosts, postFiltersToQuery } from '@/api/posts'
import { paginated, posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'

describe('posts API', () => {
  it('maps friendly filters to the Django query parameters', () => {
    expect(
      postFiltersToQuery({
        sort: 'popular',
        search: 'dragon',
        followedByProfileId: 1,
        likedByProfileId: 2,
        houseId: 3,
        page: 4,
      }),
    ).toMatchObject({
      ordering: '-likes_count',
      search: 'dragon',
      owner__followed__owner__profile: 1,
      post_likes__owner__profile: 2,
      owner__profile__house: 3,
      page: 4,
    })
  })

  it('uses the default ordering for "latest"', () => {
    expect(postFiltersToQuery({ sort: 'latest' }).ordering).toBeUndefined()
  })

  it('getPosts returns a typed page of posts', async () => {
    let requestedUrl = ''
    server.use(
      http.get('/api/posts/', ({ request }) => {
        requestedUrl = request.url
        return HttpResponse.json(paginated(posts))
      }),
    )

    const page = await getPosts({ sort: 'popular' })

    expect(page.results[0]?.title).toBe('Dragonstone at Dusk')
    expect(new URL(requestedUrl).searchParams.get('ordering')).toBe('-likes_count')
  })
})
