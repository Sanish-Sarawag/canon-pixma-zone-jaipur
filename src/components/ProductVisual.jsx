import { useState } from 'react'
import { ProductArt } from './Icons'
import { PRODUCT_IMAGES } from '../data/product-images'

// High-resolution studio product images that replace the auto-generated
// pixel-art placeholder rectangles shipped in some Canon folders.
const STUDIO_BY_CATEGORY = {
  'ink-tank': '/images/studio/cat-ink-tank.webp',
  cartridge: '/images/studio/cat-ink-tank.webp',
  photo: '/images/studio/cat-photo.webp',
  maxify: '/images/studio/cat-maxify.webp',
  'laser-mono': '/images/studio/cat-laser.webp',
  'laser-colour': '/images/studio/cat-laser.webp',
}

const STUDIO_BY_ID = {
  g570: '/images/studio/cat-photo.webp',
  g670: '/images/studio/cat-photo.webp',
  lide300: '/images/studio/cat-scanner.webp',
  lide400: '/images/studio/cat-scanner.webp',
}

// Placeholder laser toner codes whose .webp files are cartoon rectangles
const PLACEHOLDER_TONERS = new Set([
  't056h', 't056l', 't062', 't070h', 't071', 't071h', 't072', 't072h',
  't073', 't073l', 't077', 't077l', 't925',
  '056h', '056l', '062', '070h', '071', '071h', '072', '072h',
  '073', '073l', '077', '077l', '925',
])

function resolveImage(p) {
  if (!p) return null
  if (STUDIO_BY_ID[p.id]) return STUDIO_BY_ID[p.id]
  if (STUDIO_BY_CATEGORY[p.category]) return STUDIO_BY_CATEGORY[p.category]
  if (p.subcategory === 'toner' && PLACEHOLDER_TONERS.has(p.id)) {
    return '/images/studio/cat-laser.webp'
  }
  return PRODUCT_IMAGES[p.id] || (Array.isArray(p.images) && p.images[0]) || null
}

/**
 * Consistent product "stage" per brief §5 — same angle, same soft shadow,
 * same scale, clean studio background. Real Canon cut-out photos and our
 * generated studio photographs render here; SVG art is strictly a last-resort
 * onError fallback.
 */
export default function ProductVisual({ p, className = '' }) {
  const img = resolveImage(p)
  const alt = p?.name || ''
  const [ok, setOk] = useState(true)
  const isStudio = img?.startsWith('/images/studio/')

  if (img && ok) {
    return (
      <div className={`pv pv-img${isStudio ? ' pv-studio' : ''} ${className}`}>
        <img
          src={img}
          alt={alt}
          loading="lazy"
          decoding="async"
          onError={() => setOk(false)}
        />
      </div>
    )
  }

  return (
    <div className={`pv pv-svg ${className}`} aria-hidden>
      <ProductArt
        category={p?.category}
        subcategory={p?.subcategory}
        size={p?.size}
        color={p?.color}
      />
    </div>
  )
}
