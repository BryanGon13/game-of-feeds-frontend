import { http, HttpResponse } from 'msw'
import { server } from '@/test/msw/server'

/** Makes the fake API answer as if nobody is signed in (and the session can't be refreshed) */
export function signedOut() {
  server.use(
    http.get('/api/dj-rest-auth/user/', () => new HttpResponse(null, { status: 401 })),
    http.post('/api/dj-rest-auth/token/refresh/', () => new HttpResponse(null, { status: 401 })),
  )
}
