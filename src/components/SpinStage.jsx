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
 * Best sellers — seamless infinite-loop product carousel.
 * Every control (Pagination dots, WhatsApp CTA, View details, card photo &
 * title links) works reliably on all 3 loop copies on desktop and on the
 * smooth scroll-snap row on mobile.
 */
const items = bestSellers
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

  if (prefersReduced() && !new URLSearchParams(location.search).has('force3d')) return <SwipeRow />
  if (!onPhone) return <Carousel />
  return <SwipeRow />
}

/* ------------------------------------------------------------------ */
/* Infinite auto-advancing carousel (desktop / tablet)                  */
/* ------------------------------------------------------------------ */
function Carousel() {
  const N = items.length
  const GAP = 16

  const advanceRef = useRef(296)
  const offRef = useRef(N)
  const snapRef = useRef(null)
  const dragRef = useRef(false)
  const playingRef = useRef(true)
  const hoveredRef = useRef(false)
  const inViewRef = useRef(true)
  const pausedUntilRef = useRef(0)
  const resumeTimerRef = useRef(null)

  const containerRef = useRef()
  const trackRef = useRef()
  const dotsRef = useRef()
  const wakeRef = useRef(null)

  const syncPlaying = () => {
    playingRef.current =
      inViewRef.current &&
      !hoveredRef.current &&
      !dragRef.current &&
      document.visibilityState === 'visible' &&
      performance.now() >= pausedUntilRef.current
    if (playingRef.current) wakeRef.current?.()
  }

  const measure = () => {
    const card = trackRef.current?.querySelector('.bs-card')
    if (!card) return
    const w = card.getBoundingClientRect().width
    if (w > 40) advanceRef.current = w + GAP
  }

  const pauseBriefly = (ms = 3200) => {
    playingRef.current = false
    pausedUntilRef.current = performance.now() + ms
    clearTimeout(resumeTimerRef.current)
    resumeTimerRef.current = setTimeout(syncPlaying, ms)
  }

  useEffect(() => {
    const track = trackRef.current
    const container = containerRef.current
    measure()

    let lastIdx = -1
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
        dots.forEach((d, i) => {
          if (!d) return
          d.classList.toggle('is-active', i === idx)
          d.setAttribute('aria-selected', i === idx ? 'true' : 'false')
        })
      }
    }

    let raf = 0
    let lastT = performance.now()
    let awake = false
    const loop = (t) => {
      const dt = Math.min((t - lastT) / 1000, 0.1)
      lastT = t
      let moving = false
      if (snapRef.current != null) {
        const d = snapRef.current - offRef.current
        offRef.current += d * Math.min(1, dt * 8.5)
        if (Math.abs(d) < 0.015) {
          offRef.current = snapRef.current
          snapRef.current = null
          rebase()
        }
        moving = true
      } else if (playingRef.current && !dragRef.current) {
        offRef.current += dt / 3.4
        moving = true
      }
      if (snapRef.current == null && !dragRef.current) rebase()
      if (moving) apply()
      // Idle when off-screen / paused / not snapping — no wasted rAF work or
      // style rewrites while the visitor is reading another section.
      if (moving || dragRef.current) {
        raf = requestAnimationFrame(loop)
      } else {
        raf = 0
        awake = false
      }
    }
    const wake = () => {
      if (awake) return
      awake = true
      lastT = performance.now()
      raf = requestAnimationFrame(loop)
    }
    // Expose wake to the other effects via a ref on the closure owner.
    wakeRef.current = wake
    apply()
    wake()

    const io = new IntersectionObserver(
      ([e]) => {
        inViewRef.current = e.isIntersecting
        syncPlaying()
        if (inViewRef.current) wake()
      },
      { threshold: 0.15 }
    )
    io.observe(container)
    const onVis = () => {
      syncPlaying()
      if (document.visibilityState === 'visible' && inViewRef.current) wake()
    }
    document.addEventListener('visibilitychange', onVis)
    window.addEventListener('resize', measure)

    return () => {
      cancelAnimationFrame(raf)
      wakeRef.current = null
      clearTimeout(resumeTimerRef.current)
      io.disconnect()
      document.removeEventListener('visibilitychange', onVis)
      window.removeEventListener('resize', measure)
    }
  }, [N])

  // Hover / keyboard focus pause — NEVER move cards while pointer is inside
  useEffect(() => {
    const c = containerRef.current
    if (!c) return
    const on = () => {
      hoveredRef.current = true
      syncPlaying()
    }
    const off = () => {
      hoveredRef.current = false
      syncPlaying()
    }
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

  // Drag / swipe — only on non-interactive card chrome and only after >12px
  // horizontal drag, so clicks on buttons/links ALWAYS redirect immediately.
  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    let startX = 0
    let startOff = 0
    let active = false
    let dragged = false
    let captured = false

    const down = (e) => {
      if (e.pointerType === 'mouse' && e.button !== 0) return
      // Never intercept buttons, links, inputs, or their nested icons/spans
      if (e.target.closest('button, a, input, select, textarea, .bs-wa, .bs-details, .bs-art')) return
      startX = e.clientX
      startOff = offRef.current
      active = true
      dragged = false
      captured = false
    }
    const move = (e) => {
      if (!active) return
      const dx = e.clientX - startX
      if (!dragged && Math.abs(dx) > 12) {
        dragged = true
        dragRef.current = true
        snapRef.current = null
        playingRef.current = false
        try {
          track.setPointerCapture?.(e.pointerId)
          captured = true
        } catch {}
      }
      if (!dragged) return
      offRef.current = startOff - dx / Math.max(advanceRef.current, 1)
      track.style.transform = `translate3d(${(-offRef.current * advanceRef.current).toFixed(2)}px, 0, 0)`
      if (e.cancelable) e.preventDefault()
    }
    const up = (e) => {
      if (!active) return
      active = false
      if (captured) {
        try {
          track.releasePointerCapture?.(e.pointerId)
        } catch {}
      }
      if (!dragged) return
      dragRef.current = false
      const r = Math.round(offRef.current)
      const eq = ((r % N) + N) % N
      let target = eq + N
      if (Math.abs(target - offRef.current) > N * 0.5) target += target < offRef.current ? N : -N
      snapRef.current = target
      pauseBriefly(2800)
      wakeRef.current?.()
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

  const jumpTo = (i) => {
    measure()
    snapRef.current = N + i
    pauseBriefly(3200)
    wakeRef.current?.()
  }

  return (
    <div className="bs bs-loop" ref={containerRef}>
      <div className="bs-view" role="group" aria-label="Best sellers">
        <div className="bs-track" ref={trackRef}>
          {[0, 1, 2].map((copy) => (
            <div className="bs-set" key={copy} aria-hidden={copy !== 1}>
              {items.map((p) => (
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
            role="tab"
            className="bs-dot"
            aria-label={`Show ${p.name}`}
            onClick={() => jumpTo(i)}
          />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Mobile / reduced-motion: smooth native scroll-snap row               */
/* ------------------------------------------------------------------ */
function SwipeRow() {
  const railRef = useRef()
  return (
    <div className="bs bs-swipe">
      <div className="bs-swipe-rail" ref={railRef} role="group" aria-label="Best sellers">
        {items.map((p) => (
          <Card key={p.id} p={p} />
        ))}
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/* Product card                                                         */
/* ------------------------------------------------------------------ */
function Card({ p, inert }) {
  const msg =
    p.mrp != null
      ? `Hi, I want to know about the ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
      : `Hi, please share the price of the ${p.name}.`
  const pageUrl = typeof location !== 'undefined' ? location.href : ''
  const waHref = waUrl(msg, pageUrl)

  const stop = (e) => e.stopPropagation()
  const preventDrag = (e) => e.preventDefault()
  const onWaClick = (e) => {
    e.stopPropagation()
    track.whatsapp({
      product: p.name,
      category: p.category,
      mrp: p.mrp,
      page: typeof location !== 'undefined' ? location.pathname : '/',
      type: 'product',
    })
  }
  const ip = inert ? { tabIndex: -1 } : {}
  return (
    <article className="bs-card">
      <Link
        to={`/product/${p.id}`}
        className="bs-art"
        tabIndex={inert ? -1 : undefined}
        aria-label={p.name}
        draggable={false}
        onPointerDown={stop}
        onDragStart={preventDrag}
      >
        <ProductVisual p={p} />
      </Link>
      <div className="bs-body">
        <div className="bs-tag">{CATEGORY_LABELS[p.category] || p.category}</div>
        <h3 className="bs-name">
          <Link
            to={`/product/${p.id}`}
            draggable={false}
            onPointerDown={stop}
            onDragStart={preventDrag}
            {...ip}
          >
            {p.name}
          </Link>
        </h3>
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
        <a
          href={waHref}
          target="_blank"
          rel="noopener noreferrer"
          className="btn btn-dark btn-full bs-wa"
          draggable={false}
          onPointerDown={stop}
          onDragStart={preventDrag}
          onClick={onWaClick}
          {...ip}
        >
          <WaIcon /> {waButtonLabel(p, 'product')}
        </a>
        <Link
          to={`/product/${p.id}`}
          className="bs-details"
          draggable={false}
          onPointerDown={stop}
          onDragStart={preventDrag}
          {...ip}
        >
          View details <span aria-hidden>→</span>
        </Link>
      </div>
    </article>
  )
}
