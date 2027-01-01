import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { motionOn } from '../lib/motion'

// "The ranges, on display." — self-rotating 3D product turntable.
// Continuously auto-advances on a calm cadence so visitors see every Canon
// range turning smoothly in the spotlight. Buttons, dots and side cards still
// work immediately, pausing only briefly before resuming auto-rotation.

const ITEMS = [
  {
    key: 'printer',
    label: 'Ink Tank',
    sub: 'MegaTank & PIXMA G-series',
    stat: 'From ₹10,325 MRP',
    to: '/printers?type=ink-tank',
    img: '/images/studio/cat-ink-tank.webp',
    alt: 'Canon MegaTank ink tank printer',
  },
  {
    key: 'plotter',
    label: 'Plotters',
    sub: 'imagePROGRAF large format up to A0',
    stat: '30 models available',
    to: '/plotters',
    img: '/Canon-Product-Images-217/06-Plotters-large-format-printers/imagePROGRAF-TM-5500.webp',
    alt: 'Canon imagePROGRAF TM-5500 plotter',
  },
  {
    key: 'copy',
    label: 'Photocopiers',
    sub: 'imageFORCE & imageRUNNER MFPs',
    stat: 'Office & department',
    to: '/photocopiers',
    img: '/Canon-Product-Images-217/07-Photocopiers-multifunction-devices/imageFORCE-C331-and-imageFORCE-C521.webp',
    alt: 'Canon imageFORCE C331 photocopier',
  },
  {
    key: 'ink',
    label: 'Ink & Toner',
    sub: 'Genuine GI bottles, cartridges & toner',
    stat: 'From ₹442 MRP',
    to: '/ink-toner',
    img: '/images/studio/cat-ink-bottles.webp',
    alt: 'Genuine Canon CMYK ink refill bottles',
  },
]

const N = ITEMS.length
const AUTO_MS = 2800 // smooth, lively self-rotating cadence

function pickMode() {
  if (typeof matchMedia === 'undefined') return 'grid'
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return 'grid'
  if (!motionOn()) return 'grid'
  if (matchMedia('(max-width: 760px)').matches) return 'swipe'
  return 'turntable'
}

const sizeFor = () =>
  innerWidth >= 1280 ? 430 : innerWidth >= 1024 ? 365 : 305

const dist = (i, active) => {
  let d = i - active
  if (d > N / 2) d -= N
  else if (d < -N / 2) d += N
  return d
}

