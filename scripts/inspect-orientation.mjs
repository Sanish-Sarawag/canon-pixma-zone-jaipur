import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'

globalThis.self = globalThis
import { readFileSync } from 'fs'
import { fileURLToPath } from 'url'
import { dirname, join } from 'path'

const here = dirname(fileURLToPath(import.meta.url))
const glb = readFileSync(join(here, '..', 'public', 'models', 'aura-p6.glb'))

function done(g) {
  const root = g.scene
  root.updateMatrixWorld(true)
  const box = new THREE.Box3().setFromObject(root)
  const size = box.getSize(new THREE.Vector3())
  const center = box.getCenter(new THREE.Vector3())
  console.log('bounds size (w,h,d):', size.x.toFixed(3), size.y.toFixed(3), size.z.toFixed(3))
  console.log('center:', center.x.toFixed(3), center.y.toFixed(3), center.z.toFixed(3))

  // Collect every mesh, find the ones with Display/LED/screen-ish materials,
  // and where they sit relative to the body (which axis is the "front").
  const byMat = {}
  root.traverse((o) => {
    if (o.isMesh) {
      const m = new THREE.Box3().setFromObject(o)
      const mn = m.getCenter(new THREE.Vector3())
      const nm = o.material.name || '(unnamed)'
      ;(byMat[nm] ||= []).push({
        name: o.name,
        c: [mn.x.toFixed(3), mn.y.toFixed(3), mn.z.toFixed(3)],
        b: [m.min.z.toFixed(3), m.max.z.toFixed(3)],
      })
    }
  })
  for (const [name, arr] of Object.entries(byMat)) {
    const zmin = Math.min(...arr.map((a) => +a.b[0]))
    const zmax = Math.max(...arr.map((a) => +a.b[1]))
    const ymin = Math.min(...arr.map((a) => +a.c[1]))
    console.log(
      `${name.padEnd(16)} ${String(arr.length).padStart(3)} meshes  z∈[${zmin.toFixed(3)},${zmax.toFixed(3)}]  minY=${ymin.toFixed(3)}`
    )
  }
}

new GLTFLoader().parse(glb.buffer, '', done, (e) => console.error('parse failed', e))
