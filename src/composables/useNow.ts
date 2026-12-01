import { onScopeDispose, readonly, ref } from 'vue'

/**
 * The current time in milliseconds since the Unix epoch, as a ref that
 * refreshes every intervalMs. The timer stops when the owning component is
 * destroyed.
 */
export function useNow(intervalMs = 1000) {
  const now = ref(Date.now())
  const timerId = setInterval(() => {
    now.value = Date.now()
  }, intervalMs)

  onScopeDispose(() => clearInterval(timerId))

  return readonly(now)
}
