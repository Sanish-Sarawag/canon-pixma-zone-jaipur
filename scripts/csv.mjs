// ============================================================================
// CSV helpers for the client product sheet.
// ----------------------------------------------------------------------------
// Dependency-free on purpose: `npm run export-sheet` / `import-sheet` must work
// from a clean `npm install` with no added packages.
//
// The client's sheet (products.csv) is a flat table. Complex fields
// (features, specs, images, fits) are stored inside a cell as JSON so a CSV
// cell stays a single value. Booleans are stored as "yes" / "no".
//
// Column order (HEADERS) is the sheet's visible order — keep it stable so the
// client's columns line up across export → edit → import.
// ============================================================================

export const COLUMNS = [
  'id',
  'kind',
  'name',
  'model',
  'category',
  'subcategory',
  'type',
  'family',
  'range',
  'color',
  'yield',
  'short',
  'features',
  'specs',
  'mrp',
  'mrpChecked',
  'images',
  'fits',
  'show',
  'stock',
  'bestSeller',
  'canonPage',
]

export const JSON_KEYS = new Set(['features', 'specs', 'images', 'fits'])
export const BOOL_KEYS = new Set(['show', 'bestSeller'])
// Identity / structural keys that are never a client override.
const SKIP = new Set(['id', 'kind'])

/** A single cell of the sheet, as the client sees it. */
export function encodeCell(key, val) {
  if (val === undefined || val === null) return ''
  if (JSON_KEYS.has(key)) return JSON.stringify(val)
  if (BOOL_KEYS.has(key)) return val ? 'yes' : 'no'
  return String(val)
}

/** The reverse: a cell value back into what the app expects. */
export function decodeCell(key, cell) {
  if (JSON_KEYS.has(key)) return cell === '' ? undefined : JSON.parse(cell)
  if (key === 'mrp') return cell === '' ? null : Number(cell)
  if (BOOL_KEYS.has(key)) return cell === 'yes' ? true : cell === 'no' ? false : undefined
  return cell === '' ? undefined : cell
}

function quote(s) {
  return '"' + String(s).replace(/"/g, '""') + '"'
}

/** Products → full CSV text (header + one row per product). */
export function toCsv(records) {
  const lines = [COLUMNS.map(quote).join(',')]
  for (const p of records) {
    lines.push(COLUMNS.map((c) => quote(encodeCell(c, p[c]))).join(','))
  }
  return lines.join('\r\n') + '\r\n'
}

/**
 * Minimal RFC-4180 reader. Every cell we write is double-quoted with `""`
 * escaping, so this handles the round-trip. Returns an array of row objects
 * keyed by the header column names.
 */
export function parseCsv(text) {
  const raw = []
  let row = []
  let field = ''
  let inQ = false
  for (let i = 0; i < text.length; i++) {
    const ch = text[i]
    if (inQ) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          field += '"'
          i++
        } else inQ = false
      } else field += ch
    } else if (ch === '"') inQ = true
    else if (ch === ',') {
      row.push(field)
      field = ''
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++
      row.push(field)
      field = ''
      raw.push(row)
      row = []
    } else field += ch
  }
  if (field.length || row.length) {
    row.push(field)
    raw.push(row)
  }
  const header = raw[0] || []
  return raw.slice(1).map((r) => {
    const o = {}
    header.forEach((h, i) => {
      o[h] = r[i] ?? ''
    })
    return o
  })
}

/**
 * A row from the sheet, decoded back to app-typed values. Keys the client left
 * blank come back undefined (so the import can diff them against the base).
 */
export function recordFromRow(row) {
  const o = {}
  for (const c of COLUMNS) {
    if (SKIP.has(c)) continue
    const v = decodeCell(c, row[c])
    if (v !== undefined) o[c] = v
  }
  return o
}
