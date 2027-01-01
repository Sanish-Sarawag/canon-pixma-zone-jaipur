// One-off: load the site fresh in headless Chrome and screenshot the
// preloader while it is up (fires on first load, ~1.1 s minimum).
import { spawn } from 'node:child_process'
import { writeFileSync } from 'node:fs'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9335
const URL = process.argv[2] || 'http://localhost:5173/#/'
const OUT = process.argv[3] || 'C:/Users/sanis/AppData/Local/Temp/preloader.png'

const chrome = spawn(CHROME, [
  '--headless=new',
  `--remote-debugging-port=${PORT}`,
  '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-pre3',
  '--window-size=1280,800',
  'about:blank',
], { stdio: 'pipe' })
let chromeOut = ''
chrome.stdout.on('data', (d) => { chromeOut += d })
chrome.stderr.on('data', (d) => { chromeOut += d })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
// Wait for a page target on the DevTools port. Modern Chrome's /json/new now
// requires PUT (which node's fetch does not send), so attach to the existing
// about:blank target and navigate it ourselves instead.
let targets
for (let i = 0; i < 16; i++) {
  try {
    const res = await fetch(`http://127.0.0.1:${PORT}/json/list`)
    const list = await res.json()
    const t = list.find((x) => x.type === 'page')
    if (t) { targets = t; break }
  } catch {}
  await sleep(500)
}
if (!targets) {
  console.log('could not find a page target\n')
  console.log('Chrome log tail:\n', chromeOut.slice(-800))
  chrome.kill()
  process.exit(1)
}

const ws = new WebSocket(targets.webSocketDebuggerUrl)
await new Promise((r, rej) => { ws.onopen = r; ws.onerror = rej })
let id = 0
const pending = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg.result)
}
const send = (method, params = {}) => new Promise((resolve) => {
  const myId = ++id
  pending.set(myId, resolve)
  ws.send(JSON.stringify({ id: myId, method, params }))
})

// Navigate the fresh about:blank target to the site, then poll for the
// preloader to mount (React renders it on first load, ~1.1 s minimum) and
// capture the moment it appears.
await send('Page.enable')
await send('Runtime.enable')
await send('Page.navigate', { url: URL })
let probe = null
for (let i = 0; i < 40; i++) {
  await sleep(80)
  const r = await send('Runtime.evaluate', {
    expression: `(() => {
      const p = document.querySelector('.preloader')
      if (!p) return 'WAIT'
      const card = document.querySelector('.pre-card')
      return JSON.stringify({
        preloader: true,
        exiting: p.classList.contains('pre-exit'),
        cardVisible: card ? getComputedStyle(card).opacity : null,
        bar: !!document.querySelector('.pre-bar')
      })
    })()`,
  })
  if (r.result?.value !== 'WAIT') { probe = r.result.value; break }
}
console.log('PROBE:', probe)
if (probe && probe !== 'WAIT') {
  const shot = await send('Page.captureScreenshot', { format: 'png' })
  writeFileSync(OUT, Buffer.from(shot.data, 'base64'))
  console.log('SCREENSHOT:', OUT)
} else {
  console.log('preloader never observed while probing (it may have shown + dismissed before we attached)')
}

ws.close()
chrome.kill()
process.exit(0)
