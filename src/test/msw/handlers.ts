import { http, HttpResponse } from 'msw'
import { comments, currentUser, houses, paginated, posts, profile } from '@/test/fixtures'

/**
 * Default fake API answers used by every test.
 * A test can override one with `server.use(...)`, e.g. to pretend the user is signed out.
 */
export const handlers = [
  http.get('/api/dj-rest-auth/user/', () => HttpResponse.json(currentUser)),
  http.post('/api/dj-rest-auth/token/refresh/', () => HttpResponse.json({})),
  http.get('/api/houses/', () => HttpResponse.json(paginated(houses))),
  http.get('/api/posts/', () => HttpResponse.json(paginated(posts))),
  http.get('/api/posts/:id/', () => HttpResponse.json(posts[0])),
  http.get('/api/profiles/:id/', () => HttpResponse.json(profile)),
  http.get('/api/comments/', () => HttpResponse.json(paginated(comments))),
]
