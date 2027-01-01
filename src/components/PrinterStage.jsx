import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js'
import { gsap } from '../lib/motion'
import { exp, setFallback, usePhase, reportLoad } from '../lib/experience'
import { MODEL, NATIVE, TARGET_W, TARGET_CY, BASE_Y, PRINT_CLIP } from './HeroModel'
import { preloaderPoses, heroPose } from '../lib/cameraPoses'

// ---------------------------------------------------------------------------
// The ONE persistent 3D printer. A fixed, full-viewport, transparent WebGL
// layer. The model loads ONCE (brotli GLB, parsed by a GLTFLoader) and is
// never re-scaled, re-parented or reloaded — the preloader→hero shared-element
// transition is driven entirely through the CAMERA (position / look-target),
// so the printer stays one
// continuous object: big & centred while loading, then dollied into the real
// hero column as the page reveals. No duplicate canvas, no GLB reload, no white
// flash, no asset swap. (WebGL-fail / model-fail → setFallback.)
//
// `active` (prop) is true only on the home route; the layer also fades out when
// the hero column scrolls away, so it never floats over later sections.
// ---------------------------------------------------------------------------

const damp = THREE.MathUtils.damp
const easeOut = (t) => 1 - Math.pow(1 - t, 3) // power3.out
const easeInOut = (t) => {
  t = THREE.MathUtils.clamp(t, 0, 1)
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2 // power3.inOut
}

/* ---- the model's OWN baked "Print cycle" — the A4 paper slides out of the
   front delivery tray while the rollers feed it (the exact reference motion).
   Instead of a synthetic page, we scrub that clip's time from the hero scroll
   so the printer "prints" as the visitor scrolls; during the shared-element
   transition the paper emerges with a one-shot beat. No geometry is added or
   re-parented — we only drive the model's inbuilt parts (paper + tray + rollers). */
function PrintCycle({ gltf }) {
  const mixerRef = useRef()
  const actionRef = useRef()
  const durRef = useRef(4)
  const t = useRef(0) // eased clip progress 0..1 (paper retracted → fully out)
  const transRamp = useRef(0) // one-shot "first print" beat during the transition

  // Build the mixer on the model's scene once, bound to its baked clip.
  useEffect(() => {
    const clip = gltf.animations.find((a) => a.name === PRINT_CLIP) || gltf.animations[0]
    if (!clip) return
    const mixer = new THREE.AnimationMixer(gltf.scene)
    const action = mixer.clipAction(clip)
    action.setLoop(THREE.LoopOnce, 1)
    action.clampWhenFinished = true
    action.paused = true
    action.time = 0
    action.play()
    mixerRef.current = mixer
    actionRef.current = action
    durRef.current = clip.duration
    return () => {
      action.stop()
      mixer.stopAllAction()
    }
  }, [gltf])

  useFrame((_, delta) => {
    const action = actionRef.current
    if (!action) return
    const s = THREE.MathUtils.clamp(exp.heroScrollP, 0, 1)
    const scrollT = THREE.MathUtils.smoothstep(s, 0.06, 0.9)
    let target
    if (exp.phase === 'transitioning') {
      transRamp.current = Math.min(0.9, transRamp.current + delta / 0.8)
      target = transRamp.current
    } else if (exp.phase === 'complete' || exp.phase === 'ready') {
      target = scrollT
    } else {
      target = 0
    }
    // ease toward the target so phase handoffs never snap
    t.current += (target - t.current) * Math.min(1, delta * 6)
    action.time = THREE.MathUtils.clamp(t.current * durRef.current, 0, durRef.current)
    mixerRef.current.update(0) // apply the paused action at its current time
  })

  return null
}

/* ---- a restrained moving reflection: a light sweeps gently across the body
   during the cinematic window (loading + transitioning), easing out once the
   printer settles into the hero. GPU-cheap (one point light), no distortion. */
function SweepLight() {
  const phase = usePhase()
  const light = useRef()
  const glow = useRef(0)
  useFrame((state, delta) => {
    const active = phase === 'loading' || phase === 'transitioning'
    glow.current += ((active ? 1 : 0) - glow.current) * Math.min(1, delta * 3)
    const t = state.clock.elapsedTime
    // slow horizontal sweep across the front of the printer
    light.current.position.set(Math.sin(t * 0.5) * 1.8, 1.4, 2.2 + Math.cos(t * 0.5) * 0.4)
    light.current.intensity = glow.current * 22
  })
  return <pointLight ref={light} color="#fff6e6" intensity={0} distance={9} decay={2} />
}

