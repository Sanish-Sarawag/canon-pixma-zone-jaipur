// ============================================================================
// PRODUCT STORYLINES — one NEW claim line per machine category / consumable
// subcategory, for the product page's "Take a closer look" band (brief §4:
// "one idea per screen"; §7: don't re-print the short the visitor just read).
//
// Every line is built from feature vocabulary the products ALREADY carry
// ("ink tank system", "low cost per page", "prints up to A3", "high speed",
// "large format", "document scan", …) — no invented numbers or claims.
// ============================================================================

// key = p.category (machines)
export const MACHINE_STORIES = {
  'ink-tank': 'Refill once, print for years — the built-in ink tanks keep the cost per page low.',
  cartridge: 'Small, simple and low-cost for everyday printing.',
  photo: 'Borderless photo quality, up to A3 — made for pictures, not just documents.',
  maxify: 'Office-speed ink tank that holds its own at volume.',
  'laser-mono': 'Fast, laser-sharp black-and-white at a low running cost.',
  'laser-colour': 'Colour laser at office pace — print, scan and copy.',
  plotter: 'Large-format output, draft to final, for architecture and design.',
  photocopier: 'Copy, print and scan in one compact workgroup device.',
  scanner: 'Document and cheque scanning at speed, network-ready.',
}

// key = p.subcategory (consumables)
export const CONSUMABLE_STORIES = {
  'ink-bottle': 'One bottle, thousands of pages — low cost per page, made for your printer.',
  'ink-cartridge': 'The genuine Canon cartridge, matched to your printer’s page yield.',
  toner: 'Sealed laser toner for laser-sharp pages, at the listed MRP.',
  'print-head': 'A fresh, genuine print head — sharp pages again, no rebuild.',
  maintenance: 'Keeps the ink flowing and the printer running clean.',
  paper: 'Ready-to-use photo paper, matched to the machine it fits.',
  'plotter-ink': 'PFI plotter ink for wide-format output quality.',
}

/** The new claim line for a product (category for machines, subcategory for
 *  consumables). Returns '' if there's no entry, so the caller can fall back
 *  to the product's own short. */
export function storyFor(p) {
  if (!p) return ''
  if (p.kind === 'consumable') return CONSUMABLE_STORIES[p.subcategory] || ''
  return MACHINE_STORIES[p.category] || ''
}
