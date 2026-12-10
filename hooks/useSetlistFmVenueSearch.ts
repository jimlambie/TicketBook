import { useQuery } from '@tanstack/react-query'
import { cityMatches, parseVenueQuery } from '@/lib/venueQuery'

export interface SetlistFmVenue {
  id: string
  name: string
  city: string
  countryCode: string
  countryName: string
}

async function fetchVenues(apiKey: string, name: string, cityName?: string): Promise<SetlistFmVenue[]> {
  const params = new URLSearchParams({ name, p: '1' })
  if (cityName) {
    params.set('cityName', cityName)
  }
  const res = await fetch(`https://api.setlist.fm/rest/1.0/search/venues?${params}`, {
    headers: {
      'x-api-key': apiKey,
      'Accept': 'application/json',
    },
  })
  if (!res.ok) {
    if (res.status === 404) {
      return []
    }
    throw new Error(`setlist.fm venues ${res.status}`)
  }
  const data = await res.json() as { venue?: Record<string, unknown>[] }
  // Return the whole page (up to 30): common names like "The Crown Hotel"
  // push the right city well past the first handful of results.
  return (data.venue ?? []).map(v => {
    const city = v.city as Record<string, unknown> | undefined
    const country = city?.country as Record<string, unknown> | undefined
    return {
      id: v.id as string,
      name: v.name as string,
      city: (city?.name as string) ?? '',
      countryCode: (country?.code as string) ?? '',
      countryName: (country?.name as string) ?? '',
    }
  })
}

// Accepts "name" or "name, city". setlist.fm's cityName filter needs the full
// city name, so when it finds nothing (e.g. the city is still being typed) we
// fall back to a name-only search narrowed to cities starting with the input.
export function useSetlistFmVenueSearch(query: string) {
  const apiKey = process.env.EXPO_PUBLIC_SETLISTFM_API_KEY
  const { name, city } = parseVenueQuery(query)

  return useQuery({
    queryKey: ['setlistfm', 'venues', name, city],
    queryFn: async (): Promise<SetlistFmVenue[]> => {
      if (!name || !apiKey) {
        return []
      }
      if (!city) {
        return fetchVenues(apiKey, name)
      }
      const inCity = await fetchVenues(apiKey, name, city)
      if (inCity.length > 0) {
        return inCity
      }
      const all = await fetchVenues(apiKey, name)
      return all.filter(v => cityMatches(v.city, city))
    },
    enabled: name.length >= 2 && !!apiKey,
    staleTime: 60_000,
    retry: 1,
  })
}
