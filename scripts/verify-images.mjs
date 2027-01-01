// Step 4 (re-runnable): assert every allProducts id has a PRODUCT_IMAGES key
// AND the target file exists on disk. Prints "photos vs fallback" counts.
// Usage: node scripts/verify-images.mjs
import { existsSync } from 'node:fs'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'

const ROOT = process.cwd()
const { allProducts } = await import(pathToFileURL(join(ROOT, 'src/data/products.js')).href)
const { PRODUCT_IMAGES } = await import(pathToFileURL(join(ROOT, 'src/data/product-images.js')).href)

let withPhoto = 0
const missing = []
const spaceNames = []
for (const p of allProducts) {
  const v = PRODUCT_IMAGES[p.id]
  if (v && existsSync(join(ROOT, 'public', v.replace(/^\//, '')))) withPhoto++
  else missing.push(p.id + (v ? ` -> ${v}` : ' (no key)'))
  if (v && /\s/.test(v)) spaceNames.push(v)
}

// how many are REAL photos vs GENERATED catalogue renders? Real Canon photos
// live in folders 06/08/07/09/10/12 (stocked) — count by prefix so we can
// report "re-used real photo" vs "generated".
const realReused = Object.entries(PRODUCT_IMAGES).filter(
  ([, v]) => /\/(06-|08-|07-)/.test(v)
).length

console.log(`products: ${allProducts.length}`)
console.log(`with a resolvable image: ${withPhoto}`)
console.log(`still on SVG fallback:  ${allProducts.length - withPhoto}`)
console.log(`re-mapped to real 06/07/08 photos (plotters/scanners/copiers): ${realReused}`)
if (missing.length) console.log(`\nMISSING FILE / NO KEY:\n${missing.join('\n')}`)
if (spaceNames.length) console.log(`\nNAMES WITH SPACES (should be none):\n${[...new Set(spaceNames)].join('\n')}`)
console.log(missing.length === 0 ? '\n✓ every product resolves to a file on disk' : `\n✗ ${missing.length} unresolved`)
process.exit(missing.length ? 1 : 0)
