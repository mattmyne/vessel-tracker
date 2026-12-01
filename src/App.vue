<script setup lang="ts">
// Root component: lays out the header, map and telemetry panel.
import { ref } from 'vue'
import TelemetryPanel from './components/TelemetryPanel.vue'
import TrackingControls from './components/TrackingControls.vue'
import VesselMap from './components/VesselMap.vue'
import { pooleHarbourRoute } from './feed/pooleHarbourRoute'
import type { VesselReport } from './feed/vesselFeed'

// TEMPORARY (steps 6 and 7): static preview data so the components can be
// checked. Replaced by the live feed in step 8.
const previewTrack = [...pooleHarbourRoute, pooleHarbourRoute[0]].map((w) => w.position)
const previewCurrent: VesselReport = {
  position: pooleHarbourRoute[0].position,
  speedKnots: 8,
  headingDegrees: 135,
  timestamp: Date.now() - 4000,
}
const previewNow = Date.now()
const previewIsRunning = ref(false)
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
        <VesselMap :track="previewTrack" :current="previewCurrent" />
      </div>

      <aside
        aria-labelledby="telemetry-heading"
        class="border-t border-slate-300 bg-white p-4 text-slate-900 md:w-80 md:overflow-y-auto md:border-t-0 md:border-l"
      >
        <h2 id="telemetry-heading" class="text-base font-semibold">Telemetry</h2>
        <TrackingControls
          class="mt-3"
          :is-running="previewIsRunning"
          @start="previewIsRunning = true"
          @pause="previewIsRunning = false"
          @reset="previewIsRunning = false"
        />
        <TelemetryPanel class="mt-4" :report="previewCurrent" :now="previewNow" />
      </aside>
    </main>
  </div>
</template>
