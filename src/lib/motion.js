import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

/**
 * Shared GSAP setup — the brief §9 "suggested build" names Three.js (R3F)
 * for the 3D scenes and GSAP for scroll animation. ScrollTrigger scrubs are
 * used only on desktop; reduced-motion / low-power visitors keep the static
 * layouts (brief §5: still image, no motion).
 */
export { gsap, ScrollTrigger }

export const prefersReduced = () =>
  typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches

/** Dev/demo flag — mirrors HeroModel's ?force3d gate. */
export const forceMotion = () =>
  new URLSearchParams(location.search).has('force3d')

/** Motion is on unless the visitor prefers reduced motion (or ?force3d). */
export const motionOn = () => !prefersReduced() || forceMotion()
