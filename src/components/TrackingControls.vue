<script setup lang="ts">
defineProps<{
  /** Whether the feed is currently sending reports. */
  isRunning: boolean
}>()

const emit = defineEmits<{
  start: []
  pause: []
  reset: []
}>()

// Shared button styles, including a clear focus ring for keyboard users.
const buttonBase =
  'rounded px-4 py-2 font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700'
</script>

<template>
  <div>
    <!-- One Start/Pause toggle rather than separate buttons: disabling the
         button just pressed would move keyboard focus away from the controls. -->
    <div class="flex gap-2">
      <button
        type="button"
        :class="[buttonBase, 'bg-blue-700 text-white hover:bg-blue-800']"
        @click="isRunning ? emit('pause') : emit('start')"
      >
        {{ isRunning ? 'Pause' : 'Start' }}
      </button>
      <button
        type="button"
        :class="[buttonBase, 'border border-slate-400 bg-white text-slate-900 hover:bg-slate-100']"
        @click="emit('reset')"
      >
        Reset
      </button>
    </div>

    <!-- role="status" makes screen readers announce the change once, politely. -->
    <p role="status" class="mt-2 text-sm text-slate-700">
      Tracking: {{ isRunning ? 'running' : 'stopped' }}
    </p>
  </div>
</template>
