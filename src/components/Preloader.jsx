import { useEffect, useRef } from 'react'
import { exp, setPhase, usePhase } from '../lib/experience'

// ---------------------------------------------------------------------------
// Reference-inspired 2D preloader chrome (The Watch FS 60P × Apple AirPods Pro
// × Joonbyrd). The real 3D printer stays live in the persistent PrinterStage
// canvas layered between the giant PIXMA type and this UI.
//
// Paced over a smooth 3.0s window so the visitor gets to appreciate the full
// animation: corner crop marks, dual-layer giant PIXMA outline + fill sweep,
// CMYK calibration dots, stage-by-stage status labels, and 00 → 100% readout.
// ---------------------------------------------------------------------------

const MIN_DURATION = 3000 // full 3s cinematic pacing on 3D desktop
const LITE_DURATION = 2200 // crisp, snappy pacing on mobile / low-power devices
const HARD_CAP = 4600 // safety fallback if the GLB stalls on a slow connection
const DOLLY = 1450 // ms for camera dolly + settle, then complete

const preWait = (() => {
  const m = new URLSearchParams(location.search).get('prewait')
  return m ? Number(m) : 0
})()

// Smooth ease-in-out cubic so the 3s progress feels composed and unhurried
function easeOutCubic(t) {
  return 1 - Math.pow(1 - t, 3)
}

function stageLabel(p, transitioning) {
  if (transitioning) return 'Entering showroom'
  if (p < 28) return 'Initialising 3D studio'
  if (p < 62) return 'Calibrating CMYK profile'
  if (p < 95) return 'Preparing catalogue & MRP'
  return 'Ready'
}

