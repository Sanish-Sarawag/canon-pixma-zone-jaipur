import { Routes, Route, useLocation, Link, useNavigate } from 'react-router-dom'
import { lazy, Suspense, useEffect, useState } from 'react'
import { saveUtm } from './lib/format'
import { SITE } from './lib/site'
import Header from './components/Header'
import Footer from './components/Footer'
import WaFloat from './components/WaFloat'
import ScrollTop from './components/ScrollTop'
import Home from './pages/Home'
import Preloader from './components/Preloader'
import { DeferAfterPaint } from './components/Defer'
import { exp, usePhase, setPhase } from './lib/experience'
import { useTheme } from './lib/theme'

// Code-split secondary routes & heavy Three.js stage so first paint never
// waits for 930 KB of 3D code or unused catalogue pages.
const Printers = lazy(() => import('./pages/Printers'))
const InkToner = lazy(() => import('./pages/InkToner'))
const Plotters = lazy(() => import('./pages/Plotters'))
const Photocopiers = lazy(() => import('./pages/Photocopiers'))
const Scanners = lazy(() => import('./pages/Scanners'))
const Services = lazy(() => import('./pages/Services'))
const Contact = lazy(() => import('./pages/Contact'))
const Product = lazy(() => import('./pages/Product'))
const NotFound = lazy(() => import('./pages/NotFound'))
const PrinterStage = lazy(() => import('./components/PrinterStage'))

saveUtm()

export default function App() {
  const { pathname, hash } = useLocation()
  const [mobileNav, setMobileNav] = useState(false)
  const [isMobileView, setIsMobileView] = useState(() =>
    typeof matchMedia !== 'undefined' && matchMedia('(max-width: 860px)').matches
  )
  const navigate = useNavigate()
  const phase = usePhase()
  const { toast } = useTheme()

  useEffect(() => {
    const mq = matchMedia('(max-width: 860px)')
    const on = () => setIsMobileView(mq.matches)
    on()
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    setMobileNav(false)
    if (hash) {
      const target = document.getElementById(hash.slice(1))
      if (target) {
        setTimeout(() => target.scrollIntoView({ behavior: 'smooth', block: 'start' }), 80)
        return
      }
    }
    window.scrollTo({ top: 0, behavior: 'auto' })
  }, [pathname, hash])

  // Close mobile drawer with Escape for keyboard accessibility
  useEffect(() => {
    if (!mobileNav) return
    const onKey = (e) => {
      if (e.key === 'Escape') setMobileNav(false)
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [mobileNav])

  // No scroll lock, ever (brief §5 "scrolling is never locked"). The page is
  // scrollable and its hero copy / MRP note / CTAs visible from frame one; the
  // 3D printer layer fades in over them as the phase machine already supports.
  //
  // The 2D preloader overlay only runs for a first-visit cinematic
  // (exp.cinematic = 3D-capable desktop AND not yet seen this session). For
  // everyone else — returning visitors, reduced-motion, low-power, non-3D —
  // there is NO overlay: advance the phase right here so the header/hero
  // reveal (the CSS keys off data-phase) and the shared-element dolly still
  // plays if the 3D layer is mounted.
  const cinematic = exp.cinematic && !exp.hasCompletedOnce && pathname === '/'
  useEffect(() => {
    if (cinematic) return // the <Preloader/> overlay owns this flow
    if (phase !== 'complete' && phase !== 'fallback') setPhase('complete')
  }, [cinematic, phase])

  // Hard safety guard: never let 'transitioning' linger or keep the preloader
  // / z-index:73 layer alive on slow GPUs or interrupted timers.
  useEffect(() => {
    if (phase !== 'transitioning') return
    const guard = setTimeout(() => setPhase('complete'), 1800)
    return () => clearTimeout(guard)
  }, [phase])

  return (
    <div className={pathname.startsWith('/product/') ? 'product-page' : ''} data-phase={phase}>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
      {/* Permanent monumental PIXMA editorial watermark behind the whole site */}
      <div className="site-bg-pixma" aria-hidden>
        <span>PIXMA</span>
      </div>
      <Header mobileNav={mobileNav} onToggle={() => setMobileNav((v) => !v)} navigate={navigate} />
      <main id="main-content" tabIndex={-1}>
        <Suspense fallback={<div style={{ minHeight: '60vh' }} aria-hidden="true" />}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/printers" element={<Printers />} />
            <Route path="/ink-toner" element={<InkToner />} />
            <Route path="/plotters" element={<Plotters />} />
            <Route path="/photocopiers" element={<Photocopiers />} />
            <Route path="/scanners" element={<Scanners />} />
            <Route path="/services" element={<Services />} />
            <Route path="/contact" element={<Contact />} />
            <Route path="/product/:id" element={<Product />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      <ScrollTop />
      <WaFloat />
      {/* The one persistent 3D printer layer — lazy-loaded on desktop home only.
          Deferred until the page has painted its first frame so the 3D chunk
          (~218 KB gz) and the GLB never compete with the first screen; the
          hero's still photo is shown in the meantime. */}
      {pathname === '/' && exp.use3d && !isMobileView && (
        cinematic ? (
          <Suspense fallback={null}>
            <PrinterStage />
          </Suspense>
        ) : (
          <DeferAfterPaint timeout={500}>
            <Suspense fallback={null}>
              <PrinterStage />
            </Suspense>
          </DeferAfterPaint>
        )
      )}
      {/* 2D preloader chrome — first-visit cinematic only (exp.cinematic).
          Self-manages its lifecycle from the store; unmounts on complete/fallback. */}
      {cinematic && phase !== 'complete' && phase !== 'fallback' && <Preloader />}
      {toast && (
        <div className="theme-toast" role="status" aria-live="polite">
          <span className="theme-toast-dot" aria-hidden />
          {toast}
        </div>
      )}
    </div>
  )
}
