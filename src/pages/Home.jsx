import { lazy, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { visibleMachines, findInkForModel } from '../data/registry'
import { inr, waUrl } from '../lib/format'
import { track } from '../lib/track'
import { SITE, activeTagline, SERVICES, FAQS, TRUST_POINTS } from '../lib/site'
import { motionOn } from '../lib/motion'
import { DeferAfterPaint, DeferNear, slowConnection } from '../components/Defer'
import { setHeroScroll, usePhase } from '../lib/experience'
import { useTheme } from '../lib/theme'
import HeroModel from '../components/HeroModel'
import { CanonWordmark } from '../components/CanonLogo'
import CategoryStage from '../components/CategoryStage'
import SpinStage from '../components/SpinStage'
import { INK_BOTTLES } from '../data/inkBottles'

// Lazy-load 3D WebGL components so initial HTML/CSS/Hero copy paints immediately
const MobileHero3D = lazy(() => import('../components/MobileHero3D'))
const InkBottles3D = lazy(() => import('../components/InkBottles3D'))
import Seo from '../components/Seo'
import { websiteJsonLd, localBusinessJsonLd, faqJsonLd } from '../lib/schema'
import Reveal from '../components/Reveal'
import ProductCard from '../components/ProductCard'
import ProductVisual from '../components/ProductVisual'
import {
  WaIcon,
  PinIcon,
  PhoneIcon,
  ShieldIcon,
  CheckIcon,
  BoltIcon,
  DropIcon,
} from '../components/Icons'

const MARQUEE = [
  'Canon PIXMA',
  'MegaTank',
  'MAXIFY',
  'imagePROGRAF',
  'imageFORCE',
  'imageCLASS',
  'SELPHY',
  'MRP, inclusive of all taxes',
]

// Photographic studio images for the 6 "Shop by category" tiles — ZERO SVGs
const PHOTO_CATEGORIES = [
  {
    key: 'ink-tank',
    title: 'Ink Tank',
    sub: 'Big tanks, tiny cost per page',
    meta: 'From ₹10,325',
    to: '/printers?type=ink-tank',
    img: '/images/studio/cat-ink-tank.webp',
    alt: 'Canon PIXMA MegaTank ink tank printer',
    isStudio: true,
  },
  {
    key: 'laser',
    title: 'Laser',
    sub: 'Sharp, fast, office-proof',
    meta: 'From ₹14,295',
    to: '/printers?type=laser',
    img: '/images/studio/cat-laser.webp',
    alt: 'Canon imageCLASS laser printer',
    isStudio: true,
  },
  {
    key: 'photo',
    title: 'Photo & A3',
    sub: 'Studio quality prints at home',
    meta: 'From ₹11,995',
    to: '/printers?type=photo',
    img: '/images/studio/cat-photo.webp',
    alt: 'Canon photo printer printing a vivid landscape',
    isStudio: true,
  },
  {
    key: 'ink-toner',
    title: 'Ink & Toner',
    sub: 'Genuine GI bottles, cartridges & toner',
    meta: 'From ₹442',
    to: '/ink-toner',
    img: '/images/studio/cat-ink-bottles.webp',
    alt: 'Genuine Canon CMYK ink refill bottles',
    isStudio: true,
  },
  {
    key: 'plotters',
    title: 'Plotters',
    sub: 'Large format CAD & photo, up to A0',
    meta: 'Price on WhatsApp',
    to: '/plotters',
    img: '/Canon-Product-Images-217/06-Plotters-large-format-printers/imagePROGRAF-TM-5500.webp',
    alt: 'Canon imagePROGRAF TM-5500 plotter',
    isStudio: false,
  },
  {
    key: 'photocopiers',
    title: 'Photocopiers',
    sub: 'Office & department multifunction MFPs',
    meta: 'Price on WhatsApp',
    to: '/photocopiers',
    img: '/Canon-Product-Images-217/07-Photocopiers-multifunction-devices/imageFORCE-C331-and-imageFORCE-C521.webp',
    alt: 'Canon imageFORCE C331 photocopier',
    isStudio: false,
  },
]

const TRUST_ICONS = [ShieldIcon, CheckIcon, BoltIcon, DropIcon]

function WrenchIcon(p) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M14.7 6.3a4 4 0 0 0-5.2 5.2L4 17l3 3 5.5-5.5a4 4 0 0 0 5.2-5.2l-2.5 2.5-2-.5-.5-2 2.5-2.5Z" />
    </svg>
  )
}
function TruckIcon(p) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" {...p}>
      <path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z" />
      <circle cx="7" cy="18.5" r="1.8" />
      <circle cx="17.5" cy="18.5" r="1.8" />
    </svg>
  )
}
const SVC_ICONS = [BoltIcon, WrenchIcon, ShieldIcon, TruckIcon]

