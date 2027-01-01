// ============================================================================
// scripts/photo-match.mjs — SHARED photo matcher (one source of truth)
// ----------------------------------------------------------------------------
// Used by BOTH scripts/fill-images.mjs and scripts/map-photos.mjs so a future
// re-run covers plotters (built as `plot-${model}`) and K() consumables that a
// naive line-parse misses.
//
//   • FOLDER       — category/subcategory → public subfolder
//   • normalizeModel(p) — the model code, Canon-prefixed/brand stripped,
//                         spaces + "/" → "-", uppercase. "GI-71"→"GI-71".
//   • OVERRIDES    — id → [folder, file] for the products whose file name is
//                         NOT a clean transform of the model (long plotWAVE
//                         "…with-Scanner-Express" names, the shared C331/C521
//                         image, per-ink "Pigment-black" files, etc.).
//   • matchFor(p, diskIndex) — returns a `/Canon-…` path for an EXISTING real
//                         photo, or null (caller then generates a catalogue
//                         render). diskIndex: Map<folder, Set<fileName>>.
// ============================================================================
import { readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

export const PUB_DIR = 'Canon-Product-Images-217'

// category → public subfolder (machines) ; subcategory → subfolder (consumables)
export const FOLDER = {
  // machines
  'ink-tank': '01-PIXMA-ink-tank-printers',
  cartridge: '02-PIXMA-cartridge-photo-A3-printers',
  photo: '02-PIXMA-cartridge-photo-A3-printers',
  maxify: '03-MAXIFY-business-printers',
  'laser-mono': '04-imageCLASS-monochrome-laser',
  'laser-colour': '05-imageCLASS-colour-laser',
  plotter: '06-Plotters-large-format-printers',
  photocopier: '07-Photocopiers-multifunction-devices',
  scanner: '08-Scanners-scanner-accessories',
  // consumables
  'ink-bottle': '09-Ink-bottles',
  'ink-cartridge': '10-Ink-cartridges',
  toner: '11-Laser-toner',
  'print-head': '12-Print-heads-maintenance-and-photo-paper',
  maintenance: '12-Print-heads-maintenance-and-photo-paper',
  paper: '12-Print-heads-maintenance-and-photo-paper',
  'plotter-ink': '13-Plotter-inks',
}

// The model code as a filename stem: strip brand words, spaces + "/" → "-".
export function normalizeModel(p) {
  const BRAND = /(imagePROGRAF|imageRUNNER|imageFORCE|SELPHY|MAXIFY|PIXMA|Canon)\s*/i
  return (p.model || p.id).toUpperCase().replace(BRAND, '').trim().replace(/[\s/]+/g, '-')
}

// Manual overrides — file names that a normalizer alone won't reach. Verified
// against the files present in public/. (Photocopier machine ids use hyphens.)
export const OVERRIDES = {
  // plotters (30) — folder 06 is fully stocked
  'plot-tc-21': ['06-Plotters-large-format-printers', 'imagePROGRAF-TC-21.png'],
  'plot-tc-21m': ['06-Plotters-large-format-printers', 'imagePROGRAF-TC-21M.png'],
  'plot-tm-5500': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5500.png'],
  'plot-tm-5510': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5510.png'],
  'plot-tm-5510m': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5510M.png'],
  'plot-tm-5600': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5600.png'],
  'plot-tm-5610': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5610.png'],
  'plot-tm-5610m': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5610M.png'],
  'plot-tm-5615': ['06-Plotters-large-format-printers', 'imagePROGRAF-TM-5615.png'],
  'plot-tx-5220': ['06-Plotters-large-format-printers', 'imagePROGRAF-TX-5220.png'],
  'plot-tx-5320': ['06-Plotters-large-format-printers', 'imagePROGRAF-TX-5320.png'],
  'plot-tx-5320-mfp-z36': ['06-Plotters-large-format-printers', 'imagePROGRAF-TX-5320-MFP-Z36.png'],
  'plot-tx-5420': ['06-Plotters-large-format-printers', 'imagePROGRAF-TX-5420.png'],
  'plot-tx-5420-mfp-z36': ['06-Plotters-large-format-printers', 'imagePROGRAF-TX-5420-MFP-Z36.png'],
  'plot-tz-5320': ['06-Plotters-large-format-printers', 'imagePROGRAF-TZ-5320.png'],
  'plot-tz-5320-mfp-z36': ['06-Plotters-large-format-printers', 'imagePROGRAF-TZ-5320-MFP-Z36.png'],
  'plot-gp-520': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-520.png'],
  'plot-gp-540': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-540.png'],
  'plot-gp-5200': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-5200.png'],
  'plot-gp-5300': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-5300.png'],
  'plot-gp-526s': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-526S.png'],
  'plot-gp-546s': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-546S.png'],
  'plot-gp-566s': ['06-Plotters-large-format-printers', 'imagePROGRAF-GP-566S.png'],
  'plot-pro-526': ['06-Plotters-large-format-printers', 'imagePROGRAF-PRO-526.png'],
  'plot-pro-546': ['06-Plotters-large-format-printers', 'imagePROGRAF-PRO-546.png'],
  'plot-pro-566': ['06-Plotters-large-format-printers', 'imagePROGRAF-PRO-566.png'],
  'plot-plotwave-t30-35': ['06-Plotters-large-format-printers', 'plotWAVE-T30-35-printer-with-Scanner-Express-IV-scanning-unit.png'],
  'plot-plotwave-t50-55': ['06-Plotters-large-format-printers', 'plotWAVE-T50-55-printer-with-Scanner-Express-IV-scanning-unit.png'],
  'plot-plotwave-t75': ['06-Plotters-large-format-printers', 'plotWAVE-T75-printer-with-Scanner-Express-IV-scanning-unit.png'],
  'plot-colorwave-t65': ['06-Plotters-large-format-printers', 'colorWAVE-T65-printer-with-Scanner-Express-IV-scanning-unit.png'],
  // scanners (3)
  cr120: ['08-Scanners-scanner-accessories', 'CR-120-CR-120UV.png'],
  cr190i2: ['08-Scanners-scanner-accessories', 'CR-190i-II-CR-190i-II-UV.png'],
  fbsu102: ['08-Scanners-scanner-accessories', 'Flatbed-Scanner-Unit-102.png'],
  // photocopiers (3) — C331 & C521 share one Canon cut-out
  'iradx-c3900': ['07-Photocopiers-multifunction-devices', 'imageRUNNER-ADVANCE-DX-C3900-Series.png'],
  'ifc-c331': ['07-Photocopiers-multifunction-devices', 'imageFORCE-C331-and-imageFORCE-C521.png'],
  'ifc-c521': ['07-Photocopiers-multifunction-devices', 'imageFORCE-C331-and-imageFORCE-C521.png'],
  // ink-bottle BLACK variants (6) — the folders keep per-ink "Pigment-black"
  'gi71-bk': ['09-Ink-bottles', 'GI-71-Pigment-black.png'],
  'gi71s-bk': ['09-Ink-bottles', 'GI-71S-Pigment-black.png'],
  'gi790-bk': ['09-Ink-bottles', 'GI-790-Pigment-black.png'],
  'gi70-bk': ['09-Ink-bottles', 'GI-70-Pigment-black.png'],
  'gi75-bk': ['09-Ink-bottles', 'GI-75-Pigment-black.png'],
  'gi76-bk': ['09-Ink-bottles', 'GI-76-Pigment-black.png'],
  // ink cartridges (16)
  pg47: ['10-Ink-cartridges', 'PG-47-Pigment-black.png'],
  cl57s: ['10-Ink-cartridges', 'CL-57-Colour.png'],
  cl57: ['10-Ink-cartridges', 'CL-57-Colour.png'],
  pg745xl: ['10-Ink-cartridges', 'PG-745XL-Pigment-black.png'],
  cl746: ['10-Ink-cartridges', 'CL-746-Colour.png'],
  cl746xl: ['10-Ink-cartridges', 'CL-746XL-Colour.png'],
  cl741: ['10-Ink-cartridges', 'CL-741-Colour.png'],
  cl741xl: ['10-Ink-cartridges', 'CL-741-Colour.png'],
  pgi750: ['10-Ink-cartridges', 'PGI-750-Pigment-black.png'],
  pgi750xl: ['10-Ink-cartridges', 'PGI-750XL-Pigment-black.png'],
  pgi755: ['10-Ink-cartridges', 'PGI-755-Pigment-black.png'],
  pgi35: ['10-Ink-cartridges', 'PGI-35-Pigment-black.png'],
  cli36: ['10-Ink-cartridges', 'CLI-36-Colour.png'],
  cli65: ['10-Ink-cartridges', 'CLI-65-Black.png'],
  pgi2700cm: ['10-Ink-cartridges', 'PGI-2700-Cyan.png'],
  'pgi2700xl-cmy': ['10-Ink-cartridges', 'PGI-2700XL-Cyan.png'],
  // toner (2 that exist on disk)
  t071: ['11-Laser-toner', '071.png'],
  t071h: ['11-Laser-toner', '071H.png'],
  // print heads (7)
  bh7: ['12-Print-heads-maintenance-and-photo-paper', 'BH-7.png'],
  ch7: ['12-Print-heads-maintenance-and-photo-paper', 'CH-7.png'],
  bh70: ['12-Print-heads-maintenance-and-photo-paper', 'BH-70.png'],
  ch70: ['12-Print-heads-maintenance-and-photo-paper', 'CH-70.png'],
  ch71: ['12-Print-heads-maintenance-and-photo-paper', 'CH-71L.png'],
  bhhg2: ['12-Print-heads-maintenance-and-photo-paper', 'BH-G2.png'],
  chg2: ['12-Print-heads-maintenance-and-photo-paper', 'CH-G2.png'],
  // maintenance (5 of 6 — MC-G07 has no real photo; generated)
  mcg01: ['12-Print-heads-maintenance-and-photo-paper', 'MC-G01.png'],
  mcg02: ['12-Print-heads-maintenance-and-photo-paper', 'MC-G02.png'],
  mcg03: ['12-Print-heads-maintenance-and-photo-paper', 'MC-G03.png'],
  mcg04: ['12-Print-heads-maintenance-and-photo-paper', 'MC-G04.png'],
  mcg05: ['12-Print-heads-maintenance-and-photo-paper', 'MC-G05.png'],
}

// Build a Map<folder, Set<fileName>> of the real photos on disk (folders 06–13).
export function diskIndex(root) {
  const idx = new Map()
  const pub = join(root, 'public', PUB_DIR)
  let dirs
  try {
    dirs = readdirSync(pub)
  } catch {
    return idx
  }
  for (const d of dirs) {
    if (!statSync(join(pub, d)).isDirectory()) continue
    const set = new Set(readdirSync(join(pub, d)))
    idx.set(d, set)
  }
  return idx
}

// Resolve an EXISTING real photo for a product, or null (→ generate).
export function matchFor(p, diskIndex) {
  // 1) manual override (the file must actually exist on disk)
  if (OVERRIDES[p.id]) {
    const [f, fn] = OVERRIDES[p.id]
    if (diskIndex.get(f)?.has(fn)) return `/${PUB_DIR}/${f}/${fn}`
  }
  // 2) general normalizer scan in the product's folder (future-proof: covers
  //    plotters & K() consumables that a line-parse would miss)
  const folder = FOLDER[p.category] || FOLDER[p.subcategory]
  if (folder) {
    const stem = normalizeModel(p).toLowerCase()
    const set = diskIndex.get(folder)
    if (set && stem) {
      for (const fn of set) {
        const s = fn.toLowerCase().replace(/\.(png|webp|jpg|jpeg)$/i, '')
        if (s === stem || s.startsWith(stem + '-') || s.startsWith(stem + '-')) return `/${PUB_DIR}/${folder}/${fn}`
      }
    }
  }
  return null
}
