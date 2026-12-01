// Pure functions for moving along a looping route of waypoints.
// No timers here, so the maths can be tested directly.

import { bearingDegrees, distanceMetres, interpolate, type LatLon } from '../geo/geo'

export interface Waypoint {
  position: LatLon
  /** Speed for the leg that starts at this waypoint, in knots. */
  speedKnots: number
}

/**
 * How far along the route the vessel is: which leg it is on, and how far
 * along that leg. Leg i runs from waypoint i to waypoint i + 1; the last leg
 * runs from the last waypoint back to the first, so the route loops.
 */
export interface RouteProgress {
  legIndex: number
  metresAlongLeg: number
}

/** The vessel's state at a point on the route. */
export interface RouteState {
  position: LatLon
  speedKnots: number
  headingDegrees: number
}

export const routeStart: RouteProgress = { legIndex: 0, metresAlongLeg: 0 }

const metresPerSecondPerKnot = 1852 / 3600

export function knotsToMetresPerSecond(knots: number): number {
  return knots * metresPerSecondPerKnot
}

interface Leg {
  from: Waypoint
  to: Waypoint
  lengthMetres: number
}

function getLeg(route: readonly Waypoint[], legIndex: number): Leg {
  const from = route[legIndex]
  const to = route[(legIndex + 1) % route.length]
  return { from, to, lengthMetres: distanceMetres(from.position, to.position) }
}

/** Throws if the route could not be followed (too few waypoints, or a speed that is not positive). */
export function validateRoute(route: readonly Waypoint[]): void {
  if (route.length < 2) {
    throw new Error('A route needs at least two waypoints.')
  }
  if (route.some((waypoint) => waypoint.speedKnots <= 0)) {
    throw new Error('Every waypoint needs a speed greater than zero.')
  }
}

/**
 * Moves along the route for the given number of seconds, travelling each leg
 * at its own speed and continuing onto the next leg (looping back to the
 * start) when one is finished.
 */
export function advanceAlongRoute(
  route: readonly Waypoint[],
  progress: RouteProgress,
  seconds: number,
): RouteProgress {
  let { legIndex, metresAlongLeg } = progress
  let secondsLeft = seconds

  while (secondsLeft > 0) {
    const leg = getLeg(route, legIndex)
    const metresPerSecond = knotsToMetresPerSecond(leg.from.speedKnots)
    const secondsToEndOfLeg = (leg.lengthMetres - metresAlongLeg) / metresPerSecond

    if (secondsLeft < secondsToEndOfLeg) {
      // The vessel stays on this leg.
      metresAlongLeg += metresPerSecond * secondsLeft
      secondsLeft = 0
    } else {
      // The vessel reaches the end of this leg and carries on to the next one.
      secondsLeft -= secondsToEndOfLeg
      legIndex = (legIndex + 1) % route.length
      metresAlongLeg = 0
    }
  }

  return { legIndex, metresAlongLeg }
}

/** Position, speed and heading at a point on the route. */
export function stateAt(route: readonly Waypoint[], progress: RouteProgress): RouteState {
  const leg = getLeg(route, progress.legIndex)
  const fraction = leg.lengthMetres > 0 ? progress.metresAlongLeg / leg.lengthMetres : 0

  return {
    position: interpolate(leg.from.position, leg.to.position, fraction),
    speedKnots: leg.from.speedKnots,
    headingDegrees: bearingDegrees(leg.from.position, leg.to.position),
  }
}
