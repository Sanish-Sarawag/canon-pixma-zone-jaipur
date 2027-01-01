/* Fresh-Chrome (CDP) verification of the preloader→hero transition.
   Records console errors from a CLEAN load, then reports the new DOM state:
   canvas count, GLB fetch count, phase, printer-stage / hero-3d-slot geometry.
   Usage: node scripts/pre-transition-check.mjs [url]
   (default: http://localhost:5173/?force3d#/ ) */
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9341
const URL = process.argv[2] || 'http://localhost:5173/?force3d#/'
const fs = await import('node:fs')
const WS = globalThis.WebSocket

const chrome = spawn(
  CHROME,
  [
    '--headless=new',
    `--remote-debugging-port=${PORT}`,
    '--no-first-run',
    '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-pre-profile',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--window-size=1280,900',
    'about:blank',
  ],
  { stdio: 'ignore' }
)
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)

let targets
for (let i = 0; i < 10; i++) {
  try {
    targets = await (await fetch(`http://127.0.0.1:${PORT}/json/list`)).json()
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
const consoleErrors = []
const consoleAll = []
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg.result)
  // CDP async events
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params) {
    const txt = (msg.params.args || [])
      .map((a) => (a.value !== undefined ? a.value : a.description || a.unserializableValue || ''))
      .join(' ')
    consoleAll.push(`[${msg.params.type}] ${String(txt).slice(0, 160)}`)
    if (msg.params.type === 'error') consoleErrors.push(String(txt).slice(0, 300))
  }
  if (msg.method === 'Runtime.exceptionThrown' && msg.params) {
    consoleErrors.push(`EXCEPTION: ${msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || '?'}`.slice(0, 300))
  }
  if (msg.method === 'Log.entryAdded' && msg.params?.entry?.level === 'error') {
    consoleErrors.push(`LOG: ${msg.params.entry.text}`.slice(0, 300))
  }
}
const send = (method, params = {}) =>
  new Promise((resolve) => {
    const myId = ++id
    pending.set(myId, resolve)
    ws.send(JSON.stringify({ id: myId, method, params }))
  })

await send('Page.enable')
await send('Runtime.enable')
await send('Log.enable')
await send('Page.navigate', { url: URL })

// let it run through the transition to completion (GLB load + dolly + settle)
await sleep(20000)

const report = await send('Runtime.evaluate', {
  expression: `(() => {
    const stage = document.querySelector('.printer-stage')
    const slot = document.querySelector('.hero-3d-slot')
    const r = (el) => { if (!el) return null; const b = el.getBoundingClientRect(); return [Math.round(b.x), Math.round(b.y), Math.round(b.width), Math.round(b.height)] }
    const glb = performance.getEntriesByType('resource').filter(x => x.name.includes('.glb'))
    return JSON.stringify({
      phase: document.querySelector('[data-phase]')?.getAttribute('data-phase'),
      canvases: document.querySelectorAll('canvas').length,
      stageClass: stage?.className,
      stageZ: stage ? getComputedStyle(stage).zIndex : null,
      stageOpacity: stage ? getComputedStyle(stage).opacity : null,
      slotRect: r(slot),
      stillOpacity: document.querySelector('.hero-3d .hm-still') ? getComputedStyle(document.querySelector('.hero-3d .hm-still')).opacity : null,
      headerTransform: getComputedStyle(document.querySelector('.header'))?.transform,
      glbFetches: glb.length,
      glbKB: glb.reduce((a, b) => a + Math.round((b.transferSize || 0) / 1024), 0),
      bodyOverflow: document.body.style.overflow
    }, null, 1)
  })()`,
  awaitPromise: true
})
console.log('REPORT:', JSON.parse(report.result.value))

// the real signal: errors that are NOT the stale "b is not defined" from a prior
// (pre-fix) session. A genuinely clean load has none at all.
const real = consoleErrors.filter((e) => !e.includes('b is not defined'))
console.log('CONSOLE_ERRORS_TOTAL:', consoleErrors.length)
console.log('CONSOLE_ERRORS_FRESH:', real.length ? JSON.stringify(real, null, 1) : '(none)')

const shot = await send('Page.captureScreenshot', { format: 'png' })
fs.writeFileSync('C:/Users/sanis/AppData/Local/Temp/canon-pre.png', Buffer.from(shot.data, 'base64'))
console.log('SCREENSHOT: C:/Users/sanis/AppData/Local/Temp/canon-pre.png')

ws.close()
chrome.kill()
process.exit(0)
