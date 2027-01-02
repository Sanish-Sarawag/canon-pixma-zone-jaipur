// ============================================================================
// Experience — single source of truth for the preloader→hero transition.
// Plays on EVERY browser reload of "/" (unless prefers-reduced-motion is on),
// while skipping on in-app SPA navigation back to "/".
// Lightweight CSS-only preloader runs on mobile / low-power devices without
// blocking main thread or starting heavy WebGL.
// ============================================================================
import { useSyncExternalStore } from 'react'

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

function shouldPlayPreloader() {
  if (typeof window === 'undefined') return false
  if (new URLSearchParams(location.search).has('force3d')) return true
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  return true
}

export const exp = {
  phase: 'complete',
  use3d: false,
  initial: false,
  cinematic: false, // instant frame-1 rendering — zero preloader delay
  hasCompletedOnce: true,
  progress: 100,
  preP: 1,
  heroScrollP: 0,
  readyAt: 0,
}

if (typeof window !== 'undefined') {
  exp.use3d = canAnimate3D() && webglOK()
  // Run the preloader on every fresh load of "/" (unless reduced-motion is set)
  // and dismiss it as soon as the website itself finishes loading.
  exp.cinematic = shouldPlayPreloader()
  if (exp.cinematic) {
    exp.phase = 'loading'
    exp.initial = true
    exp.hasCompletedOnce = false
    exp.progress = 0
    exp.preP = 0
  }
  try {
    sessionStorage.removeItem('cpz_seen3d')
  } catch {}
}

const listeners = new Set()
function emit() {
  for (const l of listeners) l()
}

export function markSeen() {
  exp.hasCompletedOnce = true
}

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

export function setPhase(p) {
  if (exp.phase === p) return
  exp.phase = p
  if (p === 'transitioning' || p === 'complete') markSeen()
  emit()
}

export function setFallback() {
  if (exp.phase === 'complete') return
  exp.progress = 100
  setPhase('fallback')
}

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
