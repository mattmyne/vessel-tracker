import { describe, expect, it } from 'vitest'
import { distanceMetres } from '../geo/geo'
import { pooleHarbourRoute } from './pooleHarbourRoute'
import {
  advanceAlongRoute,
  knotsToMetresPerSecond,
  routeStart,
  stateAt,
  validateRoute,
  type Waypoint,
} from './route'

// A simple out-and-back route: east at 10 knots, then back west at 20 knots.
const west = { latitude: 0, longitude: 0 }
const east = { latitude: 0, longitude: 0.01 }
const route: Waypoint[] = [
  { position: west, speedKnots: 10 },
  { position: east, speedKnots: 20 },
]
const legMetres = distanceMetres(west, east)
const secondsForFirstLeg = legMetres / knotsToMetresPerSecond(10)
const secondsForSecondLeg = legMetres / knotsToMetresPerSecond(20)

describe('knotsToMetresPerSecond', () => {
  it('converts one knot (1852 m per hour)', () => {
    expect(knotsToMetresPerSecond(1)).toBeCloseTo(0.5144, 4)
  })
})

describe('advanceAlongRoute', () => {
  it('does not move in zero seconds', () => {
    expect(advanceAlongRoute(route, routeStart, 0)).toEqual(routeStart)
  })

  it('moves along the current leg at that leg’s speed', () => {
    const progress = advanceAlongRoute(route, routeStart, 10)
    expect(progress.legIndex).toBe(0)
    expect(progress.metresAlongLeg).toBeCloseTo(knotsToMetresPerSecond(10) * 10, 6)
  })

  it('carries on to the next leg, at the next leg’s speed', () => {
    const progress = advanceAlongRoute(route, routeStart, secondsForFirstLeg + 10)
    expect(progress.legIndex).toBe(1)
    expect(progress.metresAlongLeg).toBeCloseTo(knotsToMetresPerSecond(20) * 10, 6)
  })

  it('loops back to the first leg after the last one', () => {
    const loopSeconds = secondsForFirstLeg + secondsForSecondLeg
    const progress = advanceAlongRoute(route, routeStart, loopSeconds + 10)
    expect(progress.legIndex).toBe(0)
    expect(progress.metresAlongLeg).toBeCloseTo(knotsToMetresPerSecond(10) * 10, 6)
  })

  it('gives the same result in one large step or many small ones', () => {
    let progress = routeStart
    for (let i = 0; i < 300; i++) {
      progress = advanceAlongRoute(route, progress, 1)
    }
    const oneStep = advanceAlongRoute(route, routeStart, 300)
    expect(progress.legIndex).toBe(oneStep.legIndex)
    expect(progress.metresAlongLeg).toBeCloseTo(oneStep.metresAlongLeg, 6)
  })
})

describe('stateAt', () => {
  it('is at the first waypoint at the start, heading towards the second', () => {
    const state = stateAt(route, routeStart)
    expect(state.position).toEqual(west)
    expect(state.speedKnots).toBe(10)
    expect(state.headingDegrees).toBeCloseTo(90, 6)
  })

  it('is halfway along a leg when it has travelled half its length', () => {
    const state = stateAt(route, { legIndex: 0, metresAlongLeg: legMetres / 2 })
    expect(state.position.latitude).toBeCloseTo(0, 9)
    expect(state.position.longitude).toBeCloseTo(0.005, 9)
  })

  it('uses the speed and heading of the return leg', () => {
    const state = stateAt(route, { legIndex: 1, metresAlongLeg: 0 })
    expect(state.position).toEqual(east)
    expect(state.speedKnots).toBe(20)
    expect(state.headingDegrees).toBeCloseTo(270, 6)
  })
})

describe('validateRoute', () => {
  it('accepts a valid route', () => {
    expect(() => validateRoute(route)).not.toThrow()
  })

  it('rejects a route with fewer than two waypoints', () => {
    expect(() => validateRoute([route[0]])).toThrow()
  })

  it('rejects a waypoint with a speed of zero', () => {
    expect(() => validateRoute([route[0], { position: east, speedKnots: 0 }])).toThrow()
  })
})

describe('pooleHarbourRoute', () => {
  it('is a valid route', () => {
    expect(() => validateRoute(pooleHarbourRoute)).not.toThrow()
  })

  it('has no zero-length legs', () => {
    pooleHarbourRoute.forEach((waypoint, i) => {
      const next = pooleHarbourRoute[(i + 1) % pooleHarbourRoute.length]
      expect(distanceMetres(waypoint.position, next.position)).toBeGreaterThan(0)
    })
  })
})
