// ============================================================================
// scripts/catalogue-render.mjs — clean product-catalogue PNG renderer (pure
// Node, no dependencies). Used by scripts/fill-images.mjs for the ~15–40 gaps
// that have no real Canon photo on disk (toner variants, PFI plotter inks,
// colour-ink bottle sets, the 8-colour CLI-65 pack, MC-G07, RP-108, G3X30).
//
// Each image: 800×800, transparent background, a soft contact shadow, ONE
// object, Canon CMYK colours, and the model code on a small label — so it
// reads as a catalogue product render, NOT the single-stroke SVG art.
// ============================================================================
import zlib from 'node:zlib'

// ---- minimal dependency-free PNG encoder (RGBA, 8-bit) ----
const CRC_TABLE = (() => {
  const t = new Int32Array(256)
  for (let n = 0; n < 256; n++) {
    let c = n
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
    t[n] = c
  }
  return t
})()
const crc32 = (buf) => {
  let c = 0xffffffff
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return (c ^ 0xffffffff) >>> 0
}
const chunk = (type, data) => {
  const len = Buffer.alloc(4)
  len.writeUInt32BE(data.length)
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data])
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(td))
  return Buffer.concat([len, td, crc])
}
function encodePNG(rgba, w, h) {
  const sig = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(w, 0)
  ihdr.writeUInt32BE(h, 4)
  ihdr[8] = 8
  ihdr[9] = 6 // RGBA
  const raw = Buffer.alloc((w * 4 + 1) * h)
  for (let y = 0; y < h; y++) {
    const rs = y * (w * 4 + 1)
    raw[rs] = 0
    rgba.copy(raw, rs + 1, y * w * 4, (y + 1) * w * 4)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  return Buffer.concat([sig, chunk('IHDR', ihdr), chunk('IDAT', idat), chunk('IEND', Buffer.alloc(0))])
}

const SS = 2
const D = 800 // device design space (square); output is D×D, supersampled ×SS
const hexc = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]
const INK = {
  cyan: hexc('#00b8e1'),
  magenta: hexc('#ee0084'),
  yellow: hexc('#ffd400'),
  black: hexc('#232326'),
  white: hexc('#f5f4f1'),
  white2: hexc('#e9e8e4'),
  grey: hexc('#5b5f66'),
  greyL: hexc('#c7c9cf'),
  shadow: [38, 42, 52],
}
class C2 {
  constructor() {
    this.N = D * SS
    this.px = Buffer.alloc(this.N * this.N * 4)
  }
  set(x, y, col, a = 255) {
    if (x < 0 || y < 0 || x >= this.N || y >= this.N) return
    const i = (y * this.N + x) * 4
    this.px[i] = col[0]
    this.px[i + 1] = col[1]
    this.px[i + 2] = col[2]
    this.px[i + 3] = a
  }
  rect(x0, y0, x1, y1, col, a = 255) {
    const X0 = Math.floor(x0 * SS),
      X1 = Math.ceil(x1 * SS),
      Y0 = Math.floor(y0 * SS),
      Y1 = Math.ceil(y1 * SS)
    for (let y = Y0; y < Y1; y++) for (let x = X0; x < X1; x++) this.set(x, y, col, a)
  }
  rrect(x0, y0, x1, y1, r, col, a = 255) {
    this.rect(x0 + r, y0, x1 - r, y1, col, a)
    this.rect(x0, y0 + r, x0 + r, y1 - r, col, a)
    this.rect(x1 - r, y0 + r, x1, y1 - r, col, a)
    this.disc(x0 + r, y0 + r, r, col, a)
    this.disc(x1 - r, y0 + r, r, col, a)
    this.disc(x0 + r, y1 - r, r, col, a)
    this.disc(x1 - r, y1 - r, r, col, a)
  }
  disc(cx, cy, r, col, a = 255) {
    const X0 = Math.floor((cx - r) * SS),
      X1 = Math.ceil((cx + r) * SS)
    const Y0 = Math.floor((cy - r) * SS),
      Y1 = Math.ceil((cy + r) * SS)
    const r2 = r * r
    for (let y = Y0; y < Y1; y++)
      for (let x = X0; x < X1; x++) {
        const dx = x / SS - cx,
          dy = y / SS - cy
        if (dx * dx + dy * dy <= r2) this.set(x, y, col, a)
      }
  }
  ellipse(cx, cy, rx, ry, col, a = 255) {
    const X0 = Math.floor((cx - rx) * SS),
      X1 = Math.ceil((cx + rx) * SS)
    const Y0 = Math.floor((cy - ry) * SS),
      Y1 = Math.ceil((cy + ry) * SS)
    for (let y = Y0; y < Y1; y++)
      for (let x = X0; x < X1; x++) {
        const dx = (x / SS - cx) / rx,
          dy = (y / SS - cy) / ry
        if (dx * dx + dy * dy <= 1) this.set(x, y, col, a)
      }
  }
  shadow(cx, cy, rx, ry) {
    this.ellipse(cx, cy, rx, ry, INK.shadow, 26)
    this.ellipse(cx, cy, rx * 0.78, ry * 0.78, INK.shadow, 40)
    this.ellipse(cx, cy, rx * 0.52, ry * 0.52, INK.shadow, 60)
  }
  out() {
    const o = Buffer.alloc(D * D * 4)
    for (let y = 0; y < D; y++)
      for (let x = 0; x < D; x++) {
        let r = 0,
          g = 0,
          b = 0,
          acc = 0
        for (let sy = 0; sy < SS; sy++)
          for (let sx = 0; sx < SS; sx++) {
            const i = ((y * SS + sy) * this.N + (x * SS + sx)) * 4
            const a = this.px[i + 3] / 255
            r += this.px[i] * a
            g += this.px[i + 1] * a
            b += this.px[i + 2] * a
            acc += a
          }
        const oidx = (y * D + x) * 4
        if (acc > 0) {
          o[oidx] = Math.round(r / acc)
          o[oidx + 1] = Math.round(g / acc)
          o[oidx + 2] = Math.round(b / acc)
          o[oidx + 3] = Math.round((acc / (SS * SS)) * 255)
        }
      }
    return o
  }
}

