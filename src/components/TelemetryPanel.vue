<script setup lang="ts">
import { computed } from 'vue'
import type { VesselReport } from '../feed/vesselFeed'
import {
  formatHeading,
  formatLatitude,
  formatLongitude,
  formatSpeed,
  formatTimeSince,
} from '../format/format'

const props = defineProps<{
  /** The latest report, or null before the first one arrives. */
  report: VesselReport | null
  /** The current time in milliseconds since the Unix epoch, used for "time since last update". */
  now: number
}>()

/** Label and value pairs to display, or an empty list before the first report. */
const rows = computed(() => {
  const report = props.report
  if (!report) {
    return []
  }
  return [
    { label: 'Latitude', value: formatLatitude(report.position.latitude) },
    { label: 'Longitude', value: formatLongitude(report.position.longitude) },
    { label: 'Speed', value: formatSpeed(report.speedKnots) },
    { label: 'Heading', value: formatHeading(report.headingDegrees) },
    { label: 'Last update', value: formatTimeSince(props.now - report.timestamp) },
  ]
})
</script>

<template>
  <!-- A description list is the semantic element for label and value pairs. -->
  <dl v-if="rows.length > 0" class="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
    <template v-for="row in rows" :key="row.label">
      <dt class="text-slate-700">{{ row.label }}</dt>
      <!-- tabular-nums keeps digits the same width, so values do not jitter as they change. -->
      <dd class="font-medium text-slate-900 tabular-nums">{{ row.value }}</dd>
    </template>
  </dl>
  <p v-else class="text-slate-700">No position yet. Press Start to begin tracking.</p>
</template>
