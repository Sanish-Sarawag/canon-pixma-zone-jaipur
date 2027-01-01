// ============================================================================
// scripts/launch-check.mjs  (runs as part of `npm run build`)
// ----------------------------------------------------------------------------
// Build-time guard (brief §9 "seen working in test" + §2 "no unverified
// claims"). It does two things, both LOUD warnings (never a hard fail — the
// site must still build so the client can review it):
//
//   1. Analytics: read window.CPZ_CONFIG from index.html. If the GA id is the
//      placeholder (or empty), print a warning that names the exact launch
//      checklist box it blocks. (A real id → no warning.)
//   2. Unverified claims: grep src/ for remaining "PENDING CLIENT" markers and
//      list each one (site.js timings/email, draft FAQ answers, …). These are
//      the values that still need the client before launch.
//
// Exits 0 in both cases (warnings only) so `npm run build` stays green.
// ============================================================================
import { readFileSync, readdirSync, statSync } from 'node:fs'
import { join } from 'node:path'

const ROOT = process.cwd()
const WARN = (msg) => console.warn(`\n[LAUNCH-CHECK] ${msg}\n`)

// ---- 1. analytics placeholder guard ----
const html = readFileSync(join(ROOT, 'index.html'), 'utf8')
const cfgM = html.match(/CPZ_CONFIG\s*=\s*\{([\s\S]*?)\}/)
const gaM = html.match(/gaId:\s*'([^']*)'/)
const pxM = html.match(/pixelId:\s*'([^']*)'/)
const gaId = gaM ? gaM[1] : ''
const pixelId = pxM ? pxM[1] : ''

const problems = []
if (gaId === '' || /X{3,}/.test(gaId) || gaId.length <= 4)
  problems.push(
    `GA4 (analytics) — gaId is ${gaId ? JSON.stringify(gaId) : 'empty'}, not a real measurement id. ` +
      `This blocks the brief §9 "GA4 + Meta Pixel seen working in test" box. ` +
      `Set window.CPZ_CONFIG.gaId in index.html to the client's G-… id.`
  )
if (pixelId === '' || /^0+$/.test(pixelId))
  problems.push(
    `Meta Pixel (analytics) — pixelId is ${pixelId ? JSON.stringify(pixelId) : 'empty'}/all-zeros, not a real Pixel. ` +
      `Same §9 analytics box. Set window.CPZ_CONFIG.pixelId in index.html to the client's Pixel id.`
  )
if (problems.length) WARN(problems.join('\n'))
else console.log(`✓ analytics ids present (gaId=${gaId}, pixelId=${pixelId ? 'set' : 'empty'}) — no placeholder warning.`)

// ---- 2. remaining PENDING CLIENT markers ----
function walk(dir, out = []) {
  for (const f of readdirSync(dir)) {
    const full = join(dir, f)
    if (statSync(full).isDirectory()) walk(full, out)
    else if (/\.(js|jsx|html)$/.test(f)) out.push(full)
  }
  return out
}
const pending = []
for (const file of walk(join(ROOT, 'src'))) {
  const lines = readFileSync(file, 'utf8').split('\n')
  lines.forEach((line, i) => {
    if (/PENDING CLIENT/.test(line)) pending.push(`${file.replace(ROOT + '/', '')}:${i + 1}: ${line.trim()}`)
  })
}
if (pending.length) {
  WARN(
    `${pending.length} "PENDING CLIENT" value(s) still unconfirmed (brief §2 "no unverified claims" box):\n` +
      pending.map((l) => `   • ${l}`).join('\n') +
      `\n   Resolve each with the client (or mark confirmed in site.js) before launch.`
  )
} else {
  console.log('✓ no "PENDING CLIENT" markers remain in src/.')
}
