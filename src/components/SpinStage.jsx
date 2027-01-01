import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { bestSellers } from '../data/registry'
import { inr, waUrl, waButtonLabel } from '../lib/format'
import { track } from '../lib/track'
import { prefersReduced } from '../lib/motion'
import ProductVisual from './ProductVisual'
import { CATEGORY_LABELS } from '../data/products'
import { WaIcon } from './Icons'

/**
 * Best sellers — premium, seamless, infinite-loop product carousel (brief §5
 * scene 5). One rAF loop owns ALL motion (autoplay + arrows + drag), so there
 * are no duplicate timers or competing loops.
 *
 * Seamless loop: the track renders the cards 3× and keeps the visible window
 * on the MIDDLE copy; the offset is rebased by one copy (N cards) whenever it
 * would run out, so neither forward nor backward wrap is ever visible.
 *
 *  • auto-advances at a calm, consistent pace; pauses on hover, keyboard
 *    focus, active drag, off-viewport and inactive-tab, then resumes.
 *  • arrows + mouse-drag + touch-swipe; responsive visible-card count.
 *  • reduced-motion / low-power devices get a plain native scroll-snap row
 *    (no autoplay, no transforms) — accessible and lightweight.
 * Card identity (real photos, MRP, WhatsApp CTA, detail link) is unchanged.
 */
const items = bestSellers // up to 8 machines, each with a real WebP image

// Desktop gets the auto-advancing infinite loop; phones / reduced-motion get a
// native scroll-snap row (a JS-transformed 3-copy loop doesn't read as a swipe
// on a phone, and it would over-size the cards). The variant is viewport-reactive
// (recomputed on resize) so the spec's "viewport resizing" stress test passes —
// shrink a desktop page to phone width and it swaps to the native row, not a
// giant 3-copy track.
const mobileMQ = () => matchMedia('(max-width: 640px)')

export default function SpinStage() {
  const [onPhone, setOnPhone] = useState(() =>
    typeof matchMedia !== 'undefined' && mobileMQ().matches
  )
  useEffect(() => {
    const mq = mobileMQ()
    const on = () => setOnPhone(mq.matches)
    on()
    mq.addEventListener('change', on)
    window.addEventListener('resize', on)
    window.addEventListener('orientationchange', on)
    return () => {
      mq.removeEventListener('change', on)
      window.removeEventListener('resize', on)
      window.removeEventListener('orientationchange', on)
    }
  }, [])

  // reduced-motion → native snap row (no autoplay/transforms)
  if (prefersReduced() && !new URLSearchParams(location.search).has('force3d')) return <SwipeRow />
  // fine-pointer / desktop → the premium infinite loop
  if (!onPhone) return <Carousel />
  // phones: the lightweight native row (spec §3 mobile behaviour)
  return <SwipeRow />
}