/* ---- model loading (brief §9: ship the 332 KB brotli, not the 4 MB raw GLB) ----
   The .br sibling is ~8% the raw size. We fetch it, decompress it in the
   browser via DecompressionStream('brotli'), and parse the bytes with a bare
   GLTFLoader (no URL, so the GLTFLoader's own fetcher isn't involved). On ANY
   fetch/decompress error we fall back to the raw GLB path; on a model failure
   the SceneErrorBoundary keeps the existing still-photo fallback untouched.
   A module-level cache means the (heavy) parse happens once, even under
   StrictMode's double-mount. */
const BROTHER = MODEL.replace(/\.glb$/, '.glb.br') // /models/aura-p6.glb.br
let modelPromise = null
export function loadModel() {
  if (!modelPromise) {
    modelPromise = (async () => {
      const gltfLoader = new GLTFLoader()
      // Primary: the brotli sibling (~340 KB).
      try {
        reportLoad(30) // download started
        const res = await fetch(BROTHER)
        if (!res.ok) throw new Error(`brotli fetch ${res.status}`)
        const buf = await res.arrayBuffer()
        reportLoad(70) // bytes in hand, decompressing + parsing
        const gltf = await new Promise((resolve, reject) =>
          gltfLoader.parse(buf, '', resolve, undefined, reject)
        )
        reportLoad(100)
        return gltf
      } catch (err) {
        // Fallback: the raw GLB (kept on disk for hosts without brotli).
        console.warn('[3D] brotli model unavailable, falling back to raw GLB:', err)
        const gltf = await new Promise((resolve, reject) =>
          gltfLoader.load(MODEL, resolve, (e) => e.total && reportLoad(30 + Math.min(60, (e.loaded / e.total) * 60)), reject)
        )
        reportLoad(100)
        return gltf
      }
    })()
  }
  return modelPromise
}

function FittedModel() {
  const [gltf, setGltf] = useState(null)
  useEffect(() => {
    let alive = true
    loadModel()
      .then((g) => alive && setGltf(g))
      .catch((err) => {
        console.error('[3D] model failed to load:', err)
        setFallback() // keep the existing still-photo fallback
      })
    return () => {
      alive = false
    }
  }, [])
  if (!gltf) return null // the Suspense-less loader shows nothing until parsed
  const s = TARGET_W / NATIVE.w
  const px = -NATIVE.c[0] * s
  const py = TARGET_CY - NATIVE.c[1] * s
  const pz = -NATIVE.c[2] * s
  return (
    <group position={[px, py, pz]} scale={s}>
      <primitive object={gltf.scene} />
      <PrintCycle gltf={gltf} />
    </group>
  )
}

/* ---- in-memory studio image-based lighting (no HDR download) ---- */
function StudioEnv() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#ffffff')
    grad.addColorStop(0.45, '#dfe3ea')
    grad.addColorStop(0.55, '#b9bec7')
    grad.addColorStop(1, '#9aa0ab')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 128)
    g.fillStyle = 'rgba(255,255,255,0.95)'
    g.fillRect(28, 14, 86, 40)
    g.fillRect(146, 14, 86, 40)
    g.fillStyle = 'rgba(255,250,240,0.65)'
    g.fillRect(90, 4, 80, 18)
    const t = new THREE.CanvasTexture(c)
    t.mapping = THREE.EquirectangularReflectionMapping
    t.colorSpace = THREE.SRGBColorSpace
    const pmrem = new THREE.PMREMGenerator(gl)
    const rt = pmrem.fromEquirectangular(t)
    scene.environment = rt.texture
    t.dispose()
    pmrem.dispose()
    return () => {
      scene.environment = null
    }
  }, [gl, scene])
  return null
}

/* ---- the camera = the shared-element controller.
   mix = { enter (0..1): preloader far→settled, hero (0..1): settled→hero slot }.
   Reads the real hero slot rect live so the target tracks the sticky column. ---- */