const QUICK_MODELS = ['G3730', 'G670', 'G3010', 'GX2070', 'GX7170', 'LBP122dw']

export default function Home() {
  const phase = usePhase()
  const [isMobileHero, setIsMobileHero] = useState(() =>
    typeof matchMedia !== 'undefined' && matchMedia('(max-width: 860px)').matches
  )
  useEffect(() => {
    const mq = matchMedia('(max-width: 860px)')
    const on = () => setIsMobileHero(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  // Hero scroll state (full travel on both desktop pinned hero & mobile hero).
  // IMPORTANT: scroll must NOT call setState on every event — re-rendering the
  // whole homepage (hero, finder, spin stage, FAQ, footer…) on each scroll tick
  // is what made scrolling feel heavy on phones. The live 3D scenes read
  // exp.heroScrollP directly in their own rAF loop, and the no-3D fallback
  // sheet updates itself (HeroModel) — so scroll only writes a plain module
  // value and React never re-renders.
  const heroRef = useRef()
  useEffect(() => {
    const fn = () => {
      const h = heroRef.current
      if (!h) return
      const isShort = h.offsetHeight <= innerHeight + 40
      const max = isShort
        ? Math.max(h.offsetHeight * 0.72, 260)
        : Math.max(h.offsetHeight - innerHeight, 1)
      const p = Math.min(Math.max(window.scrollY / max, 0), 1)
      setHeroScroll(p)
    }
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    window.addEventListener('resize', fn)
    return () => {
      window.removeEventListener('scroll', fn)
      window.removeEventListener('resize', fn)
    }
  }, [])

  const openWa = (msg, pageUrl) => {
    track.whatsapp({ page: location.pathname, type: 'home' })
    window.open(waUrl(msg, pageUrl || location.href), '_blank')
  }

  // Hero parallax (desktop only — on mobile ≤860px the 3D model sits as an
  // atmospheric hero background and copy stays cleanly anchored in front).
  // Scroll-scrubbed translateY on the copy + stage, eased with a short lerp
  // (replaces the GSAP ScrollTrigger tween — see lib/motion.js).
  useEffect(() => {
    if (!motionOn()) return
    if (matchMedia('(max-width: 860px)').matches) return
    const root = heroRef.current
    if (!root) return
    const els = root.querySelectorAll('.hero .hero-copy, .hero .hero-3d')
    let raf = 0
    let cur = 0
    let target = 0
    const read = () => {
      const h = root.offsetHeight || 1
      const end = h - innerHeight * 0.2 // "bottom 20%"
      const span = Math.max(end, 1)
      target = Math.min(1, Math.max(0, window.scrollY / span))
    }
    const tick = () => {
      cur += (target - cur) * 0.18
      if (Math.abs(target - cur) < 0.001) cur = target
      const y = (-14 * cur).toFixed(2)
      els.forEach((el) => (el.style.transform = `translate3d(0, ${y}%, 0)`))
      if (cur !== target) raf = requestAnimationFrame(tick)
      else raf = 0
    }
    const onScroll = () => {
      read()
      if (!raf) raf = requestAnimationFrame(tick)
    }
    read()
    tick()
    window.addEventListener('scroll', onScroll, { passive: true })
    window.addEventListener('resize', onScroll)
    return () => {
      window.removeEventListener('scroll', onScroll)
      window.removeEventListener('resize', onScroll)
      if (raf) cancelAnimationFrame(raf)
      els.forEach((el) => (el.style.transform = ''))
    }
  }, [])

  // Hero copy & 3D stage render immediately on frame 1 — zero intro fade delay.

  return (
    <>
      <Seo
        title="Canon PIXMA Zone Jaipur — Every Canon Printer, Ink & Plotter with MRP"
        jsonLd={[websiteJsonLd(), localBusinessJsonLd(), faqJsonLd()]}
      />
      {/* ---------- HERO ---------- */}
      <section className="hero" id="hero" ref={heroRef}>
        <div className="container hero-in">
          <div className="hero-copy">
            <div className="eyebrow hero-eyebrow">
              <span className="hero-canon-badge" aria-hidden="true">
                <CanonWordmark size="xs" />
              </span>
              <span className="hero-eyebrow-sep" aria-hidden="true" />
              <span>{activeTagline()}</span>
            </div>
            <h1>
              Every Canon printer.
              <br />
              <em>One place</em> in Jaipur.
            </h1>
            <p className="hero-sub">
              Printers, inks, plotters and photocopiers with live MRP. Pick a model and message us on
              WhatsApp — we confirm stock and the final price.
            </p>

            {/* Mobile-only frameless 3D model (auto-rotate + scroll print cycle, no OrbitControls).
                The photo shows instantly; the WebGL scene is mounted only after
                first paint (and never on a 2G/Save-Data connection), so the
                hero is readable immediately on a phone. */}
            {isMobileHero && (
              <DeferAfterPaint
                timeout={400}
                delay={slowConnection() ? 0 : 120}
                placeholder={
                  <div className="hero-mobile-3d" aria-hidden="true">
                    <img
                      src="/images/studio/cat-maxify.webp"
                      alt=""
                      className="hm3d-fallback is-shown"
                      width={420}
                      height={420}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                }
              >
                {slowConnection() ? (
                  <div className="hero-mobile-3d" aria-hidden="true">
                    <img
                      src="/images/studio/cat-maxify.webp"
                      alt=""
                      className="hm3d-fallback is-shown"
                      width={420}
                      height={420}
                      loading="eager"
                      decoding="async"
                    />
                  </div>
                ) : (
                  <Suspense fallback={null}>
                    <MobileHero3D />
                  </Suspense>
                )}
              </DeferAfterPaint>
            )}

            <div className="hero-actions">
              <Link to="/printers" className="btn btn-dark">
                See all printers
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4">
                  <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </Link>
              <button type="button" className="btn btn-accent" onClick={() => openWa('Hi, I am on your website and need help choosing a printer.')}>
                <WaIcon />
                Chat on WhatsApp
              </button>
            </div>
            <div className="hero-meta">
              <span><strong>MRP checked:</strong> {SITE.mrpCheckedNote}</span>
              <i aria-hidden>·</i>
              <span>Inclusive of all taxes</span>
            </div>
            <div className="hero-mobile-chips" aria-hidden>
              <span>Genuine Canon</span>
              <span>Full Warranty</span>
              <span>Jaipur Store</span>
            </div>
          </div>
          <div className="hero-stage-col">
            <HeroModel />
            <div className="hero-mobile-scrim" aria-hidden />
          </div>
        </div>
      </section>

      {/* ---------- TRUST STRIP ---------- */}
      <section className="trust">
        <div className="container">
          <div className="trust-grid">
            {TRUST_POINTS.map((t, i) => {
              const Icon = TRUST_ICONS[i] || ShieldIcon
              return (
                <div className="trust-item" key={t.title}>
                  <div className="trust-top">
                    <span className="trust-icon" aria-hidden>
                      <Icon width={18} height={18} />
                    </span>
                    <span className="n">{String(i + 1).padStart(2, '0')}</span>
                  </div>
                  <h4>{t.title}</h4>
                  <p>{t.text}</p>
                </div>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- MARQUEE (dark) ---------- */}
      <Marquee dark />

      {/* ---------- SHOP BY CATEGORY (photographic studio tiles) ---------- */}
      <section className="section cat-section">
        <div className="container">
          <Reveal>
            <div className="sec-head-split">
              <div>
                <div className="eyebrow">Shop by category</div>
                <h2 className="title">Pick a lane.</h2>
                <p className="lede">
                  Six ranges, one transparent price list. Every machine with verified MRP or direct WhatsApp quoting.
                </p>
              </div>
              <Link to="/printers" className="btn btn-ghost btn-sm sec-head-cta">
                View full catalogue →
              </Link>
            </div>
          </Reveal>
          <div className="tiles">
            {PHOTO_CATEGORIES.map((t, i) => (
              <Reveal key={t.key} delay={i * 60}>
                <TiltCategoryTile tile={t} index={i} />
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ---------- CATEGORY STAGE (3D turntable with studio photography) ---------- */}
      <CategoryStage />

      {/* ---------- FIND MY PRINTER ---------- */}
      <section className="section finder-sec">
        <div className="container">
          <Reveal>
            <div className="sec-head-split">
              <div>
                <div className="eyebrow">Find my printer</div>
                <h2 className="title">Three questions. Three picks.</h2>
                <p className="lede">
                  Tell us where and how you print — we shortlist the best Canon machines with live MRP.
                </p>
              </div>
            </div>
          </Reveal>
          <Finder onWa={openWa} />
        </div>
      </section>

      {/* ---------- BEST SELLERS (infinite loop carousel) ---------- */}
      <section className="section spin-sec">
        <div className="container">
          <Reveal>
            <div className="sec-head-split">
              <div>
                <div className="eyebrow">Best sellers</div>
                <h2 className="title">What Jaipur buys most.</h2>
                <p className="lede">
                  Our most-requested printers — swipe, drag, or click any dot to jump straight to a model.
                </p>
              </div>
              <Link to="/printers" className="btn btn-ghost btn-sm sec-head-cta">
                See all printers →
              </Link>
            </div>
          </Reveal>
          <SpinStage />
        </div>
      </section>

      {/* ---------- MARQUEE (light) ---------- */}
      <Marquee />

      {/* ---------- INK SECTION (Interactive 3D CMYK Bottles + Ink Finder) ---------- */}
      <InkSection onWa={openWa} />

      {/* ---------- FOR BUSINESS (Dark dramatic showcase) ---------- */}
      <section className="section biz-sec section-dark">
        <div className="container">
          <div className="biz-grid">
            <Reveal>
              <div className="eyebrow">For business &amp; enterprise</div>
              <h2 className="title">Plotters and photocopiers.</h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                Large-format CAD/GIS plotters up to A0 and high-volume department multifunction copiers. GST billing, on-site installation and annual maintenance handled in Jaipur.
              </p>
              <div className="biz-specs">
                <div className="biz-spec">
                  <b>A0 / 44"</b>
                  <span>Large-format plotters</span>
                </div>
                <div className="biz-spec">
                  <b>30 Models</b>
                  <span>imagePROGRAF &amp; plotWAVE</span>
                </div>
                <div className="biz-spec">
                  <b>18 Series</b>
                  <span>imageFORCE &amp; imageRUNNER</span>
                </div>
                <div className="biz-spec">
                  <b>Same-day</b>
                  <span>Jaipur quote on WhatsApp</span>
                </div>
              </div>
              <div className="biz-actions">
                <button
                  type="button"
                  className="btn btn-accent"
                  onClick={() => openWa('Hi, please share the price and availability of a plotter or photocopier. Model:')}
                >
                  <WaIcon /> Get a quote on WhatsApp
                </button>
                <Link to="/plotters" className="btn btn-ghost">
                  Explore plotters
                </Link>
                <Link to="/photocopiers" className="btn btn-ghost">
                  Photocopiers
                </Link>
              </div>
            </Reveal>

            <Reveal delay={90}>
              <div className="biz-visual">
                <div className="biz-visual-frame">
                  <img
                    src="/images/studio/business-plotter.webp"
                    alt="Large-format architectural plotter printing a blueprint"
                    loading="lazy"
                  />
                  <div className="biz-float-tag">
                    <span className="dot" />
                    <span>CAD · GIS · Photo Production</span>
                  </div>
                </div>
                <div className="biz-mini-row">
                  <Link to="/plotters" className="biz-mini-card">
                    <img
                      src="/Canon-Product-Images-217/06-Plotters-large-format-printers/imagePROGRAF-TM-5500.webp"
                      alt="Canon imagePROGRAF TM-5500"
                      loading="lazy"
                    />
                    <div>
                      <b>imagePROGRAF</b>
                      <span>From A1 to A0+</span>
                    </div>
                  </Link>
                  <Link to="/photocopiers" className="biz-mini-card">
                    <img
                      src="/Canon-Product-Images-217/07-Photocopiers-multifunction-devices/imageFORCE-C331-and-imageFORCE-C521.webp"
                      alt="Canon imageFORCE C331"
                      loading="lazy"
                    />
                    <div>
                      <b>imageFORCE MFPs</b>
                      <span>Colour &amp; mono offices</span>
                    </div>
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* ---------- SERVICES ---------- */}
      <section className="section svc-section">
        <div className="container">
          <Reveal>
            <div className="sec-head-split">
              <div>
                <div className="eyebrow">Services</div>
                <h2 className="title">More than a counter.</h2>
                <p className="lede">
                  We install, repair, maintain and deliver across Jaipur — genuine Canon parts, in-house technicians.
                </p>
              </div>
              <Link to="/services" className="btn btn-ghost btn-sm sec-head-cta">
                All services &amp; FAQ →
              </Link>
            </div>
          </Reveal>
          <div className="svc-grid">
            {SERVICES.map((s, i) => {
              const Icon = SVC_ICONS[i] || BoltIcon
              return (
                <Reveal key={s.id} delay={i * 65}>
                  <div className="svc">
                    <div className="svc-head">
                      <span className="svc-icon" aria-hidden>
                        <Icon width={20} height={20} />
                      </span>
                      <span className="svc-num">{String(i + 1).padStart(2, '0')}</span>
                    </div>
                    <h4>{s.name}</h4>
                    <p>{s.text}</p>
                    <button
                      type="button"
                      className="btn btn-dark btn-sm svc-cta"
                      onClick={() => {
                        track.whatsapp({ page: location.pathname, type: 'service' })
                        window.open(waUrl(s.msg, location.href), '_blank')
                      }}
                    >
                      <WaIcon /> {s.cta}
                    </button>
                  </div>
                </Reveal>
              )
            })}
          </div>
        </div>
      </section>

      {/* ---------- VISIT THE SHOP (Showroom photo + Info + Map) ---------- */}
      <section className="section visit-section">
        <div className="container">
          <Reveal>
            <div className="sec-head-split">
              <div>
                <div className="eyebrow">Visit the shop</div>
                <h2 className="title">See every printer in person.</h2>
                <p className="lede">
                  Walk in at Raisar Plaza, Indira Bazar — compare print quality live and pick up your machine the same day.
                </p>
              </div>
            </div>
          </Reveal>

          <div className="visit-showcase">
            <Reveal>
              <div className="visit-photo-wrap">
                <img
                  src="/images/studio/showroom-jaipur.webp"
                  alt="Canon PIXMA Zone Jaipur showroom interior"
                  loading="lazy"
                />
                <div className="visit-photo-cap">
                  <span className="eyebrow" style={{ marginBottom: 4, color: '#fff' }}>
                    {SITE.authorisedConfirmed ? 'Authorised Zone' : 'Jaipur Store'}
                  </span>
                  <strong>T-74, Raisar Plaza · Indira Bazar, Jaipur</strong>
                </div>
              </div>
            </Reveal>

            <div className="visit-grid-bottom">
              <Reveal delay={60}>
                <div className="visit-card">
                  <div className="eyebrow">Store details</div>
                  <h3>Raisar Plaza, Indira Bazar</h3>
                  <dl>
                    <dt>Address</dt>
                    <dd>{SITE.address}</dd>
                    <dt>Timings</dt>
                    <dd>{SITE.hours}</dd>
                    <dt>WhatsApp</dt>
                    <dd>{SITE.whatsappDisplay}</dd>
                  </dl>
                  <div className="visit-actions">
                    <a
                      className="btn btn-dark btn-sm"
                      href={SITE.directionsUrl}
                      target="_blank"
                      rel="noreferrer"
                      onClick={() => track.directions()}
                    >
                      <PinIcon /> Get directions
                    </a>
                    <a
                      className="btn btn-ghost btn-sm"
                      href="tel:+917877061151"
                      onClick={() => track.call()}
                    >
                      <PhoneIcon /> Call us
                    </a>
                    <button
                      type="button"
                      className="btn btn-accent btn-sm"
                      onClick={() => {
                        track.whatsapp({ page: '/visit', type: 'service' })
                        window.open(
                          waUrl('Hi, I would like to visit the shop today. Is it open?', location.href),
                          '_blank'
                        )
                      }}
                    >
                      <WaIcon /> Message us
                    </button>
                  </div>
                </div>
              </Reveal>

              <Reveal delay={110}>
                <div className="map-wrap">
                  <iframe title="Canon PIXMA Zone Jaipur map" src={SITE.mapsEmbed} loading="lazy" />
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      {/* ---------- FAQ (2-column editorial layout) ---------- */}
      <FaqSection onWa={openWa} />
    </>
  )
}

/* ----------------- sub components ----------------- */

function TiltCategoryTile({ tile, index }) {
  const ref = useRef()
  const onMove = (e) => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg)`
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const onLeave = () => {
    if (ref.current) ref.current.style.transform = ''
  }

  return (
    <Link className="tile" to={tile.to} onMouseMove={onMove} onMouseLeave={onLeave}>
      <div className="tile-in" ref={ref}>
        <div className="shine" />
        <div className="tile-top">
          <span className="tile-idx">{String(index + 1).padStart(2, '0')}</span>
          <span className="tile-meta">{tile.meta}</span>
        </div>
        <div className={`art tile-photo${tile.isStudio ? ' is-studio' : ''}`}>
          <img src={tile.img} alt={tile.alt} loading="lazy" decoding="async" />
        </div>
        <div className="tile-body">
          <h3>{tile.title}</h3>
          <p>{tile.sub}</p>
          <div className="go">
            Browse range
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" width="14" height="14">
              <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  )
}

function Marquee({ dark = false }) {
  const Row = () => (
    <div className="mq-track" aria-hidden>
      {MARQUEE.map((t) => (
        <span key={t}>
          {t} <i>·</i>
        </span>
      ))}
    </div>
  )
  return (
    <div className={`marquee${dark ? ' marquee-dark' : ''}`} role="presentation">
      <div className="mq-inner">
        <Row />
        <Row />
      </div>
    </div>
  )
}

function Finder({ onWa }) {
  const [where, setWhere] = useState('')
  const [vol, setVol] = useState('')
  const [color, setColor] = useState('')
  const stepCount = [where, vol, color].filter(Boolean).length
  const done = stepCount === 3

  const { picks, isFallback } = useMemo(() => {
    if (!done) return { picks: [], isFallback: false }
    let pool = visibleMachines.filter((m) => m.mrp != null)
    if (where === 'home') pool = pool.filter((m) => /G\d|TS|MG|E\d|MAXIFY|SELPHY|iX|p\d/i.test(m.model))
    if (where === 'office') pool = pool.filter((m) => /MAXIFY|LBP|MF|GX/i.test(m.model))
    if (where === 'photo') pool = pool.filter((m) => /G570|G670|PRO|iP8|SELPHY|TR160/i.test(m.name))
    if (color === 'black') pool = pool.filter((m) => /Black|laser|LBP|MF\d/i.test(m.name + m.type + m.category))
    else if (color === 'colour')
      pool = pool.filter(
        (m) =>
          /colour|Color|CMY|GI-|iP|PRO/i.test(m.name + m.type + m.category) ||
          m.category === 'ink-tank' ||
          m.category === 'photo' ||
          m.category === 'maxify'
      )
    let strict = [...pool]
    if (vol === 'few') strict = strict.filter((m) => m.mrp < 20000)
    if (vol === 'some') strict = strict.filter((m) => m.mrp >= 15000 && m.mrp < 60000)
    if (vol === 'lots') strict = strict.filter((m) => m.mrp >= 30000)
    if (strict.length >= 1) return { picks: strict.slice(0, 3), isFallback: false }
    if (pool.length >= 1) return { picks: pool.slice(0, 3), isFallback: true }
    return {
      picks: visibleMachines.filter((m) => m.mrp != null && m.bestSeller).slice(0, 3),
      isFallback: true,
    }
  }, [done, where, vol, color])

  const reset = () => {
    setWhere('')
    setVol('')
    setColor('')
  }

  const Btn = ({ sel, on, label }) => (
    <button type="button" className={`opt ${sel ? 'sel' : ''}`} onClick={on}>
      {label}
    </button>
  )

  return (
    <div className="finder">
      <div className="finder-top">
        <div className="finder-prog-wrap">
          <div className="finder-prog-track">
            <span style={{ width: `${(stepCount / 3) * 100}%` }} />
          </div>
          <span className="finder-step-txt">
            {done ? '3 / 3 — Recommendations ready' : `${stepCount} / 3 answered`}
          </span>
        </div>
        {stepCount > 0 && (
          <button type="button" className="finder-reset" onClick={reset}>
            Reset
          </button>
        )}
      </div>

      <div className="finder-grid">
        <div className="finder-q">
          <div className="qlabel">
            <span>01</span> Where will you use it?
          </div>
          <div className="opt-row">
            <Btn sel={where === 'home'} on={() => setWhere('home')} label="Home" />
            <Btn sel={where === 'office'} on={() => setWhere('office')} label="Office / business" />
            <Btn sel={where === 'photo'} on={() => setWhere('photo')} label="Photos" />
          </div>
        </div>
        <div className="finder-q">
          <div className="qlabel">
            <span>02</span> How many pages a month?
          </div>
          <div className="opt-row">
            <Btn sel={vol === 'few'} on={() => setVol('few')} label="Under 50" />
            <Btn sel={vol === 'some'} on={() => setVol('some')} label="50 – 500" />
            <Btn sel={vol === 'lots'} on={() => setVol('lots')} label="500+" />
          </div>
        </div>
        <div className="finder-q">
          <div className="qlabel">
            <span>03</span> Colour or black?
          </div>
          <div className="opt-row">
            <Btn sel={color === 'colour'} on={() => setColor('colour')} label="Colour" />
            <Btn sel={color === 'black'} on={() => setColor('black')} label="Black & white" />
          </div>
        </div>
      </div>

      {done && (
        <div className="finder-out">
          <div className="finder-out-head">
            <div>
              <strong>{isFallback ? 'Closest recommended matches' : 'Your top Canon picks'}</strong>
              <small>
                {isFallback
                  ? 'No exact match for that combo — here are the closest popular models at MRP.'
                  : 'Picked from our Jaipur catalogue with live MRP.'}
              </small>
            </div>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() =>
                onWa(
                  `Hi, I used the printer finder (${where}, ${vol}, ${color}). Can you suggest the best Canon printer?`
                )
              }
            >
              <WaIcon /> Ask on WhatsApp
            </button>
          </div>
          <div className="finder-result show">
            {picks.map((p) => (
              <ProductCard key={p.id} p={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function InkSection({ onWa }) {
  const [q, setQ] = useState('')
  const [searched, setSearched] = useState('')
  const { ink, setInk } = useTheme()
  const activeBottle = ink === 'red' ? null : ink
  const results = useMemo(() => findInkForModel(searched), [searched])

  const selectedMeta = INK_BOTTLES.find((b) => b.key === activeBottle) || INK_BOTTLES[0]

  const pickBottle = (key) => {
    setInk(key)
  }

  const doSearch = (override) => {
    const val = typeof override === 'string' ? override : q
    setQ(val)
    setSearched(val)
    if (val.trim()) track.inkFinder(val.trim())
  }

  return (
    <section className="section section-dark ink-sec" id="ink-finder-section">
      <div className="ink-ambient" aria-hidden />
      <div className="container">
        <Reveal>
          <div className="ink-head">
            <div className="eyebrow">Ink &amp; toner · 3D Studio</div>
            <h2 className="title">
              Type your printer. Get the right ink.
            </h2>
            <p className="lede">
              Click any 3D ink bottle to tint the entire website in that colour — or search your printer model below for exact Canon ink with MRP.
            </p>
          </div>
        </Reveal>

        {/* Real-time interactive 3D CMYK ink bottles — the chunk only loads
            when the visitor gets near the section (it is far below the fold,
            so pulling the 3D runtime at page load was pure waste). */}
        <DeferNear
          rootMargin="700px 0px"
          placeholder={
            <div className="ink-3d-stage" style={{ minHeight: 320 }} aria-hidden="true">
              <div className="ink-3d-canvas-wrap">
                <img
                  src="/images/studio/cat-ink-bottles.webp"
                  alt=""
                  className="ink-3d-poster"
                  loading="lazy"
                  decoding="async"
                />
              </div>
            </div>
          }
        >
          <Suspense fallback={<div className="ink-3d-stage" style={{ minHeight: 320 }} aria-hidden="true" />}>
            <InkBottles3D selectedKey={activeBottle} onSelect={pickBottle} />
          </Suspense>
        </DeferNear>

        {/* Live selected bottle detail & theme switcher bar */}
        <div className="ink-bottle-bar" role="status" aria-live="polite">
          <div className="ibb-swatches">
            {INK_BOTTLES.map((b) => (
              <button
                key={b.key}
                type="button"
                className={`ibb-pill${activeBottle === b.key && ink === b.key ? ' is-active' : ''}`}
                onClick={() => pickBottle(b.key)}
                title={`Apply ${b.name} theme`}
              >
                <span className="ibb-dot" style={{ background: b.key === 'K' ? '#5a606c' : b.hex }} />
                <span>{b.name}</span>
              </button>
            ))}
            <button
              type="button"
              className={`ibb-pill${ink === 'red' ? ' is-active' : ''}`}
              onClick={() => setInk('red')}
              title="Reset to Canon Red theme"
            >
              <span className="ibb-dot" style={{ background: '#cc0000' }} />
              <span>Red</span>
            </button>
          </div>
          <div className="ibb-detail">
            <strong>{selectedMeta.code}</strong>
            <span>{selectedMeta.yield} · MRP {selectedMeta.mrpNote}</span>
            <button
              type="button"
              className="btn btn-accent btn-sm"
              onClick={() =>
                onWa(`Hi, I need Canon ${selectedMeta.code} ${selectedMeta.name} ink (MRP ${selectedMeta.mrpNote}). Is it available?`)
              }
            >
              <WaIcon /> Order {selectedMeta.code}
            </button>
          </div>
        </div>

        {/* CMYK pour transition pool flowing smoothly into the ink finder */}
        <div className="pour-line" aria-hidden>
          <div className="pour-streams">
            <span style={{ color: 'var(--c-cyan)' }} />
            <span style={{ color: 'var(--c-magenta)' }} />
            <span style={{ color: 'var(--c-yellow)' }} />
            <span style={{ color: '#9a9aa4' }} />
          </div>
        </div>

        {/* Ink Finder search box */}
        <div className="ink-finder-box">
          <label htmlFor="ink-finder">Your printer model</label>
          <div className="ink-finder-row">
            <input
              id="ink-finder"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && doSearch()}
              placeholder="e.g. G3730, G670, LBP122dw"
            />
            <button type="button" className="btn btn-accent" onClick={() => doSearch()}>
              Find ink
            </button>
          </div>

          <div className="ink-chips">
            <span className="ink-chips-label">Popular:</span>
            {QUICK_MODELS.map((m) => (
              <button
                key={m}
                type="button"
                className={`ink-chip${searched.toLowerCase() === m.toLowerCase() ? ' is-active' : ''}`}
                onClick={() => doSearch(m)}
              >
                {m}
              </button>
            ))}
          </div>

          {searched && (
            <div className="ink-result">
              {results.length ? (
                results.map((c) => (
                  <div className="ir-card" key={c.id}>
                    <div className="ir-thumb">
                      <ProductVisual p={c} />
                    </div>
                    <div className="ir-info">
                      <div className="nm">{c.name}</div>
                      <div className="sub">{c.yield} · fits {(c.fits || []).slice(0, 3).join(', ')}</div>
                      <div className="ir-foot">
                        <span className="pr">{c.mrp != null ? inr(c.mrp) : 'Price on request'}</span>
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          onClick={() =>
                            onWa(
                              c.mrp != null
                                ? `Hi, I need ${c.name} (MRP ${inr(c.mrp)}). Is it available?`
                                : `Hi, please share the price of the ${c.name}.`,
                              location.href
                            )
                          }
                        >
                          <WaIcon /> Order
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="ir-empty">
                  <p>
                    No inks listed for “{searched}” yet. Message us on WhatsApp and we will confirm the exact cartridge or bottle.
                  </p>
                  <button
                    type="button"
                    className="btn btn-accent btn-sm"
                    onClick={() => onWa(`Hi, which genuine Canon ink fits my printer model ${searched}?`)}
                  >
                    <WaIcon /> Ask for {searched} ink
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

function FaqSection({ onWa }) {
  const [open, setOpen] = useState(0)
  return (
    <section className="section faq-sec" id="faq">
      <div className="container">
        <div className="faq-layout">
          <Reveal>
            <div className="faq-side">
              <div className="eyebrow">FAQ</div>
              <h2 className="title">Quick answers.</h2>
              <p className="lede" style={{ marginBottom: 24 }}>
                Genuine stock, Canon warranty, Jaipur delivery, GST billing and old printer exchange.
              </p>
              <div className="faq-help-card">
                <strong>Still have a question?</strong>
                <p>Ask our team directly — typical reply in a few minutes during store hours.</p>
                <button
                  type="button"
                  className="btn btn-accent btn-sm"
                  onClick={() => onWa('Hi, I have a quick question about a Canon printer.')}
                >
                  <WaIcon /> Chat on WhatsApp
                </button>
              </div>
            </div>
          </Reveal>

          <div className="faq-list">
            {FAQS.map((f, i) => (
              <div className={`faq-item ${open === i ? 'open' : ''}`} key={f.q}>
                <button
                  type="button"
                  className="faq-q"
                  aria-expanded={open === i}
                  onClick={() => setOpen(open === i ? -1 : i)}
                >
                  {f.q}
                  <span className="plus" aria-hidden>+</span>
                </button>
                <div className="faq-a" style={{ maxHeight: open === i ? 400 : 0 }}>
                  <p>{f.a}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}
