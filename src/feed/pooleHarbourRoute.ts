import type { Waypoint } from './route'

// An illustrative route from Poole Quay, through the harbour and its entrance
// at Sandbanks, out into Poole Bay. Coordinates are approximate and only for
// this demonstration: they are not suitable for navigation.

const harbourSpeedKnots = 8 // The harbour speed limit is 10 knots.
const baySpeedKnots = 15

const outbound: Waypoint[] = [
  // Off Poole Quay
  { position: { latitude: 50.71, longitude: -1.983 }, speedKnots: harbourSpeedKnots },
  { position: { latitude: 50.704, longitude: -1.976 }, speedKnots: harbourSpeedKnots },
  // North of Brownsea Island
  { position: { latitude: 50.699, longitude: -1.965 }, speedKnots: harbourSpeedKnots },
  // East of Brownsea Castle, then down the channel west of North Haven Point
  { position: { latitude: 50.6956, longitude: -1.9517 }, speedKnots: harbourSpeedKnots },
  { position: { latitude: 50.6902, longitude: -1.953 }, speedKnots: harbourSpeedKnots },
  { position: { latitude: 50.6848, longitude: -1.9534 }, speedKnots: harbourSpeedKnots },
  // Harbour entrance, between Sandbanks and South Haven Point
  { position: { latitude: 50.682, longitude: -1.9508 }, speedKnots: harbourSpeedKnots },
  { position: { latitude: 50.6793, longitude: -1.9431 }, speedKnots: harbourSpeedKnots },
  // Poole Bay
  { position: { latitude: 50.67, longitude: -1.933 }, speedKnots: baySpeedKnots },
  { position: { latitude: 50.664, longitude: -1.92 }, speedKnots: baySpeedKnots },
]

/**
 * The full loop: out to Poole Bay, then back the same way. The route loops
 * from the last waypoint to the first, so the start is not repeated at the end.
 */
export const pooleHarbourRoute: readonly Waypoint[] = [
  ...outbound,
  ...outbound.slice(1, -1).reverse(),
]
