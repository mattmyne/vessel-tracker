<script setup lang="ts">
// Root component: lays out the header, map and telemetry panel.
// The map, panel contents and controls are added in later steps.
</script>

<template>
  <!-- Narrow screens: a column that scrolls, with the panel below the map.
       From the md breakpoint (768 px): fills the window, panel beside the map. -->
  <div class="flex min-h-full flex-col bg-white md:h-full">
    <header class="bg-slate-900 px-4 py-3 text-white">
      <h1 class="text-lg font-semibold">Vessel tracker</h1>
    </header>

    <main class="flex flex-1 flex-col md:min-h-0 md:flex-row">
      <section
        aria-label="Map"
        class="flex h-[60vh] items-center justify-center bg-slate-200 text-slate-700 md:h-auto md:flex-1"
      >
        Map goes here
      </section>

      <aside
        aria-labelledby="telemetry-heading"
        class="border-t border-slate-300 bg-white p-4 text-slate-900 md:w-80 md:overflow-y-auto md:border-t-0 md:border-l"
      >
        <h2 id="telemetry-heading" class="text-base font-semibold">Telemetry</h2>
        <p class="mt-2 text-slate-700">Telemetry and controls go here.</p>
      </aside>
    </main>
  </div>
</template>
