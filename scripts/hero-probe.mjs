/* Read the live hero fit + on-screen model size over CDP so framing can be
   set from measurements, not guesses.
   The in-app useFrame writes window.__hero (world box + projected fractions).
   Usage: node scripts/hero-probe.mjs */
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9337
const URL = 'http://localhost:5173/?force3d#/'

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-probe',
  '--use-angle=swiftshader',
  '--enable-unsafe-swiftshader',
  '--window-size=1280,900',
  'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)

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
  console.log('no chrome')
  process.exit(1)
}
const target = targets.find((t) => t.type === 'page')
const ws = new WebSocket(target.webSocketDebuggerUrl)
await new Promise((r, rej) => { ws.onopen = r; ws.onerror = rej })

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
await sleep(14000)

const report = await send('Runtime.evaluate', {
  expression: `(() => {
    const out = { heroFit: window.__heroFit || null, hero: window.__hero || null }
    const cv = document.querySelector('.hm-canvas canvas')
    if (cv) out.canvas = Math.round(cv.clientWidth) + 'x' + Math.round(cv.clientHeight)
    return JSON.stringify(out)
  })()`,
})
console.log('PROBE:', report.result.value)
ws.close()
chrome.kill()
process.exit(0)
