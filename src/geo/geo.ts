// Small geographic helpers. Angles are in degrees, distances in metres.

export interface LatLon {
  latitude: number
  longitude: number
}

// Mean radius of the Earth, as used by the haversine formula.
const earthRadiusMetres = 6_371_000

function toRadians(degrees: number): number {
  return (degrees * Math.PI) / 180
}

function toDegrees(radians: number): number {
  return (radians * 180) / Math.PI
}

/** Great-circle distance between two points, using the haversine formula. */
export function distanceMetres(from: LatLon, to: LatLon): number {
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const deltaLat = lat2 - lat1
  const deltaLon = toRadians(to.longitude - from.longitude)

  const a =
    Math.sin(deltaLat / 2) ** 2 + Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2
  return 2 * earthRadiusMetres * Math.asin(Math.sqrt(a))
}

/** Initial bearing from one point towards another: 0 is north, 90 is east, range [0, 360). */
export function bearingDegrees(from: LatLon, to: LatLon): number {
  const lat1 = toRadians(from.latitude)
  const lat2 = toRadians(to.latitude)
  const deltaLon = toRadians(to.longitude - from.longitude)

  const y = Math.sin(deltaLon) * Math.cos(lat2)
  const x = Math.cos(lat1) * Math.sin(lat2) - Math.sin(lat1) * Math.cos(lat2) * Math.cos(deltaLon)
  return (toDegrees(Math.atan2(y, x)) + 360) % 360
}

/**
 * The point a given fraction (0 to 1) of the way from one point to another.
 * Uses straight-line interpolation of latitude and longitude, which is accurate
 * to well under a metre over the short legs used here.
 */
export function interpolate(from: LatLon, to: LatLon, fraction: number): LatLon {
  return {
    latitude: from.latitude + (to.latitude - from.latitude) * fraction,
    longitude: from.longitude + (to.longitude - from.longitude) * fraction,
  }
}