// ---- tiny 5×7 block font (bit 4 = left column) ----
const FONT = {
  '0': [7, 5, 5, 5, 5, 5, 7],
  '1': [4, 6, 4, 4, 4, 4, 7],
  '2': [7, 1, 2, 4, 8, 8, 7],
  '3': [7, 1, 4, 1, 1, 1, 7],
  '4': [8, 10, 10, 31, 8, 8, 8],
  '5': [15, 9, 7, 1, 1, 1, 7],
  '6': [3, 5, 9, 15, 9, 9, 7],
  '7': [7, 1, 2, 4, 4, 4, 4],
  '8': [7, 9, 9, 7, 9, 9, 7],
  '9': [7, 9, 9, 15, 1, 2, 6],
  A: [4, 9, 9, 15, 9, 9, 9],
  B: [14, 9, 9, 14, 9, 9, 14],
  C: [7, 9, 5, 5, 5, 9, 7],
  D: [14, 9, 9, 9, 9, 9, 14],
  E: [15, 9, 7, 9, 9, 9, 15],
  F: [15, 9, 7, 4, 4, 4, 4],
  G: [7, 9, 5, 11, 5, 9, 7],
  H: [9, 9, 9, 15, 9, 9, 9],
  I: [7, 4, 4, 4, 4, 4, 7],
  J: [7, 2, 2, 2, 2, 2, 6],
  K: [9, 9, 10, 12, 10, 9, 9],
  L: [9, 9, 9, 9, 9, 9, 15],
  M: [9, 11, 15, 15, 9, 9, 9],
  N: [9, 11, 13, 9, 9, 9, 9],
  O: [7, 9, 9, 9, 9, 9, 7],
  P: [14, 9, 9, 14, 4, 4, 4],
  Q: [7, 9, 9, 9, 11, 9, 5],
  R: [14, 9, 9, 14, 10, 9, 9],
  S: [7, 9, 5, 2, 1, 9, 7],
  T: [15, 4, 4, 4, 4, 4, 4],
  U: [9, 9, 9, 9, 9, 9, 7],
  V: [9, 9, 9, 9, 9, 10, 4],
  W: [9, 9, 9, 15, 15, 11, 9],
  X: [9, 9, 10, 12, 10, 9, 9],
  Y: [9, 9, 10, 12, 4, 4, 4],
  Z: [15, 1, 2, 4, 8, 10, 15],
  '-': [0, 0, 0, 7, 0, 0, 0],
  '.': [0, 0, 0, 0, 0, 0, 4],
  ' ': [0, 0, 0, 0, 0, 0, 0],
}
function label(c, cx, cy, text, size, bg = INK.white, fg = INK.black) {
  const adv = 6,
    H = 7
  const totalW = Math.max(1, text.length) * adv * size - size
  c.rrect(cx - totalW / 2 - size, cy - (H / 2) * size - size * 0.4, cx + totalW / 2 + size, cy + (H / 2) * size + size * 0.4, size * 0.8, bg, 255)
  const gx = cx - totalW / 2
  const gyTop = cy - (H / 2) * size
  for (let i = 0; i < text.length; i++) {
    const g7 = FONT[text[i].toUpperCase()] || FONT[' ']
    const ox = gx + i * adv * size
    for (let r = 0; r < 7; r++)
      for (let k = 0; k < 5; k++)
        if ((g7[r] >> (4 - k)) & 1) c.rect(ox + k * size, gyTop + r * size, ox + (k + 1) * size, gyTop + (r + 1) * size, fg, 255)
  }
}

