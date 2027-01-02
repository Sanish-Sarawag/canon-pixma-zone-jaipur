import { Component, Suspense, useEffect, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'
import { exp } from '../lib/experience'
import { loadModel } from '../lib/loadPrinterModel'
import { NATIVE, TARGET_W, TARGET_CY, BASE_Y, PRINT_CLIP, STILL } from './HeroModel'

// ---------------------------------------------------------------------------
// Mobile Hero 3D Model (≤860px)
// • Replaces the static showcase card with the real Canon MAXIFY GX7070 3D GLB.
// • NO OrbitControls — pointer-events: none so vertical thumb scroll is native.
// • Continuous smooth auto-rotate turntable mode.
// • Scroll-driven animation matching desktop (baked Print cycle + subtle lift).
// • GPU-lightweight: pauses frameloop offscreen, DPR capped [1, 1.35], falls
//   back cleanly to the crisp studio photo if WebGL/GLB/reduced-motion blocks.
// ---------------------------------------------------------------------------

function canRunWebGL() {
  if (typeof window === 'undefined') return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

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
      rt.dispose()
    }
  }, [gl, scene])
  return null
}

function ResponsiveCamera() {
  const { camera, size } = useThree()
  useEffect(() => {
    const aspect = Math.max(0.75, size.width / Math.max(size.height, 1))
    // Generous showroom framing so the full diagonal, top ADF, contact shadow,
    // and emerging A4 paper stay 100% inside the canvas during 360° auto-rotate.
    const z = aspect < 1.25 ? 8.15 / Math.pow(aspect, 0.45) : 7.35
    const dist = THREE.MathUtils.clamp(z, 7.1, 9.2)
    camera.position.set(0, 1.35, dist)
    camera.lookAt(0, TARGET_CY - 0.08, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

function MobilePrintCycle({ gltf }) {
  const mixerRef = useRef()
  const actionRef = useRef()
  const durRef = useRef(4)
  const tRef = useRef(0)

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
    const target = THREE.MathUtils.smoothstep(s, 0.02, 0.85)
    tRef.current += (target - tRef.current) * Math.min(1, delta * 7)
    action.time = THREE.MathUtils.clamp(tRef.current * durRef.current, 0, durRef.current)
    mixerRef.current.update(0)
  })

  return null
}

function AutoRotatingPrinter({ onLoaded, onFail }) {
  const [gltf, setGltf] = useState(null)
  const rootRef = useRef()
  const spinRef = useRef()
  const smoothScrollRef = useRef(0)

  useEffect(() => {
    let alive = true
    loadModel()
      .then((g) => {
        if (!alive) return
        setGltf(g)
        onLoaded?.()
      })
      .catch((err) => {
        console.warn('[MobileHero3D] failed to load model:', err)
        if (alive) onFail?.()
      })
    return () => {
      alive = false
    }
  }, [onLoaded, onFail])

  useFrame((state, delta) => {
    if (!rootRef.current || !spinRef.current) return
    const dt = Math.min(delta, 0.05)
    const t = state.clock.elapsedTime
    const s = THREE.MathUtils.clamp(exp.heroScrollP, 0, 1)
    smoothScrollRef.current += (s - smoothScrollRef.current) * Math.min(1, dt * 7)
    const sp = smoothScrollRef.current

    // Hold the flattering front-3/4 (same angle as the desktop hero, matching
    // the reference video) with a slow sway — a free 360° turntable turns the
    // plain rear of the MFP to the viewer and hides the print cycle (paper)
    // for half the loop. The sway keeps the screen, tanks & tray in view.
    if (exp.phase !== 'loading') {
      spinRef.current.rotation.y = -0.44 + Math.sin(t * 0.32) * 0.4
    }

    // Gentle hover + scroll-linked elevation, tilt, and subtle zoom
    rootRef.current.position.y = Math.sin(t * 0.9) * 0.045 + sp * 0.14
    rootRef.current.rotation.x = sp * 0.12
    const sc = 1 + sp * 0.05
    rootRef.current.scale.setScalar(sc)
  })

  if (!gltf) return null
  const s = TARGET_W / NATIVE.w
  const px = -NATIVE.c[0] * s
  const py = TARGET_CY - NATIVE.c[1] * s
  const pz = -NATIVE.c[2] * s

  return (
    <group ref={rootRef}>
      <group ref={spinRef} rotation={[0, -0.44, 0]}>
        <group position={[px, py, pz]} scale={s}>
          <primitive object={gltf.scene} />
          <MobilePrintCycle gltf={gltf} />
        </group>
      </group>
    </group>
  )
}

class MobileErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { ok: true }
  }
  static getDerivedStateFromError() {
    return { ok: false }
  }
  componentDidCatch() {
    this.props.onFail?.()
  }
  render() {
    return this.state.ok ? this.props.children : null
  }
}

