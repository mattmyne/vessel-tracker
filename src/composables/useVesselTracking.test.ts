import { effectScope } from 'vue'
import { describe, expect, it } from 'vitest'
import type { VesselFeed, VesselReport, VesselReportListener } from '../feed/vesselFeed'
import { useVesselTracking } from './useVesselTracking'

/**
 * A hand-driven VesselFeed for tests: no timers, reports are sent by calling
 * send(). This is possible because the composable depends only on the
 * VesselFeed interface, not on the simulator.
 */
class FakeFeed implements VesselFeed {
  isRunning = false
  readonly listeners = new Set<VesselReportListener>()

  subscribe(listener: VesselReportListener): () => void {
    this.listeners.add(listener)
    return () => this.listeners.delete(listener)
  }
  start(): void {
    this.isRunning = true
  }
  pause(): void {
    this.isRunning = false
  }
  reset(): void {
    this.isRunning = false
  }
  send(report: VesselReport): void {
    this.listeners.forEach((listener) => listener(report))
  }
}

function report(latitude: number): VesselReport {
  return {
    position: { latitude, longitude: -2 },
    speedKnots: 8,
    headingDegrees: 90,
    timestamp: 1000,
  }
}

/** Runs the composable inside an effect scope, as a component would. */
function setUp(maxTrackPoints?: number) {
  const feed = new FakeFeed()
  const scope = effectScope()
  const tracking = scope.run(() => useVesselTracking(feed, maxTrackPoints))!
  return { feed, scope, tracking }
}

describe('useVesselTracking', () => {
  it('starts with no data and not running', () => {
    const { tracking } = setUp()
    expect(tracking.latest.value).toBeNull()
    expect(tracking.track.value).toEqual([])
    expect(tracking.isRunning.value).toBe(false)
  })

  it('records each report as the latest and adds it to the track', () => {
    const { feed, tracking } = setUp()
    feed.send(report(50.1))
    feed.send(report(50.2))
    expect(tracking.latest.value).toEqual(report(50.2))
    expect(tracking.track.value).toEqual([report(50.1).position, report(50.2).position])
  })

  it('keeps only the most recent track points', () => {
    const { feed, tracking } = setUp(2)
    feed.send(report(50.1))
    feed.send(report(50.2))
    feed.send(report(50.3))
    expect(tracking.track.value.map((p) => p.latitude)).toEqual([50.2, 50.3])
  })

  it('reflects start and pause in isRunning', () => {
    const { tracking } = setUp()
    tracking.start()
    expect(tracking.isRunning.value).toBe(true)
    tracking.pause()
    expect(tracking.isRunning.value).toBe(false)
  })

  it('clears the latest report and the track on reset', () => {
    const { feed, tracking } = setUp()
    tracking.start()
    feed.send(report(50.1))
    tracking.reset()
    expect(tracking.isRunning.value).toBe(false)
    expect(tracking.latest.value).toBeNull()
    expect(tracking.track.value).toEqual([])
  })

  it('stops the feed and unsubscribes when its scope is disposed', () => {
    const { feed, scope, tracking } = setUp()
    tracking.start()
    scope.stop()
    expect(feed.isRunning).toBe(false)
    expect(feed.listeners.size).toBe(0)
  })
})
