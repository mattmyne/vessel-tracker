<script setup lang="ts">
import type { Feature, LineString } from 'geojson'
import * as maplibregl from 'maplibre-gl'
import 'maplibre-gl/dist/maplibre-gl.css'
import workerUrl from 'maplibre-gl/dist/maplibre-gl-worker.mjs?url'
import { onBeforeUnmount, onMounted, useTemplateRef, watch } from 'vue'
import type { VesselReport } from '../feed/vesselFeed'
import type { LatLon } from '../geo/geo'

// MapLibre parses map data in a Web Worker. It normally finds the worker file
// next to its own script, but Vite bundles the script elsewhere, so give Vite
// the worker file directly (?url copies it into the build and returns its URL).
maplibregl.setWorkerUrl(workerUrl)

const props = defineProps<{
  /** Past positions, oldest first. */
  track: readonly LatLon[]
  /** The latest report, or null before the first one arrives. */
  current: VesselReport | null
}>()

// The area shown when the map opens: Poole Quay, the harbour entrance and the
// edge of Poole Bay, as [south-west, north-east] corners in [longitude, latitude]
// order (MapLibre's order). MapLibre chooses the zoom that fits the screen.
const pooleHarbourBounds: [[number, number], [number, number]] = [
  [-1.99, 50.66],
  [-1.915, 50.715],
]

const container = useTemplateRef<HTMLDivElement>('container')

// Kept in plain variables, not refs: Vue's reactive proxies would slow
// MapLibre down and can break it. Vue does not need to watch the map itself.
let map: maplibregl.Map | undefined
let marker: maplibregl.Marker | undefined
let isMapLoaded = false

/** The track as GeoJSON. Note GeoJSON coordinates are [longitude, latitude]. */
function trackAsGeoJson(): Feature<LineString> {
  return {
    type: 'Feature',
    properties: {},
    geometry: {
      type: 'LineString',
      coordinates: props.track.map((point) => [point.longitude, point.latitude]),
    },
  }
}

/** A north-pointing arrow; the marker rotates it to the vessel's heading. */
function createVesselElement(): HTMLElement {
  const element = document.createElement('div')
  element.innerHTML = `
    <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
      <path d="M14 2 L24 25 L14 19 L4 25 Z" fill="#ea580c" stroke="#ffffff" stroke-width="2"
        stroke-linejoin="round" />
    </svg>`
  return element
}

function updateTrack(): void {
  if (!map || !isMapLoaded) {
    return
  }
  const source = map.getSource<maplibregl.GeoJSONSource>('track')
  source?.setData(trackAsGeoJson())
}

function updateMarker(): void {
  if (!map) {
    return
  }
  if (!props.current) {
    marker?.remove()
    marker = undefined
    return
  }

  const { latitude, longitude } = props.current.position
  if (!marker) {
    marker = new maplibregl.Marker({
      element: createVesselElement(),
      // Rotate relative to north on the map, not to the screen.
      rotationAlignment: 'map',
    })
    // role="img" is needed for screen readers to announce the label of a plain element.
    marker.getElement().setAttribute('role', 'img')
    marker.getElement().setAttribute('aria-label', 'Vessel position')
  }
  marker.setLngLat([longitude, latitude]).setRotation(props.current.headingDegrees)
  // A marker needs a position before it is added to the map; adding it again does nothing.
  marker.addTo(map)
}

onMounted(() => {
  if (!container.value) {
    return
  }

  map = new maplibregl.Map({
    container: container.value,
    bounds: pooleHarbourBounds,
    fitBoundsOptions: { padding: 20 },
    // Always show the full attribution text, as the OpenStreetMap licence requires.
    attributionControl: { compact: false },
    // MapLibre makes the map canvas a focusable landmark region with this label.
    locale: {
      'Map.Title':
        'Map of Poole Harbour showing the vessel and its track. Use the arrow keys to pan and the plus and minus keys to zoom.',
    },
    style: {
      version: 8,
      sources: {
        osm: {
          type: 'raster',
          tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
          tileSize: 256,
          maxzoom: 19,
          attribution:
            '© <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
        },
      },
      layers: [{ id: 'osm', type: 'raster', source: 'osm' }],
    },
  })

  map.addControl(new maplibregl.NavigationControl({ showCompass: false }), 'top-right')

  // Sources and layers can only be added once the style has loaded.
  map.on('load', () => {
    map?.addSource('track', { type: 'geojson', data: trackAsGeoJson() })
    map?.addLayer({
      id: 'track',
      type: 'line',
      source: 'track',
      layout: { 'line-join': 'round', 'line-cap': 'round' },
      paint: { 'line-color': '#1d4ed8', 'line-width': 3 },
    })
    isMapLoaded = true
    updateTrack()
  })

  updateMarker()
})

onBeforeUnmount(() => {
  // Frees the WebGL context and event listeners.
  map?.remove()
  map = undefined
  marker = undefined
  isMapLoaded = false
})

// deep: 1 also reacts when points are pushed onto the same array, without
// the cost of watching every point inside it.
watch(() => props.track, updateTrack, { deep: 1 })
watch(() => props.current, updateMarker)
</script>

<template>
  <div ref="container" class="h-full w-full"></div>
</template>
