import type { LatLon } from '../geo/geo'

/** One position report from a vessel, as the UI receives it. */
export interface VesselReport {
  position: LatLon
  /** Speed over ground, in knots. */
  speedKnots: number
  /** Heading in degrees true: 0 is north, 90 is east, range [0, 360). */
  headingDegrees: number
  /** When the report was produced, in milliseconds since the Unix epoch. */
  timestamp: number
}

export type VesselReportListener = (report: VesselReport) => void

/**
 * A source of live position reports for one vessel.
 *
 * The UI depends only on this interface, so the simulator can be swapped
 * for a real feed (for example over a WebSocket) without changing the UI.
 */
export interface VesselFeed {
  /** Registers a listener for new reports. Returns a function that removes it. */
  subscribe(listener: VesselReportListener): () => void

  /** Starts (or resumes) sending reports. Does nothing if already running. */
  start(): void

  /** Stops sending reports, keeping the current state so start() resumes from it. */
  pause(): void

  /** Stops sending reports and returns to the initial state. */
  reset(): void

  /** Whether reports are currently being sent. */
  readonly isRunning: boolean
}
