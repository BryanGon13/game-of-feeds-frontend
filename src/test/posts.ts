import { http, HttpResponse } from 'msw'
import type { Post } from '@/api/schemas'
import { posts } from '@/test/fixtures'
import { server } from '@/test/msw/server'

/** Makes a post with a given id, based on the first fixture */
export function makePost(id: number, overrides: Partial<Post> = {}): Post {
  return { ...posts[0]!, id, title: `Post ${id}`, ...overrides }
}

/**
 * Serves `/api/posts/` in pages of `pageSize`, like Django does,
 * and records every query string the app asked for.
 */
export function servePosts(all: Post[], pageSize = 10) {
  const requests: URLSearchParams[] = []
  server.use(
    http.get('/api/posts/', ({ request }) => {
      const params = new URL(request.url).searchParams
      requests.push(params)
      const page = Number(params.get('page') ?? 1)
      const results = all.slice((page - 1) * pageSize, page * pageSize)
      const hasMore = page * pageSize < all.length
      return HttpResponse.json({
        count: all.length,
        next: hasMore ? `http://api.test/posts/?page=${page + 1}` : null,
        previous: page > 1 ? `http://api.test/posts/?page=${page - 1}` : null,
        results,
      })
    }),
  )
  return requests
}
