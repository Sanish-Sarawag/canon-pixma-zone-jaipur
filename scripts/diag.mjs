/* Dump page state + captured console/runtime errors over CDP.
   Usage: node scripts/diag.mjs [url] */
import { spawn } from 'node:child_process'

const CHROME = 'C:/Program Files/Google/Chrome/Application/chrome.exe'
const PORT = 9341
const URL = process.argv[2] || 'http://localhost:5173/?force3d#/'

const chrome = spawn(CHROME, [
  '--headless=new', `--remote-debugging-port=${PORT}`, '--no-first-run',
  '--user-data-dir=C:/Users/sanis/AppData/Local/Temp/canon-cdp-diag',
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

const errors = []
let id = 0
const pending = new Map()
ws.onmessage = (m) => {
  const msg = JSON.parse(m.data)
  if (msg.id && pending.has(msg.id)) pending.get(msg.id)(msg.result)
  if (msg.method === 'Runtime.exceptionThrown')
    errors.push(msg.params.exceptionDetails?.exception?.description || msg.params.exceptionDetails?.text || 'exception')
  if (msg.method === 'Runtime.consoleAPICalled' && msg.params.type === 'error')
    errors.push(msg.params.args.map((a) => a.value || a.description).join(' '))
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
await sleep(9000)

const state = await send('Runtime.evaluate', {
  expression: `JSON.stringify({
    title: document.title,
    bodyLen: (document.body && document.body.innerText || '').length,
    rootKids: document.getElementById('root') ? document.getElementById('root').children.length : -1,
    heroCopy: !!document.querySelector('.hero-copy'),
    preloader: !!document.querySelector('.preloader'),
    overlay: !!document.querySelector('#vite-error-overlay'),
    overlayText: (document.querySelector('#vite-error-overlay')?.innerText || '').slice(0, 300)
  })`,
})
console.log('STATE:', state?.result?.value)
console.log('ERRORS:')
for (const e of errors.slice(0, 12)) console.log('  -', String(e).slice(0, 300))
ws.close()
chrome.kill()
process.exit(0)
