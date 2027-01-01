// ============================================================================
// `node scripts/build-sitemap.mjs`  (runs automatically on `npm run build`)
// ----------------------------------------------------------------------------
// Writes public/sitemap.xml → copied into dist/ by Vite → served at the site
// root, so it survives any static host.
//
// The app is a BrowserRouter SPA served from the root document (clean URLs,
// see public/_redirects). The sitemap therefore lists clean URLs:
//   • the top-level sections (/, /printers, …)
//   • one URL per visible product (/product/<id>).
// Hidden products (show = no) are excluded.
//
// Set the deploy URL via SITE_URL env var, e.g.:
//   SITE_URL=https://canonpixma-jaipur.in npm run build
// ============================================================================
import { writeFileSync, mkdirSync } from 'node:fs'
// robots.txt ships with the build too, so it stays in sync with SITE_URL.
import { fileURLToPath, URL } from 'node:url'
import { allProducts } from '../src/data/products.js'
import { OVERRIDES } from '../src/data/overrides.js'

const SITE_URL = (process.env.SITE_URL || 'https://canonpixma-jaipur.in').replace(/\/$/, '')
const today = new Date().toISOString().slice(0, 10)

function visible(id) {
  const o = OVERRIDES[id]
  if (o && o.show === 'no') return false
  const p = allProducts.find((x) => x.id === id)
  return p ? p.show !== false : false
}

// Top-level sections (hash routes).
const sections = [
  '',
  'printers',
  'ink-toner',
  'plotters',
  'photocopiers',
  'scanners',
  'services',
  'contact',
]

const urls = []
for (const s of sections) {
  const loc = s === '' ? `${SITE_URL}/` : `${SITE_URL}/${s}` // clean path
  urls.push(
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>weekly</changefreq>\n  </url>`
  )
}

// One URL per visible product (clean path).
for (const p of allProducts) {
  if (!visible(p.id)) continue
  const loc = `${SITE_URL}/product/${p.id}`
  urls.push(
    `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n  </url>`
  )
}

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.join('\n')}
</urlset>\n`

function robots() {
  return `User-agent: *\nAllow: /\n\nSitemap: ${SITE_URL}/sitemap.xml\n`
}

const publicDir = fileURLToPath(new URL('../public', import.meta.url))
mkdirSync(publicDir, { recursive: true })
writeFileSync(`${publicDir}/sitemap.xml`, xml, 'utf8')
writeFileSync(`${publicDir}/robots.txt`, robots(), 'utf8')

console.log(`Wrote sitemap.xml with ${urls.length} URLs (${sections.length} sections + products).`)
