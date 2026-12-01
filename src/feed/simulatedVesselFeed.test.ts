import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { advanceAlongRoute, routeStart, stateAt, type Waypoint } from './route'
import { SimulatedVesselFeed } from './simulatedVesselFeed'
import type { VesselReport } from './vesselFeed'

// A long straight leg east and back, so a few ticks never reach the end.
const route: Waypoint[] = [
  { position: { latitude: 0, longitude: 0 }, speedKnots: 10 },
  { position: { latitude: 0, longitude: 1 }, speedKnots: 10 },
]

// Each tick moves the vessel by this many simulated seconds (1 s × time scale 10).
const secondsPerTick = 10

function createFeed() {
  const feed = new SimulatedVesselFeed({ route, intervalMs: 1000, timeScale: 10 })
  const reports: VesselReport[] = []
  feed.subscribe((report) => reports.push(report))
  return { feed, reports }
}

function expectedPositionAfterTicks(ticks: number) {
  const progress = advanceAlongRoute(route, routeStart, ticks * secondsPerTick)
  return stateAt(route, progress).position
}

describe('SimulatedVesselFeed', () => {
  beforeEach(() => {
    // Fake timers let the tests move time forward instantly; they also fake Date.now().
    vi.useFakeTimers()
    vi.setSystemTime(new Date('2026-01-01T12:00:00Z'))
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('sends nothing until started', () => {
    const { feed, reports } = createFeed()
    vi.advanceTimersByTime(5000)
    expect(reports).toHaveLength(0)
    expect(feed.isRunning).toBe(false)
  })

  it('reports the start position as soon as it is started', () => {
    const { feed, reports } = createFeed()
    feed.start()
    expect(feed.isRunning).toBe(true)
    expect(reports).toHaveLength(1)
    expect(reports[0].position).toEqual(route[0].position)
    expect(reports[0].speedKnots).toBe(10)
    expect(reports[0].headingDegrees).toBeCloseTo(90, 6)
    expect(reports[0].timestamp).toBe(Date.parse('2026-01-01T12:00:00Z'))
  })

  it('sends one report per interval, moving along the route', () => {
    const { feed, reports } = createFeed()
    feed.start()
    vi.advanceTimersByTime(3000)
    expect(reports).toHaveLength(4)
    expect(reports[3].position).toEqual(expectedPositionAfterTicks(3))
    expect(reports[3].timestamp - reports[0].timestamp).toBe(3000)
  })

  it('does not speed up if start is called twice', () => {
    const { feed, reports } = createFeed()
    feed.start()
    feed.start()
    vi.advanceTimersByTime(2000)
    expect(reports).toHaveLength(3)
  })

  it('stops sending reports when paused', () => {
    const { feed, reports } = createFeed()
    feed.start()
    vi.advanceTimersByTime(2000)
    feed.pause()
    expect(feed.isRunning).toBe(false)
    vi.advanceTimersByTime(5000)
    expect(reports).toHaveLength(3)
  })

  it('resumes from where it was paused', () => {
    const { feed, reports } = createFeed()
    feed.start()
    vi.advanceTimersByTime(2000)
    feed.pause()
    vi.advanceTimersByTime(5000)
    feed.start()
    vi.advanceTimersByTime(1000)
    expect(reports.at(-1)?.position).toEqual(expectedPositionAfterTicks(3))
  })

  it('returns to the start of the route when reset', () => {
    const { feed, reports } = createFeed()
    feed.start()
    vi.advanceTimersByTime(3000)
    feed.reset()
    expect(feed.isRunning).toBe(false)
    vi.advanceTimersByTime(5000)
    expect(reports).toHaveLength(4)

    feed.start()
    expect(reports.at(-1)?.position).toEqual(route[0].position)
  })

  it('stops calling a listener once it has unsubscribed', () => {
    const feed = new SimulatedVesselFeed({ route })
    const listener = vi.fn()
    const unsubscribe = feed.subscribe(listener)
    feed.start()
    unsubscribe()
    vi.advanceTimersByTime(3000)
    expect(listener).toHaveBeenCalledTimes(1)
    feed.pause()
  })

  it('rejects an invalid route', () => {
    expect(() => new SimulatedVesselFeed({ route: [route[0]] })).toThrow()
  })
})
