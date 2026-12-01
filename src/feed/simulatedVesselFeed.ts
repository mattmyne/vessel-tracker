import { pooleHarbourRoute } from './pooleHarbourRoute'
import {
  advanceAlongRoute,
  routeStart,
  stateAt,
  validateRoute,
  type RouteProgress,
  type Waypoint,
} from './route'
import type { VesselFeed, VesselReport, VesselReportListener } from './vesselFeed'

export interface SimulatedVesselFeedOptions {
  /** The route to follow. Defaults to a loop around Poole Harbour. */
  route?: readonly Waypoint[]
  /** Real time between reports, in milliseconds. Defaults to 1000. */
  intervalMs?: number
  /**
   * How many times faster than real time the vessel moves. Defaults to 10,
   * so that movement is visible on the map. Reported speeds are unaffected.
   */
  timeScale?: number
}

/** A VesselFeed that moves a simulated vessel around a fixed route. */
export class SimulatedVesselFeed implements VesselFeed {
  private readonly route: readonly Waypoint[]
  private readonly intervalMs: number
  private readonly timeScale: number
  private readonly listeners = new Set<VesselReportListener>()
  private progress: RouteProgress = routeStart
  private timerId: ReturnType<typeof setInterval> | undefined

  constructor(options: SimulatedVesselFeedOptions = {}) {
    this.route = options.route ?? pooleHarbourRoute
    this.intervalMs = options.intervalMs ?? 1000
    this.timeScale = options.timeScale ?? 10
    validateRoute(this.route)
  }

  get isRunning(): boolean {
    return this.timerId !== undefined
  }

  subscribe(listener: VesselReportListener): () => void {
    this.listeners.add(listener)
    return () => {
      this.listeners.delete(listener)
    }
  }

  start(): void {
    if (this.isRunning) {
      return
    }
    // Report the current position straight away, so the UI does not wait a
    // full interval for the first update.
    this.emit()
    this.timerId = setInterval(() => this.tick(), this.intervalMs)
  }

  pause(): void {
    clearInterval(this.timerId)
    this.timerId = undefined
  }

  reset(): void {
    this.pause()
    this.progress = routeStart
  }

  private tick(): void {
    const simulatedSeconds = (this.intervalMs / 1000) * this.timeScale
    this.progress = advanceAlongRoute(this.route, this.progress, simulatedSeconds)
    this.emit()
  }

  private emit(): void {
    const report: VesselReport = { ...stateAt(this.route, this.progress), timestamp: Date.now() }
    this.listeners.forEach((listener) => listener(report))
  }
}