export default function CategoryStage() {
  const sceneRef = useRef()
  const cardRefs = useRef([])
  const swipeRef = useRef()
  const [mode, setMode] = useState(pickMode)
  const [active, setActive] = useState(0)
  const [S, setS] = useState(sizeFor)
  const [paused, setPaused] = useState(false)
  const [cycleKey, setCycleKey] = useState(0)
  const resumeTimerRef = useRef(null)
  const touchingRef = useRef(false)

  useEffect(() => {
    const recompute = () => setMode(pickMode())
    recompute()
    window.addEventListener('resize', recompute)
    window.addEventListener('orientationchange', recompute)
    const mq = matchMedia('(prefers-reduced-motion: reduce)')
    mq.addEventListener('change', recompute)
    const mq2 = matchMedia('(max-width: 760px)')
    mq2.addEventListener('change', recompute)
    return () => {
      window.removeEventListener('resize', recompute)
      window.removeEventListener('orientationchange', recompute)
      mq.removeEventListener('change', recompute)
      mq2.removeEventListener('change', recompute)
    }
  }, [])

  useEffect(() => {
    const onR = () => setS(sizeFor())
    window.addEventListener('resize', onR)
    window.addEventListener('orientationchange', onR)
    return () => {
      window.removeEventListener('resize', onR)
      window.removeEventListener('orientationchange', onR)
    }
  }, [])

  const reduced = mode === 'grid'

  // Apply 3D coverflow pose for active index
  useEffect(() => {
    const scene = sceneRef.current
    if (scene) scene.style.perspective = '1600px'
    const H = Math.round(S * 1.12)
    cardRefs.current.forEach((el, i) => {
      if (!el) return
      el.style.width = S + 'px'
      el.style.height = H + 'px'
      const d = dist(i, active)
      const ad = Math.abs(d)
      const dir = d > 0 ? 1 : d < 0 ? -1 : 0
      let sc, tx, ry, tz, op, z, hide
      if (ad >= 2) {
        sc = 0.52; tx = 0; ry = 0; tz = -S * 1.15; op = 0; z = 1; hide = true
      } else if (ad === 1) {
        sc = 0.74; tx = dir * S * 0.66; ry = -dir * 24; tz = -S * 0.45; op = 0.78; z = 20; hide = false
      } else {
        sc = 1; tx = 0; ry = 0; tz = 0; op = 1; z = 30; hide = false
      }
      el.style.zIndex = String(z)
      el.style.opacity = String(op)
      el.style.transform = `translate(-50%, -50%) translateX(${tx.toFixed(1)}px) rotateY(${ry.toFixed(1)}deg) translateZ(${tz.toFixed(1)}px) scale(${sc.toFixed(3)})`
      el.classList.toggle('is-front', ad === 0)
      el.classList.toggle('is-side', ad === 1)
      el.setAttribute('aria-hidden', hide ? 'true' : 'false')
      el.tabIndex = hide ? -1 : 0
    })
  }, [active, S, reduced])

  // Continuous self-rotation (desktop turntable + mobile swipe auto-scroll)
  useEffect(() => {
    if (reduced || paused) return
    const id = setInterval(() => {
      if (document.hidden || touchingRef.current) return
      setActive((a) => {
        const next = (a + 1) % N
        if (mode === 'swipe' && swipeRef.current) {
          const el = swipeRef.current
          const card = el.children[next]
          if (card) {
            el.scrollTo({
              left: Math.max(0, card.offsetLeft - (el.clientWidth - card.offsetWidth) / 2),
              behavior: 'smooth',
            })
          }
        }
        return next
      })
      setCycleKey((k) => k + 1)
    }, AUTO_MS)
    return () => clearInterval(id)
  }, [reduced, paused, mode])

  useEffect(() => {
    return () => clearTimeout(resumeTimerRef.current)
  }, [])

  // Manual navigation: jump immediately, pause briefly so user can read,
  // then smoothly resume self-rotation.
  const goTo = (i) => {
    setActive(((i % N) + N) % N)
    setCycleKey((k) => k + 1)
    setPaused(true)
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(() => setPaused(false), 3200)
  }

  return (
    <section className={`stage ${mode === 'turntable' ? 'stage-live' : ''}`}>
      <div className="container stage-pin">
        <div className="stage-head">
          <div className="eyebrow">Category stage</div>
          <h2 className="title">The ranges, on display.</h2>
          <p className="lede">Every Canon range — rotating automatically in the studio spotlight.</p>
        </div>

        {mode === 'turntable' ? (
          <div className="stage-3d">
            <div className="stage-spot" aria-hidden />
            <div className="stage-scene" ref={sceneRef}>
              <div className="stage-body">
                {ITEMS.map((it, i) => (
                  <Tile
                    key={it.key}
                    it={it}
                    i={i}
                    isFront={i === active}
                    refCb={(el) => (cardRefs.current[i] = el)}
                    onFocusCard={() => goTo(i)}
                    onHoverCard={(on) => setPaused(on)}
                  />
                ))}
              </div>
            </div>
            <div className="stage-shadow" aria-hidden />
          </div>
        ) : mode === 'swipe' ? (
          <div
            className="stage-swipe"
            ref={swipeRef}
            onTouchStart={() => { touchingRef.current = true }}
            onTouchEnd={() => {
              setTimeout(() => { touchingRef.current = false }, 2400)
            }}
          >
            {ITEMS.map((it) => (
              <SwipTile key={it.key} it={it} />
            ))}
          </div>
        ) : (
          <div className="stage-static">
            {ITEMS.map((it) => (
              <GridTile key={it.key} it={it} />
            ))}
          </div>
        )}

        {mode === 'turntable' && (
          <div className="stage-controls-wrap">
            <div className="stage-controls">
              <button type="button" className="stage-arrow" onClick={() => goTo(active - 1)} aria-label="Previous range">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
              <div className="stage-dots" role="tablist" aria-label="Ranges">
                {ITEMS.map((it, i) => (
                  <button
                    key={it.key}
                    type="button"
                    role="tab"
                    aria-selected={i === active}
                    className={`stage-dot${i === active ? ' is-active' : ''}`}
                    aria-label={`Show ${it.label}`}
                    onClick={() => goTo(i)}
                  />
                ))}
              </div>
              <button type="button" className="stage-arrow" onClick={() => goTo(active + 1)} aria-label="Next range">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>
            <div className="stage-auto-bar" aria-hidden>
              <span
                key={`${active}-${cycleKey}-${paused ? 'p' : 'r'}`}
                className={paused ? 'is-paused' : 'is-running'}
                style={{ animationDuration: `${AUTO_MS}ms` }}
              />
            </div>
          </div>
        )}
      </div>
    </section>
  )
}

function Tile({ it, i, isFront, refCb, onFocusCard, onHoverCard }) {
  const handleClick = (e) => {
    if (!isFront) {
      e.preventDefault()
      onFocusCard()
    }
  }
  return (
    <Link
      to={it.to}
      className="cf-card"
      ref={refCb}
      aria-label={`${it.label} — ${it.sub}. ${isFront ? 'Browse' : 'Bring to front'}`}
      onClick={handleClick}
      onPointerEnter={() => onHoverCard(true)}
      onPointerLeave={() => onHoverCard(false)}
    >
      <span className="cf-num" aria-hidden>{String(i + 1).padStart(2, '0')}</span>
      <span className="cf-stat" aria-hidden>{it.stat}</span>
      <span className="cf-media">
        <span className="cf-plinth" aria-hidden />
        <img
          src={it.img}
          alt={it.alt}
          loading="lazy"
          decoding="async"
          draggable={false}
          className={it.img.includes('/studio/') ? 'is-studio' : ''}
        />
      </span>
      <span className="cf-cap">
        <b>{it.label}</b>
        <small>{it.sub}</small>
        <span className="cf-go">
          {isFront ? 'Browse range' : 'View range'}
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
            <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </span>
      </span>
    </Link>
  )
}

function SwipTile({ it }) {
  return (
    <Link to={it.to} className="stage-swipe-card" aria-label={`${it.label} — ${it.sub}. Browse`}>
      <span className="cf-media">
        <span className="cf-plinth" aria-hidden />
        <img
          src={it.img}
          alt={it.alt}
          loading="lazy"
          draggable={false}
          className={it.img.includes('/studio/') ? 'is-studio' : ''}
        />
      </span>
      <span className="cf-cap">
        <b>{it.label}</b>
        <small>{it.sub}</small>
        <span className="cf-go">Browse →</span>
      </span>
    </Link>
  )
}

function GridTile({ it }) {
  return (
    <Link to={it.to} className="stage-item" aria-label={`${it.label} — ${it.sub}. Browse`}>
      <span className="cf-media">
        <img
          src={it.img}
          alt={it.alt}
          loading="lazy"
          draggable={false}
          className={it.img.includes('/studio/') ? 'is-studio' : ''}
        />
      </span>
      <span className="cf-cap">
        <b>{it.label}</b>
        <small>{it.sub}</small>
      </span>
    </Link>
  )
}
