import { useEffect, useRef } from 'react'

// Slow, quiet reveal (0.6–1.2s, no bounce) — brief §5 motion rules.
// Uses a low threshold (0.02) + immediate visibility fallback so tall stacked
// mobile sections NEVER get stuck invisible at opacity 0.
export default function Reveal({ children, className = '', delay = 0 }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      el.classList.add('in')
      return
    }
    const show = () => {
      el.style.transitionDelay = `${delay}ms`
      el.classList.add('in')
    }
    const rect = el.getBoundingClientRect()
    if (rect.top < window.innerHeight * 0.98 && rect.bottom > 0) {
      show()
      return
    }
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((en) => {
          if (en.isIntersecting) {
            show()
            io.disconnect()
          }
        })
      },
      { threshold: 0.02, rootMargin: '0px 0px -2% 0px' }
    )
    io.observe(el)
    // Hard safety net: never leave any section permanently invisible
    const guard = setTimeout(() => {
      const r = el.getBoundingClientRect()
      if (r.top < window.innerHeight * 1.15) show()
    }, 900)
    return () => {
      io.disconnect()
      clearTimeout(guard)
    }
  }, [delay])
  return (
    <div ref={ref} className={`reveal ${className}`}>
      {children}
    </div>
  )
}
