import { useRef } from 'react'

// Brief §5 scene 2 — 3D tilt on hover with moving light and soft shadow,
// done in code (no model). Disabled for reduced motion automatically
// via CSS (transition: none) and pointer: coarse.

export default function Tilt({ children, max = 9, className = '', as: Tag = 'div', ...rest }) {
  const ref = useRef()

  const onMove = (e) => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const r = el.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width
    const y = (e.clientY - r.top) / r.height
    el.style.transform = `rotateX(${(0.5 - y) * max}deg) rotateY(${(x - 0.5) * max}deg) translateZ(0)`
    el.style.setProperty('--mx', `${x * 100}%`)
    el.style.setProperty('--my', `${y * 100}%`)
  }
  const onLeave = () => {
    const el = ref.current
    if (!el) return
    el.style.transform = ''
  }

  return (
    <Tag ref={ref} className={`tilt ${className}`} onMouseMove={onMove} onMouseLeave={onLeave} {...rest}>
      {children}
    </Tag>
  )
}
