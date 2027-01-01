// One-off: dump the GLB model's mesh positions (world space) so we can
// locate the built-in output tray / cavity and anchor the print page to it.
globalThis.self = globalThis
globalThis.self.URL = globalThis.URL
globalThis.self.webkitURL = null
globalThis.createImageBitmap = () => Promise.reject(new Error('no tex'))
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import * as THREE from 'three'
import { readFileSync } from 'node:fs'

const path = 'public/models/aura-p6.glb'
const buf = new Uint8Array(readFileSync(path)).buffer
new GLTFLoader().parseAsync(buf)
  .then((gltf) => {
    gltf.scene.updateMatrixWorld(true)
    const out = []
    gltf.scene.traverse((o) => {
      if (!o.isMesh || !o.geometry) return
      o.geometry.computeBoundingBox()
      if (!o.geometry.boundingBox) return
      const b = new THREE.Box3().setFromObject(o)
      const c = b.getCenter(new THREE.Vector3())
      const s = b.getSize(new THREE.Vector3())
      if (s.x < 0.01 && s.y < 0.01 && s.z < 0.01) return
      out.push({
        name: o.name || '?',
        c: [Math.round(c.x * 1000) / 1000, Math.round(c.y * 1000) / 1000, Math.round(c.z * 1000) / 1000],
        s: [Math.round(s.x * 1000) / 1000, Math.round(s.y * 1000) / 1000, Math.round(s.z * 1000) / 1000],
      })
    })
    const mb = new THREE.Box3().setFromObject(gltf.scene)
    const mc = mb.getCenter(new THREE.Vector3())
    const ms = mb.getSize(new THREE.Vector3())
    console.log('MODEL bounds c=', [Math.round(mc.x * 1000) / 1000, Math.round(mc.y * 1000) / 1000, Math.round(mc.z * 1000) / 1000])
    console.log('MODEL size=', [Math.round(ms.x * 1000) / 1000, Math.round(ms.y * 1000) / 1000, Math.round(ms.z * 1000) / 1000])
    console.log('MESHES (sorted by z, front = high z):')
    out.sort((a, b) => a.c[2] - b.c[2])
    for (const m of out)
      console.log(`  z=${m.c[2]} y=${m.c[1]} x=${m.c[0]}  size[${m.s[0]},${m.s[1]},${m.s[2]}]  ${m.name}`)
  })
  .catch((e) => {
    console.error('ERR', e.message)
    process.exit(1)
  })
