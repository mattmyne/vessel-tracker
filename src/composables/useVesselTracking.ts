import { computed, onScopeDispose, ref, shallowRef } from 'vue'
import type { VesselFeed, VesselReport } from '../feed/vesselFeed'
import type { LatLon } from '../geo/geo'

/** Default limit on stored track points: about 17 minutes at one report per second. */
const defaultMaxTrackPoints = 1000

/**
 * Connects a VesselFeed to reactive state for the UI: the latest report,
 * the track history and whether the feed is running.
 *
 * The feed is passed in rather than created here, so the caller chooses
 * the data source (simulator, WebSocket, or a fake in tests).
 */
export function useVesselTracking(feed: VesselFeed, maxTrackPoints = defaultMaxTrackPoints) {
  const latest = shallowRef<VesselReport | null>(null)
  // A shallowRef holding a new array per update: Vue tracks the array as a
  // whole and does not need to make every stored point reactive.
  const track = shallowRef<readonly LatLon[]>([])
  // Mirrors feed.isRunning, which is a plain property that Vue cannot watch.
  const isRunning = ref(feed.isRunning)

  const unsubscribe = feed.subscribe((report) => {
    latest.value = report
    // Keep only the most recent points, so memory use stays bounded.
    track.value = [...track.value, report.position].slice(-maxTrackPoints)
  })

  function start(): void {
    feed.start()
    isRunning.value = feed.isRunning
  }

  function pause(): void {
    feed.pause()
    isRunning.value = feed.isRunning
  }

  function reset(): void {
    feed.reset()
    isRunning.value = feed.isRunning
    latest.value = null
    track.value = []
  }

  // When the component using this is destroyed, stop the feed and stop listening.
  onScopeDispose(() => {
    unsubscribe()
    feed.pause()
  })

  // Expose read-only views, so only the functions above can change the state.
  // (computed is used rather than readonly(), which would wrap every report
  // and track point in a read-only proxy.)
  return {
    latest: computed(() => latest.value),
    track: computed(() => track.value),
    isRunning: computed(() => isRunning.value),
    start,
    pause,
    reset,
  }
}
