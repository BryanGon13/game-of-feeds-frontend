import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { currentUser } from '@/test/fixtures'
import { server } from '@/test/msw/server'

describe('fake API (MSW)', () => {
  it('answers with the default current user', async () => {
    const response = await fetch('/api/dj-rest-auth/user/')

    expect(response.ok).toBe(true)
    expect(await response.json()).toEqual(currentUser)
  })

  it('can be overridden in a single test', async () => {
    server.use(
      http.get('/api/dj-rest-auth/user/', () =>
        HttpResponse.json({ detail: 'Not signed in' }, { status: 401 }),
      ),
    )

    const response = await fetch('/api/dj-rest-auth/user/')

    expect(response.status).toBe(401)
  })
})
