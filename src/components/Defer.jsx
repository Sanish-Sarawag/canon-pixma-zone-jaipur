import { useEffect, useRef, useState } from 'react'

// ============================================================================
// Deferred mount helpers for the heavy WebGL scenes.
// ----------------------------------------------------------------------------
// The 3D chunks (three + @react-three/*, ~810 KB min / 218 KB gz) and the GLB
// (859 KB) used to start downloading in the same tick as the first render, on
// desktop (PrinterStage) and phones (MobileHero3D). That competes with the
// HTML/CSS/critical JS for the main thread and bandwidth, which is what makes
// the first screen feel slow on a phone. These wrappers let the page paint
// first and only then pull in the 3D scene — or pull it in when the section
// is about to scroll into view.
// ============================================================================

/** True when the browser is on a slow / metered connection (or Save-Data). */
export function slowConnection() {
  if (typeof navigator === 'undefined') return false
  const c = navigator.connection || navigator.mozConnection || navigator.webkitConnection
  if (!c) return false
  if (c.saveData) return true
  return /(^|-)2g$/.test(c.effectiveType || '')
}

/**
 * Mount `children` after the page has painted its first frame and the main
 * thread is idle (or after `timeout` ms at the latest — never hangs the page).
 * `placeholder` is rendered until then so layout never jumps.
 */
export function DeferAfterPaint({ children, placeholder = null, timeout = 600, delay = 0 }) {
  const [go, setGo] = useState(false)
  useEffect(() => {
    let raf = 0
    let idle = 0
    let timer = 0
    let done = false
    const start = () => {
      if (done) return
      done = true
      timer = setTimeout(() => setGo(true), delay)
    }
    // Wait for the first paint, then for an idle slot.
    raf = requestAnimationFrame(() => {
      if (typeof requestIdleCallback === 'function') {
        idle = requestIdleCallback(start, { timeout })
      } else {
        timer = setTimeout(start, 60)
      }
    })
    return () => {
      cancelAnimationFrame(raf)
      if (idle && typeof cancelIdleCallback === 'function') cancelIdleCallback(idle)
      clearTimeout(timer)
    }
  }, [timeout, delay])
  return go ? children : placeholder
}

/**
 * Mount `children` once the placeholder comes within `rootMargin` of the
 * viewport (so a below-the-fold 3D section never pulls the three chunk at
 * page load).
 */
export function DeferNear({ children, placeholder = null, rootMargin = '600px 0px', className = '' }) {
  const ref = useRef(null)
  const [go, setGo] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || go) return
    if (typeof IntersectionObserver === 'undefined') {
      setGo(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setGo(true)
          io.disconnect()
        }
      },
      { rootMargin }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [go, rootMargin])
  return (
    <div ref={ref} className={className}>
      {go ? children : placeholder}
    </div>
  )
}