// ---- renderers (device coords in a 0..800 space, centred at x=400) ----
function renderBottle(c, o) {
  const cmy = o.cmy
  const cap = cmy ? INK.grey : INK.black
  c.shadow(400, 640, 190, 34)
  c.rrect(330, 300, 470, 560, 40, INK.white)
  c.rrect(348, 232, 452, 300, 20, cap)
  c.rect(360, 300, 440, 332, INK.greyL)
  if (cmy) {
    c.rrect(352, 372, 448, 520, 20, INK.white2)
    c.rect(352, 372, 384, 520, INK.cyan)
    c.rect(384, 372, 416, 520, INK.magenta)
    c.rect(416, 372, 448, 520, INK.yellow)
  } else {
    c.rrect(352, 372, 448, 528, 20, INK.black)
    c.rect(360, 470, 440, 520, INK.grey)
  }
  label(c, 400, 345, o.label, 7)
}
function renderCartridge(c, o) {
  const isColour = /colour|cyan|magenta/i.test(o.col)
  c.shadow(400, 632, 180, 30)
  c.rrect(320, 300, 480, 560, 34, INK.white)
  c.rrect(320, 300, 480, 360, 34, isColour ? INK.greyL : INK.grey)
  if (isColour) {
    c.rect(336, 320, 372, 344, INK.cyan)
    c.rect(372, 320, 408, 344, INK.magenta)
    c.rect(408, 320, 444, 344, INK.yellow)
  }
  c.rrect(352, 540, 448, 596, 20, isColour ? INK.black : INK.grey)
  c.rect(360, 566, 440, 584, INK.greyL)
  label(c, 400, 470, o.label, 8)
}
function renderToner(c, o) {
  const cmy = o.cmy
  c.shadow(400, 636, 170, 28)
  c.rrect(336, 280, 464, 600, 40, cmy ? INK.greyL : [46, 48, 54])
  c.rrect(336, 280, 464, 320, 40, INK.white)
  if (cmy) {
    c.rect(356, 340, 388, 400, INK.cyan)
    c.rect(388, 340, 420, 400, INK.magenta)
    c.rect(420, 340, 452, 400, INK.yellow)
  }
  label(c, 400, 452, o.label, 9)
}
function renderPFI(c, o) {
  c.shadow(400, 600, 210, 34)
  c.rrect(250, 350, 550, 560, 30, [38, 40, 46])
  c.rect(250, 350, 550, 380, INK.white)
  const caps = [INK.cyan, INK.magenta, INK.yellow, INK.black]
  const w = 300 / caps.length
  caps.forEach((col, i) => c.rect(250 + i * w, 400, 250 + (i + 1) * w, 540, col))
  label(c, 400, 470, o.label, 8)
}
function renderMaintenance(c, o) {
  c.shadow(400, 620, 150, 26)
  c.rrect(344, 320, 456, 580, 34, [44, 46, 52])
  c.rect(344, 320, 456, 356, INK.white)
  c.ellipse(400, 560, 66, 20, INK.grey)
  label(c, 400, 452, o.label, 8)
}
function renderPaperPack(c) {
  c.shadow(400, 600, 190, 32)
  for (let i = 0; i < 4; i++) c.rrect(300 + i * 10, 330 + i * 14, 500 - i * 10, 540, 12, INK.white, 255)
  c.rrect(300, 330, 500, 540, 12, INK.white)
  c.rect(300, 430, 360, 470, INK.cyan)
  c.rect(360, 430, 420, 470, INK.magenta)
  c.rect(420, 430, 480, 470, INK.yellow)
  c.rect(480, 430, 500, 470, INK.black)
  label(c, 400, 380, 'RP-108', 8)
}
function renderPrinter(c, o) {
  c.shadow(400, 636, 200, 34)
  c.rrect(270, 380, 530, 600, 26, INK.white)
  c.rrect(300, 320, 500, 384, 20, INK.white2)
  c.rect(320, 404, 480, 452, INK.grey)
  c.disc(340, 428, 12, INK.cyan)
  c.disc(368, 428, 12, INK.magenta)
  c.disc(396, 428, 12, INK.yellow)
  c.rect(410, 520, 470, 560, INK.white2)
  label(c, 400, 596, o.label || 'PIXMA', 7)
}
function renderGenericMachine(c, o) {
  c.shadow(400, 630, 200, 34)
  c.rrect(280, 340, 520, 600, 28, INK.white)
  c.rect(280, 340, 520, 400, INK.greyL)
  label(c, 400, 470, o.label || '', 8)
}

