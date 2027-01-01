import { Routes, Route, useLocation, Link, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { saveUtm } from './lib/format'
import { SITE } from './lib/site'
import Header from './components/Header'
import Footer from './components/Footer'
import WaFloat from './components/WaFloat'
import ScrollTop from './components/ScrollTop'
import Home from './pages/Home'
import Printers from './pages/Printers'
import InkToner from './pages/InkToner'
import Plotters from './pages/Plotters'
import Photocopiers from './pages/Photocopiers'
import Scanners from './pages/Scanners'
import Services from './pages/Services'
import Contact from './pages/Contact'
import Product from './pages/Product'
import NotFound from './pages/NotFound'
import Preloader from './components/Preloader'
import PrinterStage from './components/PrinterStage'
import { exp, usePhase, setPhase } from './lib/experience'
import { useTheme } from './lib/theme'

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
    setPhase('transitioning')
    const t = setTimeout(() => setPhase('complete'), 400)
    return () => clearTimeout(t)
  }, [cinematic])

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
      </main>
      <Footer />
      <ScrollTop />
      <WaFloat />
      {/* The one persistent 3D printer layer — the shared element of the
          preloader→hero transition. Mounted on the home route only (it fades
          out when the hero scrolls away). The GLB is cached by three, so
          navigating back to "/" reuses it without re-downloading. */}
      {pathname === '/' && exp.use3d && !isMobileView && <PrinterStage />}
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
