// ============================================================================
// `npm run export-sheet`  →  writes products.csv at the repo root.
// ----------------------------------------------------------------------------
// This is the client's product sheet. It is the *current live* catalog: base
// products with their overrides applied (their own price/flag edits).
//
// Workflow:
//   1. npm run export-sheet            → products.csv
//   2. open products.csv (Excel / Google Sheets), edit any column
//   3. send the edited CSV back
//   4. npm run import-sheet            → regenerates src/data/overrides.js
//
// Columns the client normally touches: mrp, show, bestSeller, stock, short,
// features, specs, images, fits. (Empty MRP → "Get price on WhatsApp".)
// ============================================================================
import { writeFileSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import { allProducts } from '../src/data/products.js'
import { OVERRIDES } from '../src/data/overrides.js'
import { toCsv } from './csv.mjs'

// Mirrors the merge in src/data/registry.js so the sheet shows live truth.
function withOverrides(base) {
  const o = OVERRIDES[base.id]
  if (!o) return base
  const next = { ...base, ...o }
  const m = o.mrp !== undefined ? o.mrp : next.mrp
  next.mrp = m === '' || m == null ? null : Number(m) || null
  return next
}

const records = allProducts.map(withOverrides)
const out = fileURLToPath(new URL('../products.csv', import.meta.url))
writeFileSync(out, toCsv(records), 'utf8')

console.log(`Wrote ${records.length} products → products.csv`)
console.log('Edit it, then run:  npm run import-sheet')
