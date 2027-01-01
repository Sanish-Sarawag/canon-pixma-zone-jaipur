import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { SITE } from '../lib/site'
import { waUrl } from '../lib/format'
import { track } from '../lib/track'
import { useTheme } from '../lib/theme'
import { WaIcon } from './Icons'
import CanonLogo from './CanonLogo'

const LINKS = [
  ['/', 'Home'],
  ['/printers', 'Printers'],
  ['/ink-toner', 'Ink and Toner'],
  ['/plotters', 'Plotters'],
  ['/photocopiers', 'Photocopiers'],
  ['/scanners', 'Scanners'],
  ['/services', 'Services'],
  ['/contact', 'Contact'],
]

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <circle cx="12" cy="12" r="4.2" />
      <path d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.6 1.6M17.5 17.5l1.6 1.6M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.6-1.6M17.5 6.5l1.6-1.6" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z" />
    </svg>
  )
}

export default function Header({ mobileNav, onToggle }) {
  const [scrolled, setScrolled] = useState(false)
  const { pathname } = useLocation()
  const { mode, toggleMode } = useTheme()

  useEffect(() => {
    const fn = () => setScrolled(window.scrollY > 24)
    fn()
    window.addEventListener('scroll', fn, { passive: true })
    return () => window.removeEventListener('scroll', fn)
  }, [])

  // Keep --header-h synced to the exact live navbar height so sticky sub-bars
  // (like Ink & Toner aisle labels) always sit flush with ZERO gap.
  useEffect(() => {
    const el = document.querySelector('.header')
    if (!el) return
    const sync = () => {
      document.documentElement.style.setProperty('--header-h', `${Math.round(el.getBoundingClientRect().height)}px`)
    }
    sync()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(sync) : null
    ro?.observe(el)
    window.addEventListener('resize', sync)
    return () => {
      ro?.disconnect()
      window.removeEventListener('resize', sync)
    }
  }, [])

  const isActive = (to) =>
    to === '/' ? pathname === '/' : pathname === to || pathname.startsWith(to + '/')

  const openWa = () => {
    track.whatsapp({ page: pathname, type: 'header' })
    window.open(waUrl('Hi, I am on your website and need help choosing a printer.'), '_blank')
  }

  return (
    <header className={`header ${scrolled ? 'scrolled' : ''}`}>
      <div className="container header-in">
        <Link to="/" className="brand" aria-label={SITE.name}>
          <CanonLogo variant="header" />
        </Link>

        <nav className="nav" aria-label="Main">
          {LINKS.map(([to, label]) => (
            <Link key={to} to={to} className={isActive(to) ? 'active' : ''}>
              {label}
            </Link>
          ))}
        </nav>

        <div className="header-cta">
          <button
            type="button"
            className="theme-toggle"
            onClick={toggleMode}
            aria-label={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
            title={mode === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          >
            {mode === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <button type="button" className="btn btn-accent btn-sm wa-cta" onClick={openWa} aria-label="Chat on WhatsApp">
            <WaIcon />
            <span className="wa-cta-label">Chat on WhatsApp</span>
          </button>
          <button
            type="button"
            className={`menu-btn${mobileNav ? ' is-open' : ''}`}
            onClick={onToggle}
            aria-label="Toggle navigation menu"
            aria-expanded={mobileNav}
            aria-controls="mobile-navigation"
          >
            <span />
          </button>
        </div>
      </div>

      <div id="mobile-navigation" className={`mobile-nav ${mobileNav ? 'open' : ''}`}>
        {LINKS.map(([to, label]) => (
          <Link key={to} to={to} className={isActive(to) ? 'active' : ''}>
            {label}
          </Link>
        ))}
      </div>
    </header>
  )
}
