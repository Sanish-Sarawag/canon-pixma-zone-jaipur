import { allProducts, matchingConsumables, machinesUsing, MACHINES_WITH_MRP } from './products'
import { OVERRIDES } from './overrides'

/** Base list with the client's sheet applied on top (see scripts/import-sheet.mjs). */
const PRODUCTS = allProducts.map((p) => {
  const o = OVERRIDES[p.id]
  if (!o) return p
  const next = { ...p, ...o }
  // An empty / non-numeric MRP means "ask on WhatsApp" → store null.
  const m = o.mrp !== undefined ? o.mrp : next.mrp
  next.mrp = m === '' || m == null ? null : Number(m) || null
  return next
})

/** Every product with overrides applied — what the export sheet and sitemap read. */
export const listProducts = PRODUCTS

export const findProduct = (id) => PRODUCTS.find((p) => p.id === id)

export const visibleProducts = PRODUCTS.filter((p) => p.show !== false)
export const visibleMachines = visibleProducts.filter((p) => p.kind === 'machine')
export const visibleConsumables = visibleProducts.filter((p) => p.kind === 'consumable')
export const bestSellers = visibleMachines.filter((p) => p.bestSeller).slice(0, 8)

export { matchingConsumables, machinesUsing, MACHINES_WITH_MRP }
export { visibleProducts as allProducts }

/** Category filters used by the Printers page. */
export function filterMachines(filters) {
  let list = [...visibleMachines]
  if (filters.type) {
    if (filters.type === 'ink-tank') list = list.filter((p) => p.category === 'ink-tank')
    else if (filters.type === 'cartridge') list = list.filter((p) => p.category === 'cartridge')
    else if (filters.type === 'photo') list = list.filter((p) => p.category === 'photo')
    else if (filters.type === 'laser') list = list.filter((p) => p.category === 'laser-mono' || p.category === 'laser-colour')
    else if (filters.type === 'maxify') list = list.filter((p) => p.category === 'maxify')
    else if (filters.type === 'scanner') list = list.filter((p) => p.category === 'scanner')
    else list = list.filter((p) => p.category === filters.type)
  }
  if (filters.wifi) list = list.filter((p) => /Wi-Fi/i.test(p.type) || /Wi-Fi/i.test((p.features || []).join(' ')))
  if (filters.fns) {
    const wanted = (filters.fns || '').toLowerCase()
    if (wanted === 'scan') list = list.filter((p) => /scan/i.test(p.type))
    if (wanted === 'copy') list = list.filter((p) => /copy/i.test(p.type))
    if (wanted === 'fax') list = list.filter((p) => /fax/i.test(p.type))
  }
  if (filters.size === 'A3') list = list.filter((p) => /A3/i.test(p.type))
  else if (filters.size === 'A4') list = list.filter((p) => !/A3/i.test(p.type))
  if (filters.colour === 'mono')
    list = list.filter((p) => p.category === 'laser-mono' || /black print/i.test(p.type))
  else if (filters.colour === 'colour')
    list = list.filter((p) => p.category !== 'laser-mono' && !/black print/i.test(p.type))
  if (filters.price === 'lt10k') list = list.filter((p) => p.mrp != null && p.mrp < 10000)
  else if (filters.price === '10-50k') list = list.filter((p) => p.mrp != null && p.mrp >= 10000 && p.mrp < 50000)
  else if (filters.price === '50k+') list = list.filter((p) => p.mrp != null && p.mrp >= 50000)
  if (filters.sort === 'asc') list = list.filter((p) => p.mrp != null).sort((a, b) => a.mrp - b.mrp)
  else if (filters.sort === 'desc') list = list.sort((a, b) => (b.mrp || 0) - (a.mrp || 0))
  else if (filters.sort === 'popular') list = list.sort((a, b) => (b.bestSeller ? 1 : 0) - (a.bestSeller ? 1 : 0))
  return list
}

export function filterConsumables(filters) {
  let list = visibleConsumables.filter((c) => c.subcategory !== 'plotter-ink')
  if (filters.sub) {
    // filters.sub holds the subcategory key directly (e.g. 'ink-bottle')
    list = list.filter((c) => c.subcategory === filters.sub)
  }
  if (filters.sort === 'asc') list = list.filter((p) => p.mrp != null).sort((a, b) => a.mrp - b.mrp)
  else if (filters.sort === 'desc') list = list.sort((a, b) => (b.mrp || 0) - (a.mrp || 0))
  return list
}

/** Ink finder: type your printer model, get the right inks. */
export function findInkForModel(query) {
  const q = (query || '').toLowerCase().trim()
  if (!q) return []
  const matches = []
  for (const c of visibleConsumables) {
    const fits = (c.fits || []).join(',').toLowerCase()
    if (fits && (fits.includes(q) || q.includes(c.id.replace('gi', 'gi-')))) {
      matches.push(c)
    }
  }
  // also match by model name like "g3730"
  const byModel = visibleConsumables.filter((c) => (c.fits || []).some((f) => f.toLowerCase() === q))
  const merged = [...matches, ...byModel]
  return [...new Map(merged.map((c) => [c.id, c])).values()]
}
