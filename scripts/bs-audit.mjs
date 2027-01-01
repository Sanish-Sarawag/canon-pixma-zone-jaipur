/* Dump each best-seller card's full structure (text + box heights) over CDP
   so we can tell whether the product name/tag render on every card, or only
   some. Usage: node scripts/bs-audit.mjs */
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9345
const URL = 'http://localhost:5173/?force3d#/'

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-bsaudit',
  '--use-angle=swiftshader', '--enable-unsafe-swiftshader',
  '--window-size=1280,900', 'about:blank',
], { stdio: 'ignore' })

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))
await sleep(2500)
let targets
for (let i = 0; i < 10; i++) {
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
await send('Page.navigate', { url: URL })
await sleep(7000)
await send('Runtime.evaluate', { expression: `(() => { const s = document.querySelector('.spin-sec'); if (s) s.scrollIntoView({ block:'start' }) })()` })
await sleep(3500)

const report = await send('Runtime.evaluate', {
  expression: `(() => {
    const cards = [...document.querySelectorAll('.bs-card')].slice(0, 6)
    return JSON.stringify(cards.map((c) => {
      const q = (s) => c.querySelector(s)
      const r = (el) => el ? Math.round(el.getBoundingClientRect().height) : null
      return {
        name: q('.bs-name')?.textContent?.trim() || '(no name)',
        tag: q('.bs-tag')?.textContent?.trim() || '(no tag)',
        nameOpacity: q('.bs-name') ? getComputedStyle(q('.bs-name')).opacity : null,
        tagOpacity: q('.bs-tag') ? getComputedStyle(q('.bs-tag')).opacity : null,
        artH: r(q('.bs-art')),
        artImgH: r(q('.bs-art img')),
        bodyH: r(q('.bs-body')),
        cardH: Math.round(c.getBoundingClientRect().height),
      }
    }))
  })()`,
})
console.log(report.result.value ? JSON.parse(report.result.value) : report.result.value)
ws.close()
chrome.kill()
process.exit(0)
