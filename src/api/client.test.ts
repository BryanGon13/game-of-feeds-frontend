import { http, HttpResponse } from 'msw'
import { describe, expect, it } from 'vitest'
import { z } from 'zod'
import { apiFetch, ApiError, ApiValidationError } from '@/api/client'
import { server } from '@/test/msw/server'

const ThingSchema = z.object({ id: z.number(), name: z.string() })

describe('apiFetch', () => {
  it('returns data that matches the schema', async () => {
    server.use(http.get('/api/things/1/', () => HttpResponse.json({ id: 1, name: 'Longclaw' })))

    await expect(apiFetch('things/1/', { schema: ThingSchema })).resolves.toEqual({
      id: 1,
      name: 'Longclaw',
    })
  })

  it('adds query parameters and skips empty ones', async () => {
    let requestedUrl = ''
    server.use(
      http.get('/api/things/', ({ request }) => {
        requestedUrl = request.url
        return HttpResponse.json({ id: 1, name: 'x' })
      }),
    )

    await apiFetch('things/', {
      schema: ThingSchema,
      query: { search: 'stark', page: 2, house: undefined, empty: '' },
    })

    const params = new URL(requestedUrl).searchParams
    expect(params.get('search')).toBe('stark')
    expect(params.get('page')).toBe('2')
    expect(params.has('house')).toBe(false)
    expect(params.has('empty')).toBe(false)
  })

  it('sends plain objects as JSON', async () => {
    let received: unknown
    server.use(
      http.post('/api/things/', async ({ request }) => {
        received = await request.json()
        return HttpResponse.json({ id: 2, name: 'Ice' }, { status: 201 })
      }),
    )

    await apiFetch('things/', { method: 'POST', body: { name: 'Ice' }, schema: ThingSchema })

    expect(received).toEqual({ name: 'Ice' })
  })

  it('throws ApiValidationError when the response has the wrong shape', async () => {
    server.use(http.get('/api/things/1/', () => HttpResponse.json({ id: '1' })))

    await expect(apiFetch('things/1/', { schema: ThingSchema })).rejects.toBeInstanceOf(
      ApiValidationError,
    )
  })

  it('throws ApiError with the field errors from Django', async () => {
    server.use(
      http.post('/api/dj-rest-auth/registration/', () =>
        HttpResponse.json(
          { username: ['A user with that username already exists.'] },
          { status: 400 },
        ),
      ),
    )

    const error = await apiFetch('dj-rest-auth/registration/', {
      method: 'POST',
      body: {},
    }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(400)
    expect((error as ApiError).fieldErrors).toEqual({
      username: ['A user with that username already exists.'],
    })
  })

  it('uses the "detail" message from Django as the error message', async () => {
    server.use(
      http.get('/api/things/9/', () =>
        HttpResponse.json({ detail: 'Not found.' }, { status: 404 }),
      ),
    )

    await expect(apiFetch('things/9/', { schema: ThingSchema })).rejects.toThrow('Not found.')
  })
})

describe('apiFetch when the login has expired', () => {
  it('refreshes the login and retries the request once', async () => {
    let calls = 0
    let refreshes = 0
    server.use(
      http.get('/api/things/1/', () => {
        calls += 1
        return calls === 1
          ? HttpResponse.json({ detail: 'Token expired' }, { status: 401 })
          : HttpResponse.json({ id: 1, name: 'Needle' })
      }),
      http.post('/api/dj-rest-auth/token/refresh/', () => {
        refreshes += 1
        return HttpResponse.json({})
      }),
    )

    await expect(apiFetch('things/1/', { schema: ThingSchema })).resolves.toEqual({
      id: 1,
      name: 'Needle',
    })
    expect(calls).toBe(2)
    expect(refreshes).toBe(1)
  })

  it('throws a 401 ApiError when the refresh also fails', async () => {
    server.use(
      http.get('/api/things/1/', () => HttpResponse.json({ detail: 'Nope' }, { status: 401 })),
      http.post('/api/dj-rest-auth/token/refresh/', () =>
        HttpResponse.json({ detail: 'Token is invalid' }, { status: 401 }),
      ),
    )

    const error = await apiFetch('things/1/', { schema: ThingSchema }).catch((e: unknown) => e)

    expect(error).toBeInstanceOf(ApiError)
    expect((error as ApiError).status).toBe(401)
  })

  it('refreshes only once when several requests expire together', async () => {
    let refreshes = 0
    const seen = new Set<string>()
    server.use(
      http.get('/api/things/:id/', ({ params }) => {
        const id = String(params.id)
        if (!seen.has(id)) {
          seen.add(id)
          return HttpResponse.json({ detail: 'Token expired' }, { status: 401 })
        }
        return HttpResponse.json({ id: Number(id), name: `thing ${id}` })
      }),
      http.post('/api/dj-rest-auth/token/refresh/', () => {
        refreshes += 1
        return HttpResponse.json({})
      }),
    )

    await Promise.all([
      apiFetch('things/1/', { schema: ThingSchema }),
      apiFetch('things/2/', { schema: ThingSchema }),
      apiFetch('things/3/', { schema: ThingSchema }),
    ])

    expect(refreshes).toBe(1)
  })
})
