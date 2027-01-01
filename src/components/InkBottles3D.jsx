import { Component, Suspense, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows } from '@react-three/drei'
import * as THREE from 'three'

// ---------------------------------------------------------------------------
// Interactive 3D CMYK Ink Bottles — React Three Fiber / Three.js
// Satisfies brief §5 scene 3 ("Four ink bottles float and pour cyan, magenta,
// yellow and black, which flow into the next section").
//
// Zero external asset downloads: bottle geometry via LatheGeometry, glossy
// translucent physical shell + rich inner liquid, procedural CanvasTexture
// wrap labels, in-memory PMREM studio environment, animated pouring streams.
// Gracefully degrades to the crisp studio photograph if WebGL is unavailable
// or the user prefers reduced motion.
// ---------------------------------------------------------------------------

export const INK_BOTTLES = [
  {
    key: 'C',
    name: 'Cyan',
    code: 'GI-71 C',
    hex: '#00b8e1',
    darkHex: '#007a9c',
    labelBg: '#063344',
    yield: '7,700 pages (colour set)',
    mrpNote: '₹695',
    modelQuery: 'G3730',
    x: -2.25,
    phase: 0,
  },
  {
    key: 'M',
    name: 'Magenta',
    code: 'GI-71 M',
    hex: '#ee0084',
    darkHex: '#a1005a',
    labelBg: '#3e0727',
    yield: '7,700 pages (colour set)',
    mrpNote: '₹695',
    modelQuery: 'G3730',
    x: -0.75,
    phase: 1.4,
  },
  {
    key: 'Y',
    name: 'Yellow',
    code: 'GI-71 Y',
    hex: '#ffd400',
    darkHex: '#b89400',
    labelBg: '#3f3506',
    yield: '7,700 pages (colour set)',
    mrpNote: '₹695',
    modelQuery: 'G3730',
    x: 0.75,
    phase: 2.8,
  },
  {
    key: 'K',
    name: 'Pigment Black',
    code: 'GI-71 BK',
    hex: '#2c2f36',
    darkHex: '#101216',
    labelBg: '#121316',
    yield: '6,000 pages',
    mrpNote: '₹795',
    modelQuery: 'G3730',
    x: 2.25,
    phase: 4.1,
  },
]

