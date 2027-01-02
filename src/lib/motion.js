// ============================================================================
// Motion helpers — intentionally dependency-free.
// ----------------------------------------------------------------------------
// The site previously pulled in GSAP + ScrollTrigger (~117 KB minified) in the
// entry bundle for exactly three things: the preloader→hero camera tween
// (PrinterStage), a yPercent parallax on the hero copy (Home), and a
// ScrollTrigger.refresh() after the hero slot pinned. This module replaces
// them with a ~1 KB rAF tween so the first-paint JS payload stays lean.
// ============================================================================

export const prefersReduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Dev/demo flag — mirrors HeroModel's ?force3d gate. */
export const forceMotion = () =>
  typeof location !== 'undefined' && new URLSearchParams(location.search).has('force3d')

/** Motion is on unless the visitor prefers reduced motion (or ?force3d). */
export const motionOn = () => !prefersReduced() || forceMotion()

// Standard easings (match the curves GSAP used: power2.out / power3.out / inOut)
export const easeOut2 = (t) => 1 - (1 - t) * (1 - t)
export const easeOut3 = (t) => 1 - Math.pow(1 - t, 3)
export const easeInOut3 = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2)

/**
 * Tween numeric properties on a plain object with requestAnimationFrame.
 * `overwrite: true` (default) cancels any tween previously running on the same
 * target, mirroring the GSAP call it replaces.
 * @returns {() => void} cancel function
 */
export function tween(target, props, { duration = 0.5, delay = 0, ease = easeOut3, overwrite = true, onDone } = {}) {
  if (!target) return () => {}
  if (overwrite) {
    const prev = target.__tweenCancel
    if (typeof prev === 'function') prev()
  }
  const keys = Object.keys(props)
  const from = {}
  for (const k of keys) from[k] = target[k] ?? 0
  let raf = 0
  let startAt = 0
  let cancelled = false
  const cancel = () => {
    cancelled = true
    if (raf) cancelAnimationFrame(raf)
    raf = 0
    if (target.__tweenCancel === cancel) target.__tweenCancel = null
  }
  target.__tweenCancel = cancel

  const step = (now) => {
    if (cancelled) return
    if (!startAt) startAt = now + delay * 1000
    const t = Math.min(1, Math.max(0, (now - startAt) / (duration * 1000 || 1)))
    const e = ease(t)
    for (const k of keys) target[k] = from[k] + (props[k] - from[k]) * e
    if (t < 1) raf = requestAnimationFrame(step)
    else {
      raf = 0
      if (target.__tweenCancel === cancel) target.__tweenCancel = null
      onDone?.()
    }
  }
  raf = requestAnimationFrame(step)
  return cancel
}