const BRAND = /(imagePROGRAF|imageRUNNER|imageFORCE|SELPHY|MAXIFY|PIXMA|Canon)\s*/i

// Given a product with no real photo, return { folder, file, buffer } for a
// clean catalogue PNG. (Folders match scripts/photo-match.mjs's FOLDER map.)
export function cataloguePlan(p) {
  const m = (p.model || p.id).toUpperCase().replace(BRAND, '').trim().replace(/[\s/]+/g, '-')
  const label = (p.model || p.id).toUpperCase()
  const col = p.color || ''
  let plan
  if (p.kind === 'machine' && p.category === 'ink-tank')
    plan = { folder: '01-PIXMA-ink-tank-printers', file: `PIXMA-${m}.png`, render: (c) => renderPrinter(c, { label }) }
  else
    switch (p.subcategory) {
      case 'ink-bottle': {
        const cmy = /cyan|magenta|yellow/i.test(col) && !/^black$/i.test(col)
        plan = { folder: '09-Ink-bottles', file: `${m}-Set.png`, render: (c) => renderBottle(c, { label, cmy }) }
        break
      }
      case 'ink-cartridge': {
        let slug
        if (/8 colours/i.test(col)) slug = '8COLOURS'
        else if (/cyan/i.test(col) || /magenta/i.test(col) || /colour|color/i.test(col)) slug = 'CMY'
        else slug = (col || 'Colour').replace(/[^a-z]/gi, '').toUpperCase() || 'COLOUR'
        plan = { folder: '10-Ink-cartridges', file: `${m}-${slug}.png`, render: (c) => renderCartridge(c, { label, col }) }
        break
      }
      case 'toner': {
        const cmy = /cyan|magenta|colour|color/i.test(col)
        plan = { folder: '11-Laser-toner', file: `${m}${cmy ? '-CMY' : ''}.png`, render: (c) => renderToner(c, { label, cmy }) }
        break
      }
      case 'plotter-ink':
        plan = { folder: '13-Plotter-inks', file: `${m}.png`, render: (c) => renderPFI(c, { label }) }
        break
      case 'maintenance':
        plan = { folder: '12-Print-heads-maintenance-and-photo-paper', file: `${m}.png`, render: (c) => renderMaintenance(c, { label }) }
        break
      case 'paper':
        plan = { folder: '12-Print-heads-maintenance-and-photo-paper', file: 'RP-108.png', render: (c) => renderPaperPack(c) }
        break
      default:
        plan = { folder: '07-Photocopiers-multifunction-devices', file: `${m}.png`, render: (c) => renderGenericMachine(c, { label }) }
    }
  const c = new C2()
  plan.render(c)
  return { folder: plan.folder, file: plan.file, buffer: encodePNG(c.out(), D, D) }
}
