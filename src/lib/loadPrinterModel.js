import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { reportLoad } from './experience'

// ============================================================================
// Shared, cached 3D GLB loader for Canon MAXIFY GX7070.
// Primary: /models/gx7070.glb.gz (859 KB — 77% smaller than the 3.79 MB raw GLB)
// decompressed client-side via native DecompressionStream('gzip') so it works
// identically on Render, Netlify, Vercel, GitHub Pages, and Vite dev with ZERO
// special Content-Encoding server headers required.
// Fallback: raw /models/gx7070.glb for legacy browsers without DecompressionStream.
// ============================================================================

const RAW_MODEL = '/models/gx7070.glb'
const GZ_MODEL = '/models/gx7070.glb.gz'

function isGlbBuffer(buf) {
  if (!buf || buf.byteLength < 12) return false
  const dv = new DataView(buf)
  // ASCII 'glTF' little-endian magic bytes = 0x46546C67
  return dv.getUint32(0, true) === 0x46546c67
}

let modelPromise = null

export function loadModel() {
  if (modelPromise) return modelPromise
  modelPromise = (async () => {
    const gltfLoader = new GLTFLoader()

    // Fast path: fetch gzipped GLB (859 KB) and inflate natively in-browser
    if (typeof DecompressionStream !== 'undefined') {
      try {
        reportLoad(25)
        const res = await fetch(GZ_MODEL)
        if (!res.ok) throw new Error(`gz fetch ${res.status}`)
        let buf
        const contentEnc = (res.headers.get('content-encoding') || '').toLowerCase()
        if (contentEnc.includes('gzip')) {
          buf = await res.arrayBuffer()
        } else {
          const ds = new DecompressionStream('gzip')
          const decompressed = res.body.pipeThrough(ds)
          buf = await new Response(decompressed).arrayBuffer()
        }
        // Double-check in case a host transparently decompressed without header
        if (!isGlbBuffer(buf)) {
          throw new Error('Decompressed buffer is not a valid GLB')
        }
        reportLoad(75)
        const gltf = await new Promise((resolve, reject) =>
          gltfLoader.parse(buf, '', resolve, undefined, reject)
        )
        reportLoad(100)
        return gltf
      } catch (err) {
        console.warn('[3D] gzip model fast path failed, falling back to raw GLB:', err)
      }
    }

    // Fallback: raw GLB (cached once downloaded)
    const gltf = await new Promise((resolve, reject) =>
      gltfLoader.load(
        RAW_MODEL,
        resolve,
        (e) => {
          if (e.total) reportLoad(25 + Math.min(65, (e.loaded / e.total) * 65))
        },
        reject
      )
    )
    reportLoad(100)
    return gltf
  })()
  return modelPromise
}
