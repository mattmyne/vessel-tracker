import { describe, expect, it } from 'vitest'
import { bearingDegrees, distanceMetres, interpolate } from './geo'

const origin = { latitude: 50, longitude: -2 }

describe('distanceMetres', () => {
  it('is zero between a point and itself', () => {
    expect(distanceMetres(origin, origin)).toBe(0)
  })

  it('gives about 111.2 km for one degree of latitude', () => {
    const oneDegreeNorth = { latitude: 51, longitude: -2 }
    expect(distanceMetres(origin, oneDegreeNorth)).toBeCloseTo(111_195, -1)
  })

  it('is the same in both directions', () => {
    const other = { latitude: 50.7, longitude: -1.9 }
    expect(distanceMetres(origin, other)).toBeCloseTo(distanceMetres(other, origin), 6)
  })
})

describe('bearingDegrees', () => {
  it.each([
    ['north', { latitude: 50.1, longitude: -2 }, 0],
    ['east', { latitude: 50, longitude: -1.9 }, 90],
    ['south', { latitude: 49.9, longitude: -2 }, 180],
    ['west', { latitude: 50, longitude: -2.1 }, 270],
  ])('is about %s', (_name, to, expected) => {
    // East and west bearings are very slightly off 90 and 270 on a sphere.
    expect(bearingDegrees(origin, to)).toBeCloseTo(expected, 0)
  })

  it('stays in the range 0 to 360', () => {
    const northWest = { latitude: 50.1, longitude: -2.1 }
    const bearing = bearingDegrees(origin, northWest)
    expect(bearing).toBeGreaterThanOrEqual(0)
    expect(bearing).toBeLessThan(360)
  })
})

describe('interpolate', () => {
  const to = { latitude: 51, longitude: -1 }

  it('returns the start point at fraction 0', () => {
    expect(interpolate(origin, to, 0)).toEqual(origin)
  })

  it('returns the end point at fraction 1', () => {
    expect(interpolate(origin, to, 1)).toEqual(to)
  })

  it('returns the midpoint at fraction 0.5', () => {
    expect(interpolate(origin, to, 0.5)).toEqual({ latitude: 50.5, longitude: -1.5 })
  })
})
