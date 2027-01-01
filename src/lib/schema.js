// JSON-LD structured data — brief §9: "Product, LocalBusiness and FAQ schema,
// sitemap, and Search Console set up". Emitted at runtime by <JsonLd /> so
// every hash route carries its own schema.
import { SITE, FAQS } from './site'
import { PRODUCT_IMAGES } from '../data/product-images'

export function websiteJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE.name,
    description: 'Every Canon printer, ink, plotter and photocopier with MRP in Jaipur. See the price, then ask us on WhatsApp.',
    publisher: { '@type': 'Store', name: SITE.name, url: location.origin },
  }
}

export function localBusinessJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'Store',
    name: SITE.name,
    description: SITE.authorisedConfirmed
      ? 'Authorised Canon PIXMA zone: printers, ink, plotters and photocopiers with MRP in Jaipur.'
      : 'Independent retail store in Jaipur offering Canon printers, inks, plotters and photocopiers with MRP.',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'T-74, Raisar Plaza, Indira Bazar',
      addressLocality: 'Jaipur',
      addressRegion: 'Rajasthan',
      addressCountry: 'IN',
    },
    telephone: '+' + SITE.whatsappDisplay.replace(/\D/g, ''),
    url: location.origin,
  }
}

export function faqJsonLd() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

// One product object per route (brief §9 title pattern:
// "Canon PIXMA G3730 Price in Jaipur | MRP ₹16,295").
export function productJsonLd(p) {
  const node = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: p.name,
    sku: p.model || p.name,
    description: p.short || p.name,
    brand: { '@type': 'Brand', name: 'Canon' },
    url: `${location.origin}/product/${p.id}`,
  }
  // Prefer the real image the map resolves to; only fall back to p.images[0]
  // when it is NOT one of the dead /images/* paths (which 404).
  const mapImg = PRODUCT_IMAGES[p.id]
  const legacy = Array.isArray(p.images) ? p.images[0] : null
  const img = mapImg || (legacy && !/^\/images\//.test(legacy) ? legacy : null)
  if (img) node.image = img.startsWith('http') ? img : `${location.origin}${img}`
  node.offers =
    p.mrp != null
      ? {
          '@type': 'Offer',
          price: p.mrp,
          priceCurrency: 'INR',
          url: node.url,
          availability: 'https://schema.org/InStock',
          seller: { '@type': 'Store', name: SITE.name },
          priceValidUntil: '2027-01-31',
        }
      : {
          // No public MRP (plotters / copiers / scanners) — brief §8.10–§8.12:
          // price is shared on WhatsApp, never shown. Omit price on the offer.
          '@type': 'Offer',
          priceCurrency: 'INR',
          url: node.url,
          seller: { '@type': 'Store', name: SITE.name },
        }
  return node
}

export function breadcrumbJsonLd(items) {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((t, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: t.name,
      ...(t.href ? { item: t.href } : {}),
    })),
  }
}