function canUseWebGL() {
  if (typeof window === 'undefined') return false
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  try {
    const c = document.createElement('canvas')
    return !!(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/* ---- Build high-res procedural wrap label for each ink bottle ---- */
function makeBottleLabel(meta) {
  const w = 1024
  const h = 384
  const canvas = document.createElement('canvas')
  canvas.width = w
  canvas.height = h
  const ctx = canvas.getContext('2d')

  // Crisp matte pearl label base
  ctx.fillStyle = '#f5f4f0'
  ctx.fillRect(0, 0, w, h)

  // Deep color band across lower half
  ctx.fillStyle = meta.hex === '#2c2f36' ? '#17191d' : meta.hex
  ctx.fillRect(0, 218, w, 118)

  // Thin metallic accent trim
  ctx.fillStyle = 'rgba(255,255,255,0.28)'
  ctx.fillRect(0, 214, w, 5)
  ctx.fillStyle = '#141416'
  ctx.fillRect(0, 336, w, 48)

  // Subtle horizontal registration ticks
  ctx.strokeStyle = 'rgba(20,20,22,0.12)'
  ctx.lineWidth = 2
  for (let i = 0; i < 6; i++) {
    ctx.beginPath()
    ctx.moveTo(40, 32 + i * 28)
    ctx.lineTo(w - 40, 32 + i * 28)
    ctx.stroke()
  }

  // Front-facing typography (centered at u = 0.5 → x = 512)
  const drawFace = (cx) => {
    ctx.textAlign = 'center'
    ctx.fillStyle = '#141416'
    ctx.font = '800 54px Inter, Manrope, system-ui, sans-serif'
    ctx.fillText(meta.code.split(' ')[0], cx, 108)

    ctx.fillStyle = '#55555c'
    ctx.font = '700 26px Inter, Manrope, system-ui, sans-serif'
    ctx.fillText('GENUINE MEGA INK', cx, 152)

    ctx.fillStyle = '#141416'
    ctx.font = '700 22px Inter, Manrope, system-ui, sans-serif'
    ctx.fillText(meta.name.toUpperCase(), cx, 190)

    // Giant C / M / Y / K letter on color band
    ctx.fillStyle = meta.key === 'Y' ? 'rgba(20,20,22,0.9)' : '#ffffff'
    ctx.font = '900 92px Inter, Manrope, system-ui, sans-serif'
    ctx.fillText(meta.key, cx, 309)

    // Bottom dark band text
    ctx.fillStyle = 'rgba(255,255,255,0.85)'
    ctx.font = '600 20px Inter, Manrope, system-ui, sans-serif'
    ctx.fillText('JAIPUR · MRP ' + meta.mrpNote, cx, 368)
  }

  drawFace(w * 0.5)
  drawFace(0)
  drawFace(w)

  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  tex.needsUpdate = true
  return tex
}

/* ---- Build realistic contoured bottle profile (LatheGeometry) ---- */
function makeBottleGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.38, 0.0),
    new THREE.Vector2(0.46, 0.04),
    new THREE.Vector2(0.48, 0.14),
    new THREE.Vector2(0.48, 1.24),
    new THREE.Vector2(0.465, 1.38),
    new THREE.Vector2(0.36, 1.56),
    new THREE.Vector2(0.24, 1.7),
    new THREE.Vector2(0.21, 1.82),
    new THREE.Vector2(0.21, 2.02),
    new THREE.Vector2(0.18, 2.06),
  ]
  return new THREE.LatheGeometry(pts, 48)
}

function makeLiquidGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.05),
    new THREE.Vector2(0.37, 0.05),
    new THREE.Vector2(0.435, 0.09),
    new THREE.Vector2(0.44, 0.16),
    new THREE.Vector2(0.44, 1.16),
    new THREE.Vector2(0.41, 1.22),
    new THREE.Vector2(0.0, 1.22),
  ]
  return new THREE.LatheGeometry(pts, 36)
}

function makeCapGeometry() {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.255, 0.0),
    new THREE.Vector2(0.26, 0.06),
    new THREE.Vector2(0.26, 0.42),
    new THREE.Vector2(0.23, 0.48),
    new THREE.Vector2(0.12, 0.5),
    new THREE.Vector2(0.0, 0.5),
  ]
  return new THREE.LatheGeometry(pts, 36)
}