function CameraRig({ mix }) {
  const camera = useThree((s) => s.camera)
  const root = useRef()
  const float = useRef()
  const spin = useRef()
  const tilt = useRef({ x: 0, y: 0 })
  const look = useRef(new THREE.Vector3(0, TARGET_CY, 0))

  // global cursor tilt — the layer is full-viewport, so listen on window
  useEffect(() => {
    const onMove = (e) => {
      tilt.current.y = (e.clientX / innerWidth - 0.5) * 0.26
      tilt.current.x = (e.clientY / innerHeight - 0.5) * 0.2
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  useFrame((state, delta) => {
    // The GX7070's "print cycle" (paper out of the front tray) only reads when
    // the print side faces us — so instead of a free 360° turntable we hold a
    // flattering front 3/4 (matching the reference video) with just a subtle
    // sway, so the paper + delivery tray stay in view the whole time.
    const t = state.clock.elapsedTime
    const REST_Y = -0.44 // flattering front-3/4: screen, ink tanks & front tray
    spin.current.rotation.y = REST_Y + Math.sin(t * 0.22) * 0.06
    // gentle calm hover
    float.current.position.y = Math.sin(t * 0.75) * 0.06
    const dx = tilt.current.x - root.current.rotation.x
    const dy = tilt.current.y - root.current.rotation.y
    root.current.rotation.x += dx * 0.05
    root.current.rotation.y += dy * 0.05

    // key poses + live hero target
    const w = state.size.width
    const h = state.size.height
    const { far, settled } = preloaderPoses(w, h)
    const inHero = exp.phase === 'transitioning' || exp.phase === 'complete'
    const heroRect = inHero ? document.querySelector('.hero-3d-slot')?.getBoundingClientRect?.() || null : null
    const hero = heroPose(w, h, heroRect)

    const a = easeOut(mix.current.enter)
    const b = easeInOut(mix.current.hero)
    const cam1 = {
      pos: [far.pos[0] + (settled.pos[0] - far.pos[0]) * a, far.pos[1] + (settled.pos[1] - far.pos[1]) * a, far.pos[2] + (settled.pos[2] - far.pos[2]) * a],
      look: [far.look[0] + (settled.look[0] - far.look[0]) * a, far.look[1] + (settled.look[1] - far.look[1]) * a, far.look[2] + (settled.look[2] - far.look[2]) * a],
      fov: THREE.MathUtils.lerp(far.fov, settled.fov, a),
    }
    const target = {
      pos: [cam1.pos[0] + (hero.pos[0] - cam1.pos[0]) * b, cam1.pos[1] + (hero.pos[1] - cam1.pos[1]) * b, cam1.pos[2] + (hero.pos[2] - cam1.pos[2]) * b],
      look: [cam1.look[0] + (hero.look[0] - cam1.look[0]) * b, cam1.look[1] + (hero.look[1] - cam1.look[1]) * b, cam1.look[2] + (hero.look[2] - cam1.look[2]) * b],
      fov: THREE.MathUtils.lerp(cam1.fov, hero.fov, b),
    }

    // damp the real camera toward the target — smooth, frame-rate independent
    const inv = 1 / 0.09
    const p = camera.position
    p.x = damp(p.x, target.pos[0], inv, delta)
    p.y = damp(p.y, target.pos[1], inv, delta)
    p.z = damp(p.z, target.pos[2], inv, delta)
    look.current.x = damp(look.current.x, target.look[0], inv, delta)
    look.current.y = damp(look.current.y, target.look[1], inv, delta)
    look.current.z = damp(look.current.z, target.look[2], inv, delta)
    camera.lookAt(look.current)
    camera.fov = damp(camera.fov, target.fov, inv, delta)
    camera.updateProjectionMatrix()
  })

  return (
    <group ref={root}>
      <group ref={float}>
        <group ref={spin}>
          <FittedModel />
        </group>
      </group>
    </group>
  )
}

/* ---- if the model load or scene throws, fall back to the still hero ---- */
class SceneErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { ok: true }
  }
  static getDerivedStateFromError() {
    return { ok: false }
  }
  componentDidCatch() {
    setFallback()
  }
  render() {
    return this.state.ok ? this.props.children : null
  }
}

/* ---- hard-fail on WebGL context loss (progress is reported from loadModel) ---- */
function Loader() {
  const gl = useThree((s) => s.gl)
  useEffect(() => {
    const canvas = gl.domElement
    const lost = () => setFallback()
    canvas.addEventListener('webglcontextlost', lost, false)
    return () => canvas.removeEventListener('webglcontextlost', lost)
  }, [gl])
  return null
}

/* ---- drive the mix tween when the phase changes ---- */
function usePhaseTweens(mix, phase) {
  useEffect(() => {
    const o = mix.current
    if (phase === 'loading') {
      o.enter = 0
      o.hero = 0
      // Act 2 cue: hold distant pose during the typographic opening beat
      // (0–0.65s), then glide smoothly into the centre showcase pose.
      gsap.to(o, { enter: 1, delay: 0.6, duration: 1.55, ease: 'power3.out', overwrite: true })
    } else if (phase === 'transitioning') {
      gsap.to(o, { enter: 1, hero: 1, duration: 1.15, ease: 'power3.inOut', overwrite: true })
    } else if (phase === 'complete') {
      gsap.to(o, { enter: 1, hero: 1, duration: 0.45, ease: 'power2.out', overwrite: true })
    }
  }, [phase, mix])
}

export default function PrinterStage() {
  const phase = usePhase()
  // Idempotent init (Task 4 fix): this layer remounts on every return to Home.
  // On a genuine first visit the experience is still 'loading', so start the
  // entrance dolly (mix 0). On any re-entry the experience is already past the
  // cinematic, so start ALREADY settled in the hero slot — otherwise the camera
  // would rest at the big, centred preloader pose and the printer would
  // over-scale over the heading. Reading exp.phase (a stable module value)
  // gives a predictable initial scale/position every time the page is entered.
  const firstVisit = exp.phase === 'loading'
  const mix = useRef({ enter: firstVisit ? 0 : 1, hero: firstVisit ? 0 : 1 })
  usePhaseTweens(mix, phase)

  // Show the printer while it's the focus (loading / transitioning — centred,
  // then dollied into the hero column). Once settled, keep it only while the
  // hero column is on screen so it never floats over later sections. Fades via
  // CSS so it never pops. Hidden on WebGL/model fallback.
  const [on, setOn] = useState(false)
  useEffect(() => {
    let revealTimer = 0
    const update = () => {
      if (phase === 'fallback') {
        setOn(false)
        return
      }
      if (phase === 'loading') {
        // Choreographed opening beat: keep the 3D printer hidden while the
        // preloader typography & crop marks establish (~0.66s), then fade it
        // smoothly in right on cue with the camera dolly.
        const waitMs = 660
        const check = () => {
          if (exp.preP >= 0.22 || exp.phase !== 'loading') {
            setOn(true)
          } else {
            revealTimer = setTimeout(check, 60)
          }
        }
        clearTimeout(revealTimer)
        revealTimer = setTimeout(check, Math.max(0, waitMs - Math.round(exp.preP * 3000)))
        return
      }
      if (phase === 'transitioning') {
        setOn(true)
        return
      }
      const r = document.querySelector('.hero-3d-slot')?.getBoundingClientRect()
      setOn(r ? r.bottom > 90 && r.top < innerHeight : true)
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    const t = phase === 'complete' ? setTimeout(update, 400) : 0
    return () => {
      clearTimeout(revealTimer)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
      clearTimeout(t)
    }
  }, [phase])

  return (
    <div className={`printer-stage${on ? ' on' : ''}`} aria-hidden>
      <Canvas
        style={{ pointerEvents: 'none' }}
        frameloop={on ? 'always' : 'demand'}
        camera={{ position: [0, 0, 8.2], fov: 30 }}
        dpr={[1, 1.5]}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping
          gl.toneMappingExposure = 1.02
          gl.setClearColor(0x000000, 0) // transparent — page / backdrop shows through
        }}
      >
        <SceneErrorBoundary>
          <Suspense fallback={null}>
            <StudioEnv />
            <ambientLight intensity={0.55} />
            <directionalLight position={[4, 6, 4]} intensity={1.5} />
            <directionalLight position={[-5, 4, 3]} intensity={0.6} color="#eaf1ff" />
            <directionalLight position={[0, 5, -5]} intensity={0.5} color="#ffffff" />
            <SweepLight />
            <CameraRig mix={mix} />
            <ContactShadows position={[0, BASE_Y + 0.02, 0]} scale={9} far={3} blur={2.6} opacity={0.36} color="#20242e" frames={1} resolution={256} />
            <Loader />
          </Suspense>
        </SceneErrorBoundary>
      </Canvas>
    </div>
  )
}
