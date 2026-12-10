export interface VenueQuery {
  name: string
  city: string
}

// Split a venue search like "The Crown Hotel, Dunedin" into a name and a city.
// The last comma separates them, since a few venue names contain commas of
// their own. With no comma, or nothing after it, the city is blank.
export function parseVenueQuery(query: string): VenueQuery {
  const trimmed = query.trim()
  const comma = trimmed.lastIndexOf(',')
  if (comma === -1) {
    return { name: trimmed, city: '' }
  }
  return {
    name: trimmed.slice(0, comma).trim(),
    city: trimmed.slice(comma + 1).trim(),
  }
}

// True when a venue's city starts with the typed city, ignoring case, so a
// partly typed "dun" still matches "Dunedin".
export function cityMatches(venueCity: string | null | undefined, typedCity: string): boolean {
  if (!typedCity) {
    return true
  }
  return (venueCity ?? '').toLowerCase().startsWith(typedCity.toLowerCase())
}
