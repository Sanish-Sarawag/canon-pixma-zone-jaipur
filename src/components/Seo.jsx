import { useEffect } from 'react'

/**
 * Per-route SEO — brief §9: each product/category gets its own title
 * ("Canon PIXMA G3730 Price in Jaipur | MRP ₹16,295"), canonical, and social
 * (OG/Twitter) tags, all emitted as managed DOM nodes in the same effect that
 * owns document.title.
 *
 * `jsonLd` accepts one object or an array of objects; all are emitted as a
 * single <script type="application/ld+json"> that Google accepts.
 * `image` (optional) is the route's og:image (a product's own WebP); when
 * omitted the site default (the G670 hero photo) is used.
 */
// Default social image — the hero's real G670 MegaTank photo, absolute.
const DEFAULT_OG_IMAGE = '/Canon-Product-Images-217/01-PIXMA-ink-tank-printers/PIXMA-G670.webp'

// Upsert a <meta …> or <link …> node in <head>. The tag is derived from the
// selector (not the node, which may not exist yet — that was a null crash).
function upsertMeta(selector, setAttrs) {
  let n = document.head.querySelector(selector)
  if (!n) {
    const tag = /link\[/.test(selector) ? 'link' : 'meta'
    n = document.createElement(tag)
    document.head.appendChild(n)
  }
  for (const [k, v] of Object.entries(setAttrs)) n.setAttribute(k, v)
  return n
}

export default function Seo({ title, desc, jsonLd, image }) {
  const jsonLdKey = jsonLd ? JSON.stringify(jsonLd) : ''
  useEffect(() => {
    const origin = location.origin
    const cleanPath = location.pathname // clean URL (BrowserRouter)
    const absUrl = `${origin}${cleanPath}`
    const ogImage = image ? (image.startsWith('http') ? image : `${origin}${image}`) : `${origin}${DEFAULT_OG_IMAGE}`

    document.title = title
    if (desc) {
      let m = document.querySelector('meta[name="description"]')
      if (!m) {
        m = document.createElement('meta')
        m.name = 'description'
        document.head.appendChild(m)
      }
      m.content = desc
    }

    // canonical + social, managed in this same effect (so they track the route)
    upsertMeta('link[rel="canonical"]', { rel: 'canonical', href: absUrl })
    upsertMeta('meta[property="og:title"]', { property: 'og:title', content: title })
    if (desc) upsertMeta('meta[property="og:description"]', { property: 'og:description', content: desc })
    upsertMeta('meta[property="og:type"]', { property: 'og:type', content: cleanPath.startsWith('/product/') ? 'product' : 'website' })
    upsertMeta('meta[property="og:url"]', { property: 'og:url', content: absUrl })
    upsertMeta('meta[property="og:image"]', { property: 'og:image', content: ogImage })
    upsertMeta('meta[name="twitter:card"]', { name: 'twitter:card', content: 'summary' })

    const nodes = jsonLd ? (Array.isArray(jsonLd) ? jsonLd.filter(Boolean) : [jsonLd]) : []
    let el = document.getElementById('jsonld-root')
    if (nodes.length) {
      const payload = nodes.length === 1 ? nodes[0] : { '@context': 'https://schema.org', '@graph': nodes }
      if (!el) {
        el = document.createElement('script')
        el.id = 'jsonld-root'
        el.type = 'application/ld+json'
        document.head.appendChild(el)
      }
      el.textContent = JSON.stringify(payload)
    } else if (el) {
      el.remove()
    }
  }, [title, desc, jsonLdKey, image])
  return null
}
