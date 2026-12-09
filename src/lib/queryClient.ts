import { QueryClient } from '@tanstack/react-query'
import { ApiError } from '@/api/client'

/** Don't retry errors that won't fix themselves (400, 401, 403, 404…) */
function shouldRetry(failureCount: number, error: unknown): boolean {
  if (error instanceof ApiError && error.status < 500) return false
  return failureCount < 2
}

export function createQueryClient(): QueryClient {
  return new QueryClient({
    defaultOptions: {
      queries: {
        staleTime: 30_000, // reuse loaded data for 30s before refetching
        retry: shouldRetry,
        refetchOnWindowFocus: false,
      },
      mutations: { retry: false },
    },
  })
}
