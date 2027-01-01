/* Catch the 3D printer INSIDE the preloader (not just the brand card).
   Headless is slow to load the 4MB GLB, so: first load warms it, then a
   reload puts us back inside the ~1.15 s preloader window with the model
   already cached → the spinning printer is on screen.
   Usage: node scripts/pre-3d.mjs [url] [out] */
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9347
const URL = process.argv[2] || 'http://localhost:5173/?force3d#/'
const OUT = process.argv[3] || 'C:/Users/sanis/AppData/Local/Temp/pre-3d.png'

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-pre3d',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,800', 'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)
let targets
for (let i = 0; i < 12; i++) {
  try { const r = await fetch(`http://127.0.0.1:${PORT}/json/list`); targets = await r.json(); break } catch { await sleep(500) }
}
if (!targets) { console.log('no chrome'); process.exit(1) }
const target = targets.find((t) => t.type === 'page')
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r, rej) => { ws.onopen = r; ws.onerror = rej })

let id = 0
const pending = new Map()
ws.onmessage = (m) => { const msg = JSON.parse(m.data); if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg.result) }
const send = (method, params = {}) => new Promise((resolve) => { const myId = ++id; pending.set(myId, resolve); ws.send(JSON.stringify({ id: myId, method, params })) })

await send('Page.enable')
await send('Runtime.enable')

// Pass 1: load and stay — the 4MB GLB parses and warms Chrome's cache.
await send('Page.navigate', { url: URL })
await sleep(12000)

// Pass 2: reload to re-enter the preloader window with the model already cached.
await send('Page.reload', { ignoreCache: false })
let state = null
for (let i = 0; i < 40; i++) {
  await sleep(120)
  const r = await send('Runtime.evaluate', {
    expression: `(() => {
      const p = document.querySelector('.preloader')
      if (!p) return null
      const c = p.querySelector('canvas')
      return { exiting: p.classList.contains('pre-exit'), hasCanvas: !!c, cw: c ? c.width : 0, card: !!document.querySelector('.pre-card') }
    })()`,
  })
  const v = r.result?.value ? JSON.parse(r.result.value) : null
  if (v && !v.exiting && v.hasCanvas && v.cw > 0) { state = v; await sleep(300); break }
}
console.log('PRE-STATE:', state ? JSON.stringify(state) : 'not caught')
const shot = await send('Page.captureScreenshot', { format: 'png' })
writeFileSync(OUT, Buffer.from(shot.data, 'base64'))
console.log('SCREENSHOT:', OUT)
ws.close()
chrome.kill()
process.exit(0)
