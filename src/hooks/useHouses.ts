import { useQuery } from '@tanstack/react-query'
import { getHouses } from '@/api/houses'

/** The houses hardly ever change, so they're loaded once per visit */
export function useHouses() {
  return useQuery({
    queryKey: ['houses'],
    queryFn: ({ signal }) => getHouses(signal),
    staleTime: Number.POSITIVE_INFINITY,
  })
}