export default function MobileHero3D() {
  const wrapRef = useRef()
  const [webglOk, setWebglOk] = useState(() => canRunWebGL())
  const [loaded, setLoaded] = useState(false)
  const [inView, setInView] = useState(true)

  useEffect(() => {
    const el = wrapRef.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    let intersecting = true
    const sync = () => setInView(intersecting && document.visibilityState === 'visible')
    const io = new IntersectionObserver(
      ([entry]) => {
        intersecting = entry.isIntersecting
        sync()
      },
      { threshold: 0.05 }
    )
    io.observe(el)
    document.addEventListener('visibilitychange', sync)
    return () => {
      io.disconnect()
      document.removeEventListener('visibilitychange', sync)
    }
  }, [])

  const showFallback = !webglOk || !loaded

  return (
    <div
      className="hero-mobile-3d"
      ref={wrapRef}
      aria-label="Canon MAXIFY GX7070 3D printer model"
      data-loaded={loaded ? 'true' : 'false'}
    >
      {/* Crisp studio photo fades out once the live 3D GLB is ready */}
      <img
        src={STILL}
        alt="Canon MAXIFY GX7070"
        className={`hm3d-fallback${showFallback ? ' is-shown' : ''}`}
        width={420}
        height={420}
        loading="eager"
        decoding="async"
        draggable={false}
      />

      {webglOk && (
        <div className={`hm3d-canvas${loaded ? ' is-ready' : ''}`} aria-hidden="true">
          <Canvas
            style={{ pointerEvents: 'none' }}
            frameloop={inView ? 'always' : 'demand'}
            camera={{ position: [0, 0.55, 6.2], fov: 30 }}
            dpr={[1, 1.35]}
            gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.toneMapping = THREE.ACESFilmicToneMapping
              gl.toneMappingExposure = 1.04
              gl.setClearColor(0x000000, 0)
              gl.domElement.addEventListener('webglcontextlost', () => setWebglOk(false), false)
            }}
          >
            <MobileErrorBoundary onFail={() => setWebglOk(false)}>
              <Suspense fallback={null}>
                <ResponsiveCamera />
                <StudioEnv />
                <ambientLight intensity={0.42} />
                <directionalLight position={[5.5, 6.5, 4.5]} intensity={1.75} color="#fffcf7" />
                <directionalLight position={[-6, 3.5, 2.5]} intensity={0.7} color="#cfe0ff" />
                <directionalLight position={[-1.5, 5, -6]} intensity={0.85} color="#e8eefc" />
                <AutoRotatingPrinter onLoaded={() => setLoaded(true)} onFail={() => setWebglOk(false)} />
                <ContactShadows
                  position={[0, BASE_Y + 0.02, 0]}
                  scale={8.5}
                  far={3.2}
                  blur={2.4}
                  opacity={0.36}
                  color="#181c24"
                  frames={1}
                  resolution={256}
                />
              </Suspense>
            </MobileErrorBoundary>
          </Canvas>
        </div>
      )}
    </div>
  )
}
