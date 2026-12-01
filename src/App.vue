<script setup lang="ts">
// Root component: chooses the data source and lays out the map and panel.
import TelemetryPanel from './components/TelemetryPanel.vue'
import TrackingControls from './components/TrackingControls.vue'
import VesselMap from './components/VesselMap.vue'
import { useNow } from './composables/useNow'
import { useVesselTracking } from './composables/useVesselTracking'
import { SimulatedVesselFeed } from './feed/simulatedVesselFeed'

// The only line that knows the data is simulated. A real back end would
// provide another VesselFeed implementation here (for example over a WebSocket).
const feed = new SimulatedVesselFeed()

const { latest, track, isRunning, start, pause, reset } = useVesselTracking(feed)
const now = useNow()
</script>

<template>
  <!-- Narrow screens: a column that scrolls, with the panel below the map.
       From the md breakpoint (768 px): fills the window, panel beside the map. -->
  <div class="flex min-h-full flex-col bg-white md:h-full">
    <header class="bg-slate-900 px-4 py-3 text-white">
      <h1 class="text-lg font-semibold">Vessel tracker</h1>
    </header>

    <main class="flex flex-1 flex-col md:min-h-0 md:flex-row">
      <!-- A plain div: VesselMap's canvas is already a labelled landmark region. -->
      <div class="h-[60vh] md:h-auto md:flex-1">
        <VesselMap :track="track" :current="latest" />
      </div>

      <aside
        aria-labelledby="telemetry-heading"
        class="border-t border-slate-300 bg-white p-4 text-slate-900 md:w-80 md:overflow-y-auto md:border-t-0 md:border-l"
      >
        <h2 id="telemetry-heading" class="text-base font-semibold">Telemetry</h2>
        <TrackingControls
          class="mt-3"
          :is-running="isRunning"
          @start="start"
          @pause="pause"
          @reset="reset"
        />
        <TelemetryPanel class="mt-4" :report="latest" :now="now" />
      </aside>
    </main>
  </div>
</template>