/* ------------------------------------------------------------------ */
/* Infinite auto-advancing carousel (desktop / motion-enabled)          */
/* ------------------------------------------------------------------ */
function Carousel() {
  const N = items.length
  const GAP = 16

  const advanceRef = useRef(0) // one card = card width + gap (px)
  const offRef = useRef(N) // continuous card index, kept in [N, 2N)
  const snapRef = useRef(null) // target card index while snapping
  const dragRef = useRef(null) // start offset while dragging
  const playingRef = useRef(true) // auto-advance allowed right now

  const containerRef = useRef()
  const trackRef = useRef()
  const dotsRef = useRef()

  // Measure the card advance so the loop math tracks the real card size.
  const measure = () => {
    const card = trackRef.current?.querySelector('.bs-card')
    if (!card) return
    advanceRef.current = card.getBoundingClientRect().width + GAP
  }

  useEffect(() => {
    const track = trackRef.current
    const container = containerRef.current
    measure()

    let lastIdx = -1
    // Keep offRef on the middle copy (with a 1-card margin each side) so the
    // 3-copy loop never jumps. Only rebase when free-running (no snap/drag),
    // otherwise a rebase mid-snap would make the snap target oscillate.
    const rebase = () => {
      if (offRef.current < N - 1) offRef.current += N
      else if (offRef.current > 2 * N) offRef.current -= N
    }
    const apply = () => {
      if (!track) return
      track.style.transform = `translate3d(${(-offRef.current * advanceRef.current).toFixed(2)}px, 0, 0)`
      const idx = ((Math.round(offRef.current) % N) + N) % N
      if (idx !== lastIdx) {
        lastIdx = idx
        const dots = dotsRef.current ? [...dotsRef.current.children] : []
        dots.forEach((d, i) => d && d.classList.toggle('is-active', i === idx))
      }
    }

    let raf = 0
    let lastT = performance.now()
    const loop = (t) => {
      const dt = Math.min((t - lastT) / 1000, 0.1)
      lastT = t
      if (snapRef.current != null) {
        const d = snapRef.current - offRef.current
        offRef.current += d * Math.min(1, dt * 8)
        if (Math.abs(d) < 0.01) {
          offRef.current = snapRef.current
          snapRef.current = null
        }
      } else if (playingRef.current && !dragRef.current) {
        offRef.current += dt / 3.4 // one card every ~3.4s — calm, consistent
      }
      if (snapRef.current == null && !dragRef.current) rebase()
      apply()
      raf = requestAnimationFrame(loop)
    }
    raf = requestAnimationFrame(loop)

    // Pause autoplay when the section leaves the viewport or the tab hides.
    const io = new IntersectionObserver(
      ([e]) => {
        playingRef.current = e.isIntersecting && document.visibilityState === 'visible'
      },
      { threshold: 0.2 }
    )
    io.observe(container)
    const onVis = () => (playingRef.current = document.visibilityState === 'visible')
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', measure)
    }
  }, [N])

  // Hover / focus pause — only affects autoplay, never the user's control.
  useEffect(() => {
    const c = containerRef.current
    if (!c) return
    const on = () => (playingRef.current = false)
    const off = () => (playingRef.current = document.visibilityState === 'visible')
    c.addEventListener('pointerenter', on)
    c.addEventListener('pointerleave', off)
    c.addEventListener('focusin', on)
    c.addEventListener('focusout', off)
    return () => {
      c.removeEventListener('pointerenter', on)
      c.removeEventListener('pointerleave', off)
      c.removeEventListener('focusin', on)
      c.removeEventListener('focusout', off)
    }
  }, [])

  // Drag / swipe — snaps to the nearest card on release; doesn't fight autoplay.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let startX = 0
    let startOff = 0
    const down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      startX = e.clientX
      startOff = offRef.current
      dragRef.current = true
      snapRef.current = null
      playingRef.current = false
      track.setPointerCapture?.(e.pointerId)
    }
    const move = (e) => {
      if (!dragRef.current) return
      offRef.current = startOff - (e.clientX - startX) / advanceRef.current
      track.style.transform = `translate3d(${(-offRef.current * advanceRef.current).toFixed(2)}px, 0, 0)`
      if (e.cancelable) e.preventDefault()
    }
    const up = () => {
      if (!dragRef.current) return
      dragRef.current = null
      // ease to the nearest card, choosing the equivalent index that keeps the
      // window on the middle copy so the snap is always short.
      let r = Math.round(offRef.current)
      const eq = ((r % N) + N) % N
      let target = eq + N
      if (Math.abs(target - offRef.current) > N * 0.5) target += target < offRef.current ? N : -N
      snapRef.current = target
      playingRef.current = document.visibilityState === 'visible'
    }
    track.addEventListener('pointerdown', down)
    track.addEventListener('pointermove', move)
    track.addEventListener('pointerup', up)
    track.addEventListener('pointercancel', up)
    return () => {
      track.removeEventListener('pointerdown', down)
      track.removeEventListener('pointermove', move)
      track.removeEventListener('pointerup', up)
      track.removeEventListener('pointercancel', up)
    }
  }, [N])

  const nudge = (dir) => {
    snapRef.current = Math.round(offRef.current) + dir
  }

  return (
    <div className="bs bs-loop" ref={containerRef}>
      <div className="bs-controls">
        <button className="bs-arrow" onClick={() => nudge(-1)} aria-label="Previous">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button className="bs-arrow" onClick={() => nudge(1)} aria-label="Next">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>

      <div className="bs-view" role="group" aria-label="Best sellers">
        <div className="bs-track" ref={trackRef}>
          {/* three copies keep the active band on the middle set */}
          {[0, 1, 2].map((copy) => (
            <div className="bs-set" key={copy} aria-hidden={copy !== 1}>
              {items.map((p, i) => (
                <Card key={`${copy}-${p.id}`} p={p} inert={copy !== 1} />
              ))}
            </div>
          ))}
        </div>
      </div>

      <div className="bs-dots" ref={dotsRef} role="tablist" aria-label="Best sellers slides">
        {items.map((p, i) => (
          <button
            key={p.id}
            type="button"
            className="bs-dot"
            aria-label={`Show ${p.name}`}
            onClick={() => {
              snapRef.current = N + i
              playingRef.current = false
              setTimeout(() => {
                playingRef.current = document.visibilityState === 'visible'
              }, 3000)
            }}
          />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Reduced-motion / low-power: native scroll-snap row (no autoplay)     */
/* ------------------------------------------------------------------ */
function SwipeRow() {
  const railRef = useRef()
  const nudge = (dir) => {
    const el = railRef.current
    const card = el?.firstElementChild
    const step = card ? card.getBoundingClientRect().width + 16 : 320
    el?.scrollBy({ left: dir * step, behavior: 'auto' })
  }
  return (
    <div className="bs bs-swipe">
      <div className="bs-controls">
        <button className="bs-arrow" onClick={() => nudge(-1)} aria-label="Previous">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M15 6l-6 6 6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
        <button className="bs-arrow" onClick={() => nudge(1)} aria-label="Next">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2"><path d="M9 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
        </button>
      </div>
      <div className="bs-swipe-rail" ref={railRef} role="group" aria-label="Best sellers">
        {items.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* The card — unchanged identity: real photo, MRP, WA CTA, detail link.  */
/* `inert` marks the presentation clones so AT/keyboard never reach them */
/* ------------------------------------------------------------------ */
function Card({ p, inert }) {
  const openWa = () => {
    track.whatsapp({ product: p.name, category: p.category, mrp: p.mrp, page: location.pathname, type: 'product' })
    const msg = p.mrp != null
      ? `Hi, I want to know about the ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
      : `Hi, please share the price of the ${p.name}.`
    window.open(waUrl(msg, location.href), '_blank')
  }
  const ip = inert ? { tabIndex: -1 } : {}
  return (
    <article className="bs-card">
      <Link to={`/product/${p.id}`} className="bs-art" tabIndex={inert ? -1 : undefined} aria-hidden={inert}>
        <ProductVisual p={p} />
      </Link>
      <div className="bs-body">
        <div className="bs-tag">{CATEGORY_LABELS[p.category] || p.category}</div>
        <h3 className="bs-name"><Link to={`/product/${p.id}`} {...ip}>{p.name}</Link></h3>
        <p className="bs-short">{p.short}</p>
        <div className="bs-price">
          {p.mrp != null ? (
            <>
              <b>{inr(p.mrp)}</b>
              <small>MRP, incl. all taxes</small>
            </>
          ) : (
            <b>Price on request</b>
          )}
        </div>
        <button className="btn btn-dark btn-full bs-wa" onClick={openWa} {...ip}>
          <WaIcon /> {waButtonLabel(p, 'product')}
        </button>
        <Link to={`/product/${p.id}`} className="bs-details" {...ip} aria-hidden={inert}>
          View details <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  )
}
