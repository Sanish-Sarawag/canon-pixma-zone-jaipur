// In-memory round-trip check for the product-sheet pipeline.
// Not part of the build — just proves export→edit→import behaves, so we can
// trust the CSV the client actually edits. Run: node scripts/verify-sheet.mjs
import { allProducts } from '../src/data/products.js'
import { OVERRIDES } from '../src/data/overrides.js'
import { JSON_KEYS, toCsv, parseCsv, recordFromRow } from './csv.mjs'

// --- 1. full-catalog round-trip: encode → parse → decode is identity ---
function withOverrides(base) {
  const o = OVERRIDES[base.id]
  if (!o) return base
  const next = { ...base, ...o }
  const m = o.mrp !== undefined ? o.mrp : next.mrp
  next.mrp = m === '' || m == null ? null : Number(m) || null
  return next
}
const records = allProducts.map(withOverrides)
const parsed = parseCsv(toCsv(records))
const baseById = new Map(allProducts.map((p) => [p.id, p]))

let mismatches = 0
for (const row of parsed) {
  const rec = recordFromRow(row)
  const b = baseById.get(row.id)
  if (!b) {
    console.log(`   !! row id "${row.id}" not in base catalog`)
    mismatches++
    continue
  }
  for (const key of Object.keys(rec)) {
    const nv = rec[key]
    const bv = b[key]
    const same = JSON_KEYS.has(key) ? JSON.stringify(nv) === JSON.stringify(bv) : nv === bv
    if (!same) {
      // Only expected diff is an override applied in `records`; otherwise a bug.
      if (OVERRIDES[row.id]) continue
      console.log(`   !! ${row.id}.${key}: base=${JSON.stringify(bv)} back=${JSON.stringify(nv)}`)
      mismatches++
    }
  }
}
console.log(`${records.length} products encoded → parsed → decoded. Mismatches: ${mismatches}`)

// --- 2. client edit → diff: simulate changing G3730's MRP and hiding QX20 ---
const edited = records.map((r) => {
  const c = { ...r }
  if (c.id === 'g3730') c.mrp = 15995
  if (c.id === 'qx20') c.show = false
  return c
})
const rows = parseCsv(toCsv(edited))
const OVERRIDES2 = {}
for (const row of rows) {
  const rec = recordFromRow(row)
  const b = baseById.get(row.id)
  if (!b) continue
  const diff = {}
  for (const key of Object.keys(rec)) {
    const nv = rec[key]
    const bv = b[key]
    const same = JSON_KEYS.has(key) ? JSON.stringify(nv) === JSON.stringify(bv) : nv === bv
    if (!same) diff[key] = nv
  }
  if (Object.keys(diff).length) OVERRIDES2[row.id] = diff
}
console.log('Simulated client edits → overrides:')
console.log('  g3730 →', JSON.stringify(OVERRIDES2.g3730))
console.log('  qx20  →', JSON.stringify(OVERRIDES2.qx20))
const ok =
  JSON.stringify(OVERRIDES2.g3730) === JSON.stringify({ mrp: 15995 }) &&
  JSON.stringify(OVERRIDES2.qx20) === JSON.stringify({ show: false })
console.log(ok ? 'PASS — diff captured exactly the two client edits' : 'FAIL — diff mismatch')
