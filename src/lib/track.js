// Tracking per brief §9 — GA4 + Meta Pixel + WhatsApp click events.
import { getUtm } from './format'

function fire(event, data) {
  const utm = getUtm()
  const payload = { ...data, ...(utm ? { utm } : {}) }
  try {
    if (window.gtag) window.gtag('event', event, payload)
    if (window.dataLayer) window.dataLayer.push({ event, ...payload })
    if (window.fbq) window.fbq('trackCustom', event, payload)
  } catch {
    /* tracking must never break the page */
  }
  if (import.meta.env.DEV) console.debug('[track]', event, payload)
}

export function trackWhatsAppClick({ product, category, mrp, page, type = 'product' }) {
  fire('whatsapp_click', {
    product: product || '',
    category: category || '',
    mrp: mrp ?? null,
    page: page || location.pathname,
    type,
  })
}

export const track = {
  pageView: () => fire('view_item', { page: location.pathname }),
  productView: (p) => fire('product_view', { product: p.name, category: p.category, mrp: p.mrp, page: location.pathname }),
  directions: () => fire('directions_click', { page: location.pathname }),
  call: () => fire('call_click', { page: location.pathname }),
  search: (q) => fire('search', { search_term: q, page: location.pathname }),
  inkFinder: (model) => fire('ink_finder_used', { printer_model: model, page: location.pathname }),
  whatsapp: trackWhatsAppClick,
}
