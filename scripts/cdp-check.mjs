/* Real-time CDP check: drives a live Chrome over the DevTools protocol,
   loads the site for real, then reports computed styles + 3D asset state.
   Usage: node scripts/cdp-check.mjs [url] */
import { execSync, spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9333
const URL = process.argv[2] || 'http://localhost:5173/?force3d#/'
const fs = await import('node:fs')
const WS = globalThis.WebSocket // native since Node 22

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-profile',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--window-size=1280,900',
  'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)

// grab (or create) a page target
let targets
for (let i = 0; i < 10; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
    targets = await res.json()
    break
  } catch {
    await sleep(500)
  }
}
if (!targets) {
  console.log('could not reach Chrome DevTools port')
  process.exit(1)
}
const target = targets.find((t) => t.type === 'page')
const ws = new WS(target.webSocketDebuggerUrl)
await new Promise((r, rej) => {
  ws.onopen = r
  ws.onerror = rej
})

let id = 0
const pending = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg.result)
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const myId = ++id
    pending.set(myId, resolve)
    ws.send(JSON.stringify({ id: myId, method, params }))
  })

await send('Page.enable')
await send('Runtime.enable')
await send('Page.navigate', { url: URL })
await sleep(16000) // real time — let the 3D load, GLB parse and intro play out

const report = await send('Runtime.evaluate', {
  expression: `(async () => {
  window.scrollTo(0, 0)
  await new Promise(r => setTimeout(r, 400))
  const kids = [...document.querySelectorAll('.hero-copy > *')].map(el => {
    const cs = getComputedStyle(el)
    const r = el.getBoundingClientRect()
    return {
      tag: el.className ? '.' + String(el.className).split(' ')[0] : el.tagName.toLowerCase(),
      text: (el.textContent || '').trim().slice(0, 22),
      opacity: cs.opacity,
      visibility: cs.visibility,
      display: cs.display,
      rect: Math.round(r.top) + 'x' + Math.round(r.width) + 'x' + Math.round(r.height)
    }
  })
  const heroCopy = document.querySelector('.hero-copy')
  const hcs = getComputedStyle(heroCopy)
  const canvas = document.querySelector('.hm-canvas canvas')
  const still = document.querySelector('.hm-still-fade')
  const glbKB = Math.round((performance.getEntriesByType('resource').find(r => r.name.includes('.glb'))?.transferSize || 0) / 1024)
  return JSON.stringify({
    heroCopy: { opacity: hcs.opacity, visibility: hcs.visibility },
    firstKid: kids[0] ? { opacity: kids[0].opacity, visibility: kids[0].visibility } : null,
    cta: kids.find(k => k.text.includes('See all printers'))?.opacity,
    canvas3d: canvas ? canvas.width + 'x' + canvas.height : 'none',
    canvasOpacity: document.querySelector('.hm-canvas') ? getComputedStyle(document.querySelector('.hm-canvas')).opacity : 'n/a',
    stillOpacity: still ? getComputedStyle(still).opacity : 'n/a',
    glbKB,
    kids
  }, null, 1)
})()`,
  awaitPromise: true,
})
console.log('REPORT:', JSON.parse(report.result.value))

// optional: scroll a selector into view (argv[3]) before the screenshot
const scrollTarget = process.argv[3]
if (scrollTarget) {
  await send('Runtime.evaluate', {
    expression: `(() => {
      const el = ${JSON.stringify(scrollTarget)}
      const t = el === 'hero-mid' ? document.getElementById('hero')
        : el.startsWith('stage') ? document.querySelector('.stage')
        : document.querySelector(el)
      if (!t) return 'no target'
      // hero-mid → scroll to ~25% of hero travel (printer body + tray visible)
      // stage-mid → 42% travel (rail mid-rotation). Both are absolute from top.
      const frac = el === 'hero-mid' ? 0.25 : el === 'stage-mid' ? 0.42 : 0
      window.scrollTo({ top: t.getBoundingClientRect().top + scrollY + t.offsetHeight * frac, behavior: 'instant' })
      return 'scrolled'
    })()`,
  })
  await sleep(1500) // let the GSAP scrub settle at the new position
}

// screenshot for visual proof
const shot = await send('Page.captureScreenshot', { format: 'png' })
fs.writeFileSync('C:/Users/sanis/AppData/Local/Temp/canon-real.png', Buffer.from(shot.data, 'base64'))
console.log('SCREENSHOT: C:/Users/sanis/AppData/Local/Temp/canon-real.png')

ws.close()
chrome.kill()
process.exit(0)
