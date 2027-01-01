import { Link } from 'react-router-dom'
import { inr, waUrl, waButtonLabel } from '../lib/format'
import { track } from '../lib/track'
import { CATEGORY_LABELS, CONSUMABLE_SUB_LABELS } from '../data/products'
import { WaIcon } from './Icons'
import ProductVisual from './ProductVisual'
import { useEffect, useRef } from 'react'

/**
 * Product card per brief §6: photo, name, one-line use, 3 key features,
 * MRP, WhatsApp button. Image and title link directly to the product page.
 */
export default function ProductCard({ p, waPage = true }) {
  const ref = useRef()
  useEffect(() => {
    const el = ref.current
    if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const move = (e) => {
      const r = el.getBoundingClientRect()
      const x = (e.clientX - r.left) / r.width
      const y = (e.clientY - r.top) / r.height
      el.style.transform = `rotateX(${(0.5 - y) * 6}deg) rotateY(${(x - 0.5) * 8}deg)`
      el.style.setProperty('--mx', `${x * 100}%`)
      el.style.setProperty('--my', `${y * 100}%`)
    }
    const leave = () => (el.style.transform = '')
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  const tag =
    p.kind === 'consumable'
      ? CONSUMABLE_SUB_LABELS[p.subcategory] || 'Ink & Toner'
      : CATEGORY_LABELS[p.category] || p.category
  const pageUrl = waPage ? undefined : ''

  const openWa = (e) => {
    e.stopPropagation()
    track.whatsapp({
      product: p.name,
      category: p.category,
      mrp: p.mrp,
      page: location.pathname,
      type: p.kind === 'consumable' ? 'consumable' : 'product',
    })
    const msg =
      p.kind === 'consumable'
        ? p.mrp != null
          ? `Hi, I need ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
          : `Hi, please share the price of the ${p.name}.`
        : p.mrp != null
          ? `Hi, I want to know about the ${p.name} (MRP ${inr(p.mrp)}). Is it available?`
          : `Hi, please share the price of the ${p.name}.`
    window.open(waUrl(msg, pageUrl || location.href), '_blank')
  }

  return (
    <div className="card" ref={ref}>
      {p.bestSeller && <span className="badge-best">Best seller</span>}
      <div className="card-in">
        <div className="shine" />
        <Link to={`/product/${p.id}`} className="art" aria-label={p.name}>
          <ProductVisual p={p} />
        </Link>
        <div className="tag">{tag}</div>
        <h4>
          <Link to={`/product/${p.id}`}>{p.name}</Link>
        </h4>
        <p className="one">{p.short}</p>
        <div className="fats">
          {(p.features || []).slice(0, 3).map((f) => (
            <span key={f}>{f}</span>
          ))}
        </div>
        <div className="price-row">
          {p.mrp != null ? (
            <div className="mrp">
              {inr(p.mrp)}
              <small>MRP, incl. all taxes</small>
            </div>
          ) : (
            <div className="mrp-ask">Price on request</div>
          )}
        </div>
        <button type="button" className="btn btn-dark btn-full card-wa" onClick={openWa}>
          <WaIcon /> {waButtonLabel(p, p.kind === 'consumable' ? 'consumable' : 'product')}
        </button>
        <Link to={`/product/${p.id}`} className="card-details">
          View details <span aria-hidden>→</span>
        </Link>
      </div>
    </div>
  )
}
