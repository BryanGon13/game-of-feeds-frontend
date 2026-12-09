import { apiFetch } from '@/api/client'
import { HouseSchema, paginatedSchema, type House } from '@/api/schemas'

const HousePageSchema = paginatedSchema(HouseSchema)

/** All houses (there are only a handful, so one page is enough) */
export async function getHouses(signal?: AbortSignal): Promise<House[]> {
  const page = await apiFetch('houses/', { schema: HousePageSchema, signal })
  return page.results
}