export default function Preloader() {
  const phase = usePhase()
  const pctRef = useRef()
  const barRef = useRef()
  const fillTypeRef = useRef()
  const statusRef = useRef()
  const dotsRef = useRef([])
  const ringRef = useRef()

  const cinematic = exp.use3d && exp.initial
  const baseDur = exp.use3d ? MIN_DURATION : LITE_DURATION
  const duration = Math.max(baseDur, preWait || 0)

  // Drive %, fill-type clip, bar width, calibration dots & stage copy over
  // the full 3s window via rAF (zero React re-renders per tick).
  useEffect(() => {
    const t0 = performance.now()
    let raf = 0
    let shown = 0

    const tick = () => {
      const elapsed = performance.now() - t0
      const timeFrac = Math.min(1, elapsed / duration)
      // Mirror the normalized preloader timeline so PrinterStage reveals
      // the 3D model on cue (Act 2) rather than popping in at frame zero.
      exp.preP = timeFrac
      // Time-paced curve reaches 100% smoothly at the end of the window;
      // on non-3D devices (mobile / low-power) don't wait on GLB loading.
      const timePct = easeOutCubic(timeFrac) * 100
      const real = exp.use3d ? Math.round(exp.progress) : 100
      const capByLoad = real >= 100 ? 100 : Math.min(95, Math.max(real + 15, timePct))
      const target = Math.min(timePct, capByLoad)

      shown += (target - shown) * 0.14
      if (real >= 100 && timeFrac >= 1) shown = 100
      const p = Math.min(100, Math.round(shown))

      if (pctRef.current) pctRef.current.textContent = String(p).padStart(2, '0')
      if (barRef.current) barRef.current.style.width = `${p}%`
      if (fillTypeRef.current) fillTypeRef.current.style.clipPath = `inset(0 ${100 - p}% 0 0)`
      if (statusRef.current) statusRef.current.textContent = stageLabel(p, exp.phase === 'transitioning')
      if (ringRef.current) ringRef.current.style.transform = `scale(${0.92 + (p / 100) * 0.08})`

      dotsRef.current.forEach((dot, i) => {
        if (!dot) return
        dot.classList.toggle('is-lit', p >= (i + 1) * 22)
      })
      raf = requestAnimationFrame(tick)
    }

    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [duration])

  // Fire transition once BOTH the 3.0s animation window has elapsed AND the
  // model is loaded (or when the safety hard cap fires).
  useEffect(() => {
    const t0 = performance.now()
    let fired = false
    let raf = 0
    let doneTimer = 0
    const cap = Math.max(HARD_CAP, duration + 1200)

    const go = () => {
      if (fired) return
      fired = true
      cancelAnimationFrame(raf)
      setPhase('transitioning')
      doneTimer = setTimeout(() => setPhase('complete'), DOLLY)
    }

    const poll = () => {
      const elapsed = performance.now() - t0
      const loadDone = !exp.use3d || exp.progress >= 100
      const ready = elapsed >= duration && loadDone
      const stalled = elapsed >= cap
      if (ready || stalled) return go()
      raf = requestAnimationFrame(poll)
    }
    poll()
    const capTimer = setTimeout(go, cap)
    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(capTimer)
      clearTimeout(doneTimer)
    }
  }, [cinematic, duration])

  if (phase === 'complete' || phase === 'fallback') return null

  const out = phase === 'transitioning'

  return (
    <>
      {/* Opaque off-white architectural cover */}
      <div className={`pre-bg${out ? ' clear' : ''}`} aria-hidden>
        <div className="pre-grid-lines" />
        <div className="pre-spotlight" />
      </div>

      {/* Dual-layer giant PIXMA type behind the 3D printer (outline + live fill sweep) */}
      <div className={`pre-type${out ? ' out' : ''}`} aria-hidden>
        <div className="pre-type-wrap">
          <span className="pre-type-outline">PIXMA</span>
          <span className="pre-type-fill" ref={fillTypeRef}>
            PIXMA
          </span>
        </div>
        <div className="pre-halo" ref={ringRef} />
      </div>

      {/* Editorial precision UI chrome */}
      <div className={`pre-ui${out ? ' out' : ''}`} aria-hidden={out}>
        {/* Corner print-registration crop marks */}
        <span className="pre-crop pre-crop-tl" />
        <span className="pre-crop pre-crop-tr" />
        <span className="pre-crop pre-crop-bl" />
        <span className="pre-crop pre-crop-br" />

        {/* Top-left brand lockup */}
        <div className="pre-tl">
          <span className="pre-mark" aria-hidden>
            <span className="pre-mark-dot" />
          </span>
          <div className="pre-brand">
            <strong>Canon PIXMA Zone</strong>
            <small>Authorised Retail · Jaipur</small>
          </div>
        </div>

        {/* Top-right edition / CMYK calibration indicator */}
        <div className="pre-tr">
          <div className="pre-cmyk" aria-hidden>
            {['var(--c-cyan)', 'var(--c-magenta)', 'var(--c-yellow)', 'var(--ink)'].map((c, i) => (
              <span
                key={c}
                ref={(el) => (dotsRef.current[i] = el)}
                style={{ '--dot-c': c }}
              />
            ))}
          </div>
          <span className="pre-tr-txt">{cinematic ? '3D SHOWROOM · 2027' : 'CANON PIXMA ZONE'}</span>
        </div>

        {/* Bottom-left precision readout */}
        <div className="pre-bl">
          <div className={`pre-power${out ? ' on' : ''}`} aria-hidden>
            <span className="pre-power-led" />
            <span className="pre-power-txt" ref={statusRef}>
              Initialising 3D studio
            </span>
          </div>
          <div className="pre-pct">
            <span ref={pctRef}>00</span>
            <i>%</i>
          </div>
          <div className="pre-bar" aria-hidden>
            <span ref={barRef} style={{ width: '0%' }} />
          </div>
        </div>

        {/* Bottom-right quiet catalogue spec */}
        <div className="pre-br">
          <span>Printers · Ink · Plotters · Photocopiers</span>
          <small>MRP Inclusive of all taxes</small>
        </div>
      </div>
    </>
  )
}
