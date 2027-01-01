import { WHATSAPP_NUMBER } from './site'

/** ₹16,295 — Indian digit grouping, per unit, inclusive of all taxes. */
export const inr = (n) => (n == null ? null : `₹${new Intl.NumberFormat('en-IN').format(n)}`)

/** Message opened per the brief, section 7. */
export function waMessage(product) {
  if (product.kind === 'consumable') {
    return product.mrp != null
      ? `Hi, I need ${product.name} (MRP ${inr(product.mrp)}). Is it available?`
      : `Hi, please share the price of the ${product.name}.`
  }
  return product.mrp != null
    ? `Hi, I want to know about the ${product.name} (MRP ${inr(product.mrp)}). Is it available?`
    : `Hi, please share the price of the ${product.name}.`
}

/** Append the page link so the shop knows where the lead came from (brief §7). */
export function waUrl(message, pageUrl = typeof location !== 'undefined' ? location.href : '') {
  const text = pageUrl ? `${message} — ${pageUrl}` : message
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(text)}`
}

/** Button label per the brief. */
export function waButtonLabel(product, kind) {
  switch (kind) {
    case 'header':
    case 'floating':
      return 'Chat on WhatsApp'
    case 'service':
      return 'Book on WhatsApp'
    case 'consumable':
      return product && product.mrp == null ? 'Get price on WhatsApp' : 'Order on WhatsApp'
    default:
      return product && product.mrp == null ? 'Get price on WhatsApp' : 'Enquire on WhatsApp'
  }
}

/** UTM values, saved and passed with the WhatsApp click event (brief §9). */
export function getUtm() {
  try {
    const saved = JSON.parse(sessionStorage.getItem('utm') || '{}')
    return Object.keys(saved).length ? saved : null
  } catch {
    return null
  }
}

export function saveUtm() {
  try {
    const p = new URLSearchParams(location.search)
    const out = {}
    ;['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content'].forEach((k) => {
      if (p.get(k)) out[k] = p.get(k)
    })
    if (Object.keys(out).length) sessionStorage.setItem('utm', JSON.stringify(out))
  } catch {
    /* private mode */
  }
}
