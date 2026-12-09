import { apiFetch } from '@/api/client'
import { SignInResponseSchema, UserSchema, type User } from '@/api/schemas'

export function getCurrentUser(signal?: AbortSignal): Promise<User> {
  return apiFetch('dj-rest-auth/user/', { schema: UserSchema, signal })
}

export async function signIn(credentials: { username: string; password: string }): Promise<User> {
  const { user } = await apiFetch('dj-rest-auth/login/', {
    method: 'POST',
    body: credentials,
    schema: SignInResponseSchema,
    retryOnUnauthorized: false,
  })
  return user
}

export function signUp(details: {
  username: string
  password1: string
  password2: string
}): Promise<void> {
  return apiFetch('dj-rest-auth/registration/', {
    method: 'POST',
    body: details,
    retryOnUnauthorized: false,
  })
}

export function signOut(): Promise<void> {
  return apiFetch('dj-rest-auth/logout/', { method: 'POST', retryOnUnauthorized: false })
}
