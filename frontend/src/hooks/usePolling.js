import { useEffect, useRef } from 'react'

/**
 * Repeatedly calls `fn` every `intervalMs` while the component is mounted,
 * plus once immediately.
 */
export default function usePolling(fn, intervalMs = 15000) {
  const fnRef = useRef(fn)
  fnRef.current = fn

  useEffect(() => {
    let active = true
    const tick = async () => {
      try {
        if (active) await fnRef.current()
      } catch {
        /* transient network errors are retried on next tick */
      }
    }
    tick()
    const id = setInterval(tick, intervalMs)
    return () => {
      active = false
      clearInterval(id)
    }
  }, [intervalMs])
}
