import { describe, expect, it } from '@jest/globals'
import { cityMatches, parseVenueQuery } from '../venueQuery'

describe('parseVenueQuery', () => {
  it('returns the whole query as the name when there is no comma', () => {
    expect(parseVenueQuery('  The Crown Hotel ')).toEqual({ name: 'The Crown Hotel', city: '' })
  })

  it('splits name and city on the comma', () => {
    expect(parseVenueQuery('Crown Hotel, Dunedin')).toEqual({ name: 'Crown Hotel', city: 'Dunedin' })
  })

  it('splits on the last comma so names with commas survive', () => {
    expect(parseVenueQuery('Crown Amphitheater, Crown Plaza Hotel, Bangalore')).toEqual({
      name: 'Crown Amphitheater, Crown Plaza Hotel',
      city: 'Bangalore',
    })
  })

  it('leaves the city blank while it has not been typed yet', () => {
    expect(parseVenueQuery('Crown Hotel, ')).toEqual({ name: 'Crown Hotel', city: '' })
  })
})

describe('cityMatches', () => {
  it('matches everything when no city was typed', () => {
    expect(cityMatches('Dunedin', '')).toBe(true)
    expect(cityMatches(null, '')).toBe(true)
  })

  it('matches a case-insensitive prefix', () => {
    expect(cityMatches('Dunedin', 'dun')).toBe(true)
    expect(cityMatches('Dunedin', 'DUNEDIN')).toBe(true)
  })

  it('rejects other cities and missing cities', () => {
    expect(cityMatches('Adelaide', 'dun')).toBe(false)
    expect(cityMatches(null, 'dun')).toBe(false)
  })
})
