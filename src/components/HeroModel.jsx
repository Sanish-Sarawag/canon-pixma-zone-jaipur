import { useEffect, useRef, useState } from 'react'
import { exp, usePhase } from '../lib/experience'

/**
 * The hero printer slot + its fallback.
 *
 * The 3D printer itself now lives in ONE persistent WebGL layer
 * (components/PrinterStage.jsx) — the shared element of the preloader→hero
 * transition. This component is:
 *   • the measured TARGET (`.hero-3d-slot`) that PrinterStage's camera lands
 *     on, so the printer settles into the *real* hero column, not hardcoded
 *     coordinates;
 *   • the fallback for reduced-motion / low-power / non-3D users and for a
 *     WebGL/model failure (phase = 'fallback') → the real product photo, so
 *     the hero is never empty.
 * The photo shows while the 3D layer hasn't filled the slot and fades out once
 * the experience has run and the printer is live in the column.
 */

// The client's real model — Canon MAXIFY GX7070 MFP (public/models/gx7070.glb).
// Loaded ONCE by PrinterStage — these constants frame it deterministically.
export const MODEL = '/models/gx7070.glb'
// Native (rest-pose) bounds of gx7070.glb, measured in Node from the clean file.
// The root node carries a ~0.1 scale, so the model's real on-screen footprint is
// this tight box, not the ~±2.3 internal node coords. We scale from these
// verified numbers (not a live setFromObject, which can read an inflated box on
// this GLB) so the on-screen size is deterministic.
//   c = rest-pose world center, w = width (x), h = height (y).
export const NATIVE = { c: [-0.009, 0.171, 0.02], w: 0.418, h: 0.341 }
// The model ships a baked "Print cycle" clip (A4 paper slides out of the front
// Delivery tray, rollers spin) — the exact motion in the reference video. We
// play the model's OWN animation instead of a synthetic page.
export const PRINT_CLIP = 'Print cycle'
// World width the printer occupies, and the world-y of its centre. This MFP is
// tall & squat (aspect ~1.23) vs the old slim P6, so it frames taller: keep it
// big & centred like The-Watch's product shot, not a wide low speck.
export const TARGET_W = 2.5
export const TARGET_CY = -0.05
// Baseline (world units) the printer floats just above — the soft contact
// shadow sits here, so the model reads as hovering, not sitting.
// Model bottom = TARGET_CY − (NATIVE.h × scale)/2 ≈ −1.07, so leave a small gap.
export const BASE_Y = -1.17
// Crisp studio fallback photograph (replaces the old cartoon placeholder).
export const STILL = '/images/studio/cat-maxify.webp'

export default function HeroModel() {
  const phase = usePhase()
  const wrapRef = useRef()
  const pageRef = useRef()
  const fillRef = useRef()

  // The 3D printer fills the slot when the layer is available and we haven't
  // fallen back to a photo.
  const live3d = exp.use3d && phase !== 'fallback'

  // The photo stays until the 3D layer has actually filled the slot — i.e. the
  // experience has run past 'loading' (so the printer is behind it) and there's
  // no fallback. Fades out via the .hm-still opacity transition.
  const [showStill, setShowStill] = useState(true)
  useEffect(() => {
    setShowStill(!live3d || phase === 'loading')
  }, [live3d, phase])

  // When the 3D turntable is live, pin the hero taller than the viewport so the
  // "prints a colour page as you scroll" beat plays out over real scroll travel
  // (the reference video's locked-stage feel). The camera + PrintCycle read the
  // hero rect live every frame, so nothing else needs to be re-measured here.
  useEffect(() => {
    if (!live3d) return
    const hero = document.getElementById('hero')
    hero?.classList.add('hero-pinned')
    return () => {
      hero?.classList.remove('hero-pinned')
    }
  }, [live3d])

  // "Prints a colour page as the visitor scrolls" — in the non-3D path (still
  // photo: reduced-motion / low-power / no WebGL) a 2D sheet slides out of the
  // photo's front tray. Driven directly from exp.heroScrollP on a cheap rAF
  // ticker (only while it is in view and actually changing) so scrolling never
  // re-renders React. In the live 3D path the model's own Print cycle plays.
  useEffect(() => {
    if (live3d) return
    let raf = 0
    let last = -1
    const tick = () => {
      const p = exp.heroScrollP
      if (Math.abs(p - last) > 0.002) {
        last = p
        if (pageRef.current) pageRef.current.style.opacity = p > 0.04 ? '1' : '0'
        if (fillRef.current) fillRef.current.style.height = `${Math.round(p * 100)}%`
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [live3d])

  return (
    <div className={`hero-3d${live3d ? ' live' : ''}`} ref={wrapRef}>
      {/* the measured target PrinterStage's camera lands the printer on */}
      <div className="hero-3d-slot">
        <div className="hm-still" aria-hidden style={{ opacity: showStill ? 1 : 0 }}>
          <img src={STILL} alt="Canon MAXIFY MFP" width={560} height={560} loading="eager" draggable={false} />
        </div>
        {!live3d && (
          <div className="hp-page" aria-hidden ref={pageRef} style={{ opacity: 0 }}>
            <div className="hp-page-in">
              <div className="hp-fill" ref={fillRef} style={{ height: '0%' }} />
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
