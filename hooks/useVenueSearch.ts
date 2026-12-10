import { useQuery } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import type { Venue } from '@/lib/database.types'
import { parseVenueQuery } from '@/lib/venueQuery'

// Accepts "name" or "name, city"; the city narrows results by prefix.
export function useVenueSearch(query: string) {
  const { name, city } = parseVenueQuery(query)

  return useQuery({
    queryKey: ['venues', 'search', name, city],
    queryFn: async (): Promise<Venue[]> => {
      let request = supabase
        .from('venues')
        .select('*')
        .ilike('name', `%${name}%`)
      if (city) {
        request = request.ilike('city', `${city}%`)
      }
      const { data, error } = await request.limit(8)
      if (error) {
        throw error
      }
      return data ?? []
    },
    enabled: name.length >= 2,
    staleTime: 30_000,
  })
}
