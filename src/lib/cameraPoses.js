// ============================================================================
// Camera poses for the persistent printer layer.
// ----------------------------------------------------------------------------
// Calibrated for the GX7070's nearly-square footprint (0.40 × 0.40m) at a
// flattering front-3/4 angle. Supports dedicated framing for:
//   • preloader: crisp centred showcase behind giant PIXMA type
//   • desktop hero: neatly fitted inside the right column
//   • tablet / mobile hero (≤860px): centred in the upper-background of the
//     main hero stage so the headline & CTAs float cleanly in front of it.
// ============================================================================
import { NATIVE, TARGET_W, TARGET_CY } from '../components/HeroModel'

const S = TARGET_W / NATIVE.w
export const MODEL = {
  cx: 0,
  cy: TARGET_CY,
  cz: 0,
  halfW: TARGET_W / 2,
  halfH: (NATIVE.h * S) / 2,
}

const FOV_DEG = 30
const FOV = (FOV_DEG * Math.PI) / 180
const ELEV = 0.08

export function fitCam(viewW, viewH, { mW, u = 0.5, v = 0.5, elev = ELEV } = {}) {
  const t = Math.tan(FOV / 2)
  const a = viewW / viewH
  const dW = (MODEL.halfW * viewW) / (mW * t * a)
  const mHpx = (mW * (MODEL.halfH * 2)) / (MODEL.halfW * 2)
  const dH = (MODEL.halfH * viewH) / (mHpx * t)
  const d = Math.max(dW, dH) * 1.18
  const visW = 2 * d * t * a
  const visH = 2 * d * t
  const look = [MODEL.cx + (0.5 - u) * visW, MODEL.cy + (v - 0.5) * visH, MODEL.cz]
  const pos = [look[0], look[1] + d * Math.sin(elev), look[2] + d * Math.cos(elev)]
  return { pos, look, fov: FOV_DEG }
}

export function preloaderPoses(viewW, viewH) {
  const mW = Math.round(Math.min(viewW * 0.42, viewH * 0.5, 460))
  const settled = fitCam(viewW, viewH, { mW, u: 0.5, v: 0.5 })
  const far = fitCam(viewW, viewH, { mW: mW * 0.8, u: 0.5, v: 0.52 })
  return { far, settled, mW }
}

export function heroPose(viewW, viewH, heroRect) {
  // Mobile & portrait tablet (≤860px): 3D printer floats cleanly in the
  // upper-center background of the main hero page, behind the crisp copy.
  if (viewW <= 860) {
    const mW = Math.round(Math.min(viewW * 0.68, viewH * 0.42, 340))
    return fitCam(viewW, viewH, { mW, u: 0.5, v: 0.34 })
  }
  if (heroRect && heroRect.width > 40) {
    const mW = Math.min(heroRect.width * 0.82, heroRect.height * 0.86, 485)
    const cx = (heroRect.left + heroRect.width / 2) / viewW
    const cy = (heroRect.top + heroRect.height * 0.58) / viewH
    return fitCam(viewW, viewH, { mW, u: cx, v: cy })
  }
  return fitCam(viewW, viewH, { mW: Math.round(Math.min(viewW * 0.31, 420)), u: 0.72, v: 0.54 })
}