/* ---- In-memory PMREM studio reflections (zero HDR download) ---- */
function DarkStudioEnv() {
  const gl = useThree((s) => s.gl)
  const scene = useThree((s) => s.scene)
  useEffect(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 128
    const g = c.getContext('2d')
    const grad = g.createLinearGradient(0, 0, 0, 128)
    grad.addColorStop(0, '#2c2f3a')
    grad.addColorStop(0.45, '#191b22')
    grad.addColorStop(0.7, '#0d0e12')
    grad.addColorStop(1, '#1a1c22')
    g.fillStyle = grad
    g.fillRect(0, 0, 256, 128)
    // Bright studio softboxes for crisp glossy bottle specular bands
    g.fillStyle = 'rgba(255,255,255,0.95)'
    g.fillRect(22, 16, 40, 72)
    g.fillRect(184, 18, 36, 70)
    g.fillStyle = 'rgba(255,255,255,0.75)'
    g.fillRect(92, 6, 72, 18)
    g.fillStyle = 'rgba(180,220,255,0.45)'
    g.fillRect(128, 86, 44, 24)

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

/* ---- Animated droplet stream beneath each bottle ---- */
function PourDroplets({ color, active, phase }) {
  const dropRefs = useRef([])
  useFrame((state) => {
    const t = state.clock.elapsedTime + phase
    dropRefs.current.forEach((mesh, i) => {
      if (!mesh) return
      const cycle = ((t * (active ? 1.4 : 0.85) + i * 0.34) % 1)
      const y = -0.15 - cycle * 1.35
      mesh.position.y = y
      const s = active ? 1.18 - cycle * 0.45 : 0.85 - cycle * 0.38
      mesh.scale.set(s * 0.72, s * 1.35, s * 0.72)
      mesh.material.opacity = cycle < 0.12 ? cycle * 7 : cycle > 0.82 ? (1 - cycle) * 4.5 : 0.9
    })
  })
  return (
    <group position={[0, -0.05, 0]}>
      {[0, 1, 2].map((i) => (
        <mesh
          key={i}
          ref={(el) => (dropRefs.current[i] = el)}
          position={[0, -0.4 - i * 0.35, 0]}
        >
          <sphereGeometry args={[0.058, 16, 16]} />
          <meshPhysicalMaterial
            color={color}
            emissive={color}
            emissiveIntensity={active ? 0.65 : 0.25}
            roughness={0.08}
            metalness={0.05}
            clearcoat={1}
            transparent
            opacity={0.85}
          />
        </mesh>
      ))}
    </group>
  )
}

/* ---- Single interactive 3D bottle ---- */
function InkBottleMesh({ meta, geometries, selected, onSelect, pointerRef }) {
  const groupRef = useRef()
  const [hovered, setHovered] = useState(false)
  const labelTex = useMemo(() => makeBottleLabel(meta), [meta])
  const isLit = hovered || selected

  useEffect(() => {
    return () => labelTex.dispose()
  }, [labelTex])

  useFrame((state, delta) => {
    const g = groupRef.current
    if (!g) return
    const t = state.clock.elapsedTime
    const bob = Math.sin(t * 1.15 + meta.phase) * 0.1
    const targetY = bob + (isLit ? 0.24 : 0)
    const targetZ = isLit ? 0.55 : 0
    const targetRotZ = Math.sin(t * 0.85 + meta.phase) * 0.045 + (isLit ? -0.11 : 0)
    const targetRotY =
      Math.PI * 0.5 +
      Math.sin(t * 0.55 + meta.phase) * 0.2 +
      pointerRef.current.x * 0.35 +
      (isLit ? 0.28 : 0)
    const targetRotX = 0.08 + pointerRef.current.y * 0.14 + (isLit ? 0.08 : 0)

    const k = Math.min(1, delta * 5.5)
    g.position.y += (targetY - g.position.y) * k
    g.position.z += (targetZ - g.position.z) * k
    g.rotation.z += (targetRotZ - g.rotation.z) * k
    g.rotation.y += (targetRotY - g.rotation.y) * k
    g.rotation.x += (targetRotX - g.rotation.x) * k
  })

  const streamColor = meta.key === 'K' ? '#7a8090' : meta.hex

  return (
    <group
      position={[meta.x, 0, 0]}
      onPointerOver={(e) => {
        e.stopPropagation()
        setHovered(true)
        document.body.style.cursor = 'pointer'
      }}
      onPointerOut={() => {
        setHovered(false)
        document.body.style.cursor = ''
      }}
      onClick={(e) => {
        e.stopPropagation()
        onSelect?.(meta.key)
      }}
    >
      <group ref={groupRef} position={[0, 0, 0]} rotation={[0.08, Math.PI * 0.5, 0]}>
        <group position={[0, -0.95, 0]}>
          {/* Inner glossy liquid ink */}
          <mesh geometry={geometries.liquid}>
            <meshPhysicalMaterial
              color={meta.hex}
              emissive={meta.darkHex}
              emissiveIntensity={isLit ? 0.45 : 0.18}
              roughness={0.08}
              metalness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.05}
            />
          </mesh>

          {/* Outer translucent resin bottle shell */}
          <mesh geometry={geometries.shell}>
            <meshPhysicalMaterial
              color="#eef3f8"
              transparent
              opacity={0.34}
              roughness={0.06}
              metalness={0.04}
              clearcoat={1}
              clearcoatRoughness={0.04}
              reflectivity={0.95}
              depthWrite={false}
            />
          </mesh>

          {/* Wrap-around crisp product label */}
          <mesh position={[0, 0.72, 0]} rotation={[0, -Math.PI * 0.5, 0]}>
            <cylinderGeometry args={[0.486, 0.486, 0.74, 48, 1, true]} />
            <meshStandardMaterial
              map={labelTex}
              roughness={0.38}
              metalness={0.08}
            />
          </mesh>

          {/* Neck collar ring in signature color */}
          <mesh position={[0, 1.84, 0]}>
            <cylinderGeometry args={[0.23, 0.245, 0.08, 36]} />
            <meshPhysicalMaterial
              color={meta.hex}
              roughness={0.2}
              metalness={0.15}
              clearcoat={0.8}
            />
          </mesh>

          {/* Glossy fluted cap */}
          <mesh geometry={geometries.cap} position={[0, 1.88, 0]}>
            <meshPhysicalMaterial
              color={meta.key === 'K' ? '#202227' : meta.hex}
              roughness={0.18}
              metalness={0.18}
              clearcoat={1}
              clearcoatRoughness={0.08}
            />
          </mesh>

          {/* Subtle glowing under-rim pool */}
          <mesh position={[0, -0.02, 0]} rotation={[-Math.PI / 2, 0, 0]}>
            <ringGeometry args={[0.22, 0.54, 40]} />
            <meshBasicMaterial
              color={streamColor}
              transparent
              opacity={isLit ? 0.55 : 0.2}
            />
          </mesh>
        </group>
      </group>

      {/* Subtle pouring ink droplets descending from bottle into the pool below */}
      <group position={[0, -0.95, 0]}>
        <PourDroplets color={streamColor} active={isLit} phase={meta.phase} />
      </group>
    </group>
  )
}

/* ---- Automatically fits all 4 CMYK bottles inside ANY viewport aspect ---- */
function ResponsiveBottleCamera() {
  const camera = useThree((s) => s.camera)
  const size = useThree((s) => s.size)
  useEffect(() => {
    const aspect = size.width / Math.max(size.height, 1)
    const vFov = (camera.fov * Math.PI) / 180
    const halfTanV = Math.tan(vFov / 2)
    const halfTanH = halfTanV * aspect
    // Span covers all 4 bottles (x: -2.25..+2.25 + radius 0.48) + side breathing room
    const needW = size.width < 520 ? 6.25 : 6.0
    const needH = size.width < 520 ? 3.5 : 3.45
    const dW = needW / 2 / Math.max(halfTanH, 0.01)
    const dH = needH / 2 / Math.max(halfTanV, 0.01)
    const z = Math.max(6.2, dW, dH)
    camera.position.set(0, 0.16, z)
    camera.lookAt(0, -0.02, 0)
    camera.updateProjectionMatrix()
  }, [camera, size.width, size.height])
  return null
}

function BottleScene({ selectedKey, onSelect }) {
  const pointerRef = useRef({ x: 0, y: 0 })
  const geometries = useMemo(
    () => ({
      shell: makeBottleGeometry(),
      liquid: makeLiquidGeometry(),
      cap: makeCapGeometry(),
    }),
    []
  )

  useEffect(() => {
    return () => {
      geometries.shell.dispose()
      geometries.liquid.dispose()
      geometries.cap.dispose()
    }
  }, [geometries])

  useEffect(() => {
    const onMove = (e) => {
      pointerRef.current.x = (e.clientX / innerWidth - 0.5) * 2
      pointerRef.current.y = (e.clientY / innerHeight - 0.5) * 2
    }
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => window.removeEventListener('pointermove', onMove)
  }, [])

  return (
    <>
      <ResponsiveBottleCamera />
      <DarkStudioEnv />
      <ambientLight intensity={0.45} />
      <directionalLight position={[4, 6, 6]} intensity={2.2} color="#ffffff" />
      <directionalLight position={[-5, 3, 4]} intensity={1.1} color="#cce8ff" />
      <pointLight position={[-2.6, 0.4, 2.2]} color="#00b8e1" intensity={8} distance={7} decay={2} />
      <pointLight position={[-0.6, 0.4, 2.2]} color="#ee0084" intensity={6} distance={7} decay={2} />
      <pointLight position={[1.0, 0.4, 2.2]} color="#ffd400" intensity={5} distance={7} decay={2} />
      <pointLight position={[2.8, 0.6, 2.4]} color="#dfe5f2" intensity={6} distance={7} decay={2} />

      <group position={[0, 0.28, 0]}>
        {INK_BOTTLES.map((b) => (
          <InkBottleMesh
            key={b.key}
            meta={b}
            geometries={geometries}
            selected={selectedKey === b.key}
            onSelect={onSelect}
            pointerRef={pointerRef}
          />
        ))}
      </group>

      <ContactShadows
        position={[0, -1.65, 0]}
        scale={9.5}
        far={3.5}
        blur={2.6}
        opacity={0.55}
        color="#000000"
        frames={1}
        resolution={256}
      />
    </>
  )
}

class BottleErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { ok: true }
  }
  static getDerivedStateFromError() {
    return { ok: false }
  }
  render() {
    return this.state.ok ? this.props.children : this.props.fallback
  }
}

