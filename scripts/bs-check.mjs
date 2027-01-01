/* Inspect the best-seller cards' art: real <img> (and whether it loaded)
   vs the SVG fallback. Usage: node scripts/bs-check.mjs */
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9343
const URL = 'http://localhost:5173/?force3d#/'

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-bs',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)
let targets
for (let i = 0; i < 10; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
    targets = await res.json()
    break
  } catch { await sleep(500) }
}
if (!targets) { console.log('no chrome'); process.exit(1) }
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
await sleep(7000)

// scroll best-sellers into view + let images settle
await send('Runtime.evaluate', {
  expression: `(() => {
    const sec = document.querySelector('.spin-sec')
    if (sec) sec.scrollIntoView({ block: 'start' })
  })()`,
})
await sleep(3500)

const report = await send('Runtime.evaluate', {
  expression: `(() => {
    const cards = [...document.querySelectorAll('.bs-card')]
    const rows = cards.map((c) => {
      const art = c.querySelector('.bs-art')
      const img = art ? art.querySelector('img') : null
      const svg = art ? art.querySelector('svg') : null
      const name = c.querySelector('.bs-name')?.textContent?.trim() || '?'
      return {
        name,
        hasImg: !!img,
        imgSrc: img ? img.getAttribute('src') : null,
        imgW: img ? img.naturalWidth : null,   // 0 → not loaded / errored
        pvClass: art ? (art.firstElementChild?.className || '') : null,
        hasSvg: !!svg,
      }
    })
    return JSON.stringify(rows)
  })()`,
})
console.log('CARDS:', report.result.value)
ws.close()
chrome.kill()
process.exit(0)
