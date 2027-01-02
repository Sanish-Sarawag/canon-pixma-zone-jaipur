import { useEffect, useRef } from 'react'
import { exp, setPhase, usePhase } from '../lib/experience'
import CanonLogo from './CanonLogo'

// ---------------------------------------------------------------------------
// Reference-inspired 2D preloader chrome (The Watch FS 60P × Apple AirPods Pro
// × Joonbyrd). The real 3D printer stays live in the persistent PrinterStage
// canvas layered between the giant PIXMA type and this UI.
//
// Paced over a smooth 3.0s window so the visitor gets to appreciate the full
// animation: corner crop marks, dual-layer giant PIXMA outline + fill sweep,
// CMYK calibration dots, stage-by-stage status labels, and 00 → 100% readout.
// ---------------------------------------------------------------------------

// Preloader stays visible strictly until the website finishes loading:
//   • window 'load' (DOM, CSS, scripts, eager images)
//   • document.fonts.ready (self-hosted Manrope fonts)
//   • 3D printer model load (on 3D-capable desktop home)
// No artificial multi-second wait — dismisses right after reaching 100%, with
// a 280ms minimum anti-flash floor and an 8s safety cap for stuck requests.
const MIN_VISIBLE = 280
const HARD_CAP = 8000
const DOLLY = 450

function stageLabel(p, transitioning) {
  if (transitioning) return 'Entering showroom'
  if (p < 30) return 'Loading website'
  if (p < 65) return 'Loading fonts & images'
  if (p < 99) return exp.use3d ? 'Preparing 3D studio' : 'Finishing up'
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

  // Track real load progress & dismiss the instant everything is ready.
  useEffect(() => {
    const t0 = performance.now()
    let lastT = t0
    let raf = 0
    let shown = 0
    let lastPct = -1
    let lastStage = ''
    let fired = false
    let doneTimer = 0
    let finishTimer = 0

    let docLoaded = document.readyState === 'complete'
    let fontsReady = !(document.fonts && document.fonts.ready)

    const onWinLoad = () => {
      docLoaded = true
    }
    if (!docLoaded) {
      window.addEventListener('load', onWinLoad, { once: true })
    }
    if (!fontsReady) {
      document.fonts.ready.then(
        () => {
          fontsReady = true
        },
        () => {
          fontsReady = true
        }
      )
    }

    const go = () => {
      if (fired) return
      fired = true
      setPhase('transitioning')
      doneTimer = setTimeout(() => setPhase('complete'), DOLLY)
    }

    const tick = (now) => {
      const elapsed = now - t0
      const dt = Math.min(0.05, Math.max(0.001, (now - lastT) / 1000))
      lastT = now

      const modelPct = exp.use3d ? Math.max(0, Math.min(100, exp.progress)) : 100
      const modelReady = !exp.use3d || modelPct >= 100
      const allReady = docLoaded && fontsReady && modelReady

      // Weighted real progress (never hits 100% until all real assets load)
      let realPct
      if (allReady) {
        realPct = 100
      } else if (exp.use3d) {
        realPct =
          (docLoaded ? 35 : Math.min(28, (elapsed / 900) * 28)) +
          (fontsReady ? 20 : Math.min(14, (elapsed / 700) * 14)) +
          (modelPct / 100) * 45
        realPct = Math.min(96, realPct)
      } else {
        realPct =
          (docLoaded ? 70 : Math.min(60, (elapsed / 900) * 60)) +
          (fontsReady ? 30 : Math.min(24, (elapsed / 700) * 24))
        realPct = Math.min(96, realPct)
      }

      exp.preP = Math.min(1, realPct / 100)

      // Smooth delta-normalized ease (crisp at 30–120Hz)
      const alpha = 1 - Math.exp(-dt * (allReady ? 18 : 10))
      shown += (realPct - shown) * alpha
      if (allReady && shown > 98.5) shown = 100

      const smoothP = Math.min(100, Math.max(0, shown))
      const p = Math.round(smoothP)

      if (barRef.current) barRef.current.style.transform = `scaleX(${(smoothP / 100).toFixed(4)})`
      if (fillTypeRef.current) fillTypeRef.current.style.clipPath = `inset(0 ${(100 - smoothP).toFixed(2)}% 0 0)`
      if (ringRef.current) ringRef.current.style.transform = `scale(${(0.92 + (smoothP / 100) * 0.08).toFixed(4)})`

      if (p !== lastPct) {
        lastPct = p
        if (pctRef.current) pctRef.current.textContent = String(p).padStart(2, '0')
        dotsRef.current.forEach((dot, i) => {
          if (!dot) return
          dot.classList.toggle('is-lit', p >= (i + 1) * 22)
        })
      }
      const st = stageLabel(p, exp.phase === 'transitioning')
      if (st !== lastStage) {
        lastStage = st
        if (statusRef.current) statusRef.current.textContent = st
      }

      if (!fired && allReady && elapsed >= MIN_VISIBLE && smoothP >= 99.5) {
        finishTimer = setTimeout(go, 60)
      } else if (!fired && elapsed >= HARD_CAP) {
        go()
      }

      if (!fired) {
        raf = requestAnimationFrame(tick)
      }
    }

    raf = requestAnimationFrame(tick)
    const capTimer = setTimeout(go, HARD_CAP)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(capTimer)
      clearTimeout(doneTimer)
      clearTimeout(finishTimer)
      window.removeEventListener('load', onWinLoad)
    }
  }, [cinematic])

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
          <CanonLogo variant="preloader" />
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
            <span ref={barRef} style={{ width: '100%', transform: 'scaleX(0)' }} />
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