function FallbackBottles() {
  return (
    <div className="ink-3d-fallback">
      <img
        src="/images/studio/cat-ink-bottles.webp"
        alt="Four Canon CMYK ink refill bottles"
        loading="lazy"
      />
    </div>
  )
}

export default function InkBottles3D({ selectedKey, onSelect }) {
  const wrapRef = useRef(null)
  const [webgl, setWebgl] = useState(false)
  const [near, setNear] = useState(false)
  const [inView, setInView] = useState(false)
  const isCoarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches

  useEffect(() => {
    setWebgl(canUseWebGL())
    return () => {
      document.body.style.cursor = ''
    }
  }, [])

  // Only mount & tick the 3D ink bottles canvas when near/inside the viewport
  // so hero scrolling stays locked at 60fps on low-cost Android, iOS & MacBook.
  useEffect(() => {
    const el = wrapRef.current
    if (!el || !webgl) return
    const ioNear = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setNear(true)
      },
      { rootMargin: '420px 0px' }
    )
    const ioVis = new IntersectionObserver(
      ([e]) => setInView(e.isIntersecting),
      { threshold: 0.05 }
    )
    ioNear.observe(el)
    ioVis.observe(el)
    return () => {
      ioNear.disconnect()
      ioVis.disconnect()
    }
  }, [webgl])

  if (!webgl) {
    return <FallbackBottles />
  }

  return (
    <div ref={wrapRef} className="ink-3d-stage" role="region" aria-label="Interactive 3D CMYK ink bottles">
      <div className="ink-3d-canvas-wrap">
        <div className="ink-3d-glow" aria-hidden />
        {near ? (
          <BottleErrorBoundary fallback={<FallbackBottles />}>
            <Canvas
              frameloop={inView ? 'always' : 'demand'}
              camera={{ position: [0, 0.2, 6.45], fov: 35 }}
              dpr={isCoarse ? [1, 1.25] : [1, 1.5]}
              gl={{ antialias: !isCoarse, alpha: true, powerPreference: 'high-performance' }}
              onCreated={({ gl }) => {
                gl.toneMapping = THREE.ACESFilmicToneMapping
                gl.toneMappingExposure = 1.08
                gl.setClearColor(0x000000, 0)
              }}
            >
              <Suspense fallback={null}>
                <BottleScene selectedKey={selectedKey} onSelect={onSelect} />
              </Suspense>
            </Canvas>
          </BottleErrorBoundary>
        ) : (
          <FallbackBottles />
        )}
      </div>
      <div className="ink-3d-hint" aria-hidden>
        Click any bottle to theme the whole website
      </div>
    </div>
  )
}
