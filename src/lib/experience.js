// ============================================================================
// Experience — the single source of truth for the preloader→hero transition.
// ----------------------------------------------------------------------------
// One persistent WebGL layer (the printer, PrinterStage) is the shared element.
// This module owns the phase machine + real loading progress so the overlay
// (Preloader), the 3D layer and the page (App/Home) all agree, WITHOUT a React
// re-render per progress tick:
//   • phase        → useSyncExternalStore (rare, a few changes)
//   • progress / heroScrollP → plain mutable fields the canvas & overlay read
//     directly (no state, no re-render in the animation loop)
//
// Phases:
//   loading → ready → transitioning → complete
//            └──────────────────→ fallback   (WebGL unavailable / model fails)
//
// "Initial entry only": the full cinematic preloader plays the FIRST time this
// session lands on the home page. A session flag makes returning visitors (and
// internal navigation back to "/") skip the long wait and reveal near-instantly.
// ============================================================================
import { useSyncExternalStore } from 'react'

// Phase states: 'loading' | 'ready' | 'transitioning' | 'complete' | 'fallback'

const SEEN_KEY = 'cpz_seen3d'

// The 3D printer layer is a capable-desktop, motion-capable experience (the
// same gate the hero 3D used). ?force3d is the dev/demo escape hatch.
function canAnimate3D() {
  if (typeof window === 'undefined') return false
  const force = new URLSearchParams(location.search).has('force3d')
  if (force) return true
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (matchMedia('(pointer: coarse)').matches) return false
  if ((navigator.hardwareConcurrency || 8) <= 3) return false
  return true
}

function webglOK() {
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

// ---- mutable, non-reactive core (read directly, never triggers renders) ---
export const exp = {
  phase: 'loading' /** @type {Phase} */,
  use3d: false,
  initial: true,
  cinematic: false, // full 3D preloader→hero play (use3d && initial)
  progress: 0, // 0..100, real (GLB geometry+textures, smoothed by the overlay)
  preP: 0, // 0..1, paced preloader timeline (drives 3D reveal beat)
  heroScrollP: 0, // 0..1, set by Home each scroll — drives the print-page beat
  readyAt: 0, // timestamp progress reached 100 (drives the completion hold)
  // listeners get (phase, wasProgressOnly) so DOM-side code can cheaply update
}

if (typeof window !== 'undefined') {
  exp.use3d = canAnimate3D() && webglOK()
  exp.initial = !(sessionStorage.getItem(SEEN_KEY) === '1')
  exp.cinematic = exp.use3d && exp.initial
}

const listeners = new Set()
function emit() {
  for (const l of listeners) l()
}

export function markSeen() {
  try {
    sessionStorage.setItem(SEEN_KEY, '1')
  } catch {
    /* ignore */
  }
}

// Report real loading progress (from drei useProgress + the model). Values only
// ever move toward 100 (max across the GLB, its textures, etc.).
export function reportLoad(p) {
  const v = Math.max(exp.progress, Math.min(100, p || 0))
  if (v === exp.progress && exp.progress === 100) return
  exp.progress = v
  if (v >= 100 && exp.readyAt === 0) exp.readyAt = performance.now()
  emit()
}

export function setHeroScroll(p) {
  exp.heroScrollP = Math.max(0, Math.min(1, p))
}

// Rare, reactive phase transitions.
export function setPhase(p) {
  if (exp.phase === p) return
  exp.phase = p
  if (p === 'transitioning' || p === 'complete') markSeen()
  emit()
}

// The 3D layer / overlay mark a hard failure (WebGL context lost, model threw):
// fall back to the still hero + a brief brand reveal. Never trap the visitor.
export function setFallback() {
  if (exp.phase === 'complete') return
  exp.progress = 100
  setPhase('fallback')
}

// React hook: subscribe to phase only. Stable snapshot (a string primitive).
export function usePhase() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb)
      return () => listeners.delete(cb)
    },
    () => exp.phase,
    () => exp.phase
  )
}
