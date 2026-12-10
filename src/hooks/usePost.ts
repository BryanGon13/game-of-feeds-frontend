import { useQuery } from '@tanstack/react-query'
import { getPost } from '@/api/posts'
import { queryKeys } from '@/lib/queryKeys'

export function usePost(id: number) {
  return useQuery({
    queryKey: queryKeys.post(id),
    queryFn: ({ signal }) => getPost(id, signal),
    enabled: Number.isInteger(id) && id > 0,
  })
}
