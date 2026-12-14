import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'
import { audio } from '../../lib/audio'
import type { Accent } from '../../lib/types'

interface LiquidOrbProps {
  accent: Accent
  motion: boolean
  className?: string
}

const NOISE = `
vec3 mod289(vec3 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 mod289(vec4 x) { return x - floor(x * (1.0 / 289.0)) * 289.0; }
vec4 permute(vec4 x) { return mod289(((x * 34.0) + 1.0) * x); }
vec4 taylorInvSqrt(vec4 r) { return 1.79284291400159 - 0.85373472095314 * r; }
float snoise(vec3 v) {
  const vec2 C = vec2(1.0 / 6.0, 1.0 / 3.0);
  const vec4 D = vec4(0.0, 0.5, 1.0, 2.0);
  vec3 i = floor(v + dot(v, C.yyy));
  vec3 x0 = v - i + dot(i, C.xxx);
  vec3 g = step(x0.yzx, x0.xyz);
  vec3 l = 1.0 - g;
  vec3 i1 = min(g.xyz, l.zxy);
  vec3 i2 = max(g.xyz, l.zxy);
  vec3 x1 = x0 - i1 + C.xxx;
  vec3 x2 = x0 - i2 + C.yyy;
  vec3 x3 = x0 - D.yyy;
  i = mod289(i);
  vec4 p = permute(permute(permute(
    i.z + vec4(0.0, i1.z, i2.z, 1.0))
    + i.y + vec4(0.0, i1.y, i2.y, 1.0))
    + i.x + vec4(0.0, i1.x, i2.x, 1.0));
  float n_ = 0.142857142857;
  vec3 ns = n_ * D.wyz - D.xzx;
  vec4 j = p - 49.0 * floor(p * ns.z * ns.z);
  vec4 x_ = floor(j * ns.z);
  vec4 y_ = floor(j - 7.0 * x_);
  vec4 x = x_ * ns.x + ns.yyyy;
  vec4 y = y_ * ns.x + ns.yyyy;
  vec4 h = 1.0 - abs(x) - abs(y);
  vec4 b0 = vec4(x.xy, y.xy);
  vec4 b1 = vec4(x.zw, y.zw);
  vec4 s0 = floor(b0) * 2.0 + 1.0;
  vec4 s1 = floor(b1) * 2.0 + 1.0;
  vec4 sh = -step(h, vec4(0.0));
  vec4 a0 = b0.xzyw + s0.xzyw * sh.xxyy;
  vec4 a1 = b1.xzyw + s1.xzyw * sh.zzww;
  vec3 p0 = vec3(a0.xy, h.x);
  vec3 p1 = vec3(a0.zw, h.y);
  vec3 p2 = vec3(a1.xy, h.z);
  vec3 p3 = vec3(a1.zw, h.w);
  vec4 norm = taylorInvSqrt(vec4(dot(p0, p0), dot(p1, p1), dot(p2, p2), dot(p3, p3)));
  p0 *= norm.x;
  p1 *= norm.y;
  p2 *= norm.z;
  p3 *= norm.w;
  vec4 m = max(0.6 - vec4(dot(x0, x0), dot(x1, x1), dot(x2, x2), dot(x3, x3)), 0.0);
  m = m * m;
  return 42.0 * dot(m * m, vec4(dot(p0, x0), dot(p1, x1), dot(p2, x2), dot(p3, x3)));
}
`

const VERTEX = `
uniform float uTime;
uniform float uLevel;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;
${NOISE}
void main() {
  vec3 pos = position;
  float n = snoise(pos * 1.7 + vec3(0.0, uTime * 0.075, 0.0));
  float n2 = snoise(pos * 4.1 - vec3(uTime * 0.045, 0.0, uTime * 0.02));
  float breathe = sin(uTime * 0.55) * 0.006;
  vNoise = n;
  pos += normal * ((n * 0.68 + n2 * 0.32) * (0.024 + uLevel * 0.075) + breathe);
  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  vNormal = normalize(normalMatrix * normal);
  vViewDir = normalize(-mv.xyz);
  gl_Position = projectionMatrix * mv;
}
`

const SURFACE = `
uniform vec3 uA;
uniform vec3 uB;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;
void main() {
  vec3 N = normalize(vNormal);
  vec3 V = normalize(vViewDir);
  float facing = clamp(dot(N, V), 0.0, 1.0);
  float fres = pow(1.0 - facing, 2.4);
  vec3 base = mix(uA, uB, clamp(vNoise * 0.6 + 0.5, 0.0, 1.0));
  vec3 lightDir = normalize(vec3(-0.55, 0.85, 0.7));
  float spec = pow(max(dot(reflect(-lightDir, N), V), 0.0), 18.0);
  float glow = max(dot(N, lightDir), 0.0);
  vec3 color = vec3(0.016, 0.02, 0.034);
  color += base * (0.04 + fres * 0.95);
  color += mix(uA, uB, 0.35) * glow * 0.09;
  color += vec3(1.0, 0.95, 0.88) * spec * 0.5;
  color += base * pow(fres, 4.0) * 0.8;
  gl_FragColor = vec4(color, 1.0);
}
`

const HALO = `
uniform vec3 uA;
uniform vec3 uB;
uniform float uLevel;
varying vec3 vNormal;
varying vec3 vViewDir;
varying float vNoise;
void main() {
  float facing = abs(dot(normalize(vNormal), normalize(vViewDir)));
  float rim = pow(1.0 - facing, 3.4);
  vec3 base = mix(uA, uB, clamp(vNoise * 0.5 + 0.5, 0.0, 1.0));
  gl_FragColor = vec4(base * rim * (0.85 + uLevel * 1.4), rim * 0.9);
}
`

interface Tinted {
  color: THREE.Color
  pick: 'a' | 'b'
}

export function LiquidOrb({ accent, motion, className = '' }: LiquidOrbProps) {
  const hostRef = useRef<HTMLDivElement | null>(null)
  const uniformsRef = useRef<Record<string, THREE.IUniform> | null>(null)
  const tintedRef = useRef<Tinted[]>([])
  const repaintRef = useRef<(() => void) | null>(null)
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    const uniforms = uniformsRef.current
    if (uniforms) {
      ;(uniforms.uA.value as THREE.Color).set(accent.a)
      ;(uniforms.uB.value as THREE.Color).set(accent.b)
    }
    for (const tinted of tintedRef.current) {
      tinted.color.set(tinted.pick === 'a' ? accent.a : accent.b)
    }
    repaintRef.current?.()
  }, [accent])

  useEffect(() => {
    const host = hostRef.current
    if (!host) return

    let renderer: THREE.WebGLRenderer
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      })
    } catch {
      setFailed(true)
      return
    }

    const compact = window.innerWidth < 720
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, compact ? 1.5 : 1.9))
    renderer.outputColorSpace = THREE.SRGBColorSpace
    renderer.domElement.style.position = 'absolute'
    renderer.domElement.style.inset = '0'
    renderer.domElement.style.width = '100%'
    renderer.domElement.style.height = '100%'
    renderer.domElement.style.display = 'block'
    host.appendChild(renderer.domElement)

    const scene = new THREE.Scene()
    const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100)
    camera.position.set(0, 0, 5.2)

    const group = new THREE.Group()
    group.rotation.set(0.16, -0.2, -0.06)
    scene.add(group)

    const uniforms: Record<string, THREE.IUniform> = {
      uTime: { value: 0 },
      uLevel: { value: 0 },
      uA: { value: new THREE.Color(accent.a) },
      uB: { value: new THREE.Color(accent.b) },
    }
    uniformsRef.current = uniforms
    tintedRef.current = []

    const surface = new THREE.Mesh(
      new THREE.SphereGeometry(0.95, compact ? 96 : 144, compact ? 96 : 144),
      new THREE.ShaderMaterial({ uniforms, vertexShader: VERTEX, fragmentShader: SURFACE }),
    )
    group.add(surface)

    const halo = new THREE.Mesh(
      new THREE.SphereGeometry(0.995, compact ? 64 : 96, compact ? 64 : 96),
      new THREE.ShaderMaterial({
        uniforms,
        vertexShader: VERTEX,
        fragmentShader: HALO,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    )
    group.add(halo)

    const rings: THREE.Mesh[] = []
    const ringSpecs: Array<{ radius: number; tilt: [number, number, number]; opacity: number; spin: number; pick: 'a' | 'b' }> = [
      { radius: 1.34, tilt: [1.32, 0.1, 0.16], opacity: 0.5, spin: 0.0014, pick: 'a' },
      { radius: 1.6, tilt: [1.18, -0.42, -0.32], opacity: 0.32, spin: -0.0009, pick: 'b' },
      { radius: 1.86, tilt: [1.5, 0.55, 0.1], opacity: 0.18, spin: 0.0006, pick: 'a' },
    ]
    for (const spec of ringSpecs) {
      const material = new THREE.MeshBasicMaterial({
        color: spec.pick === 'a' ? accent.a : accent.b,
        transparent: true,
        opacity: spec.opacity,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      })
      const ring = new THREE.Mesh(new THREE.TorusGeometry(spec.radius, 0.0032, 6, compact ? 140 : 240), material)
      ring.rotation.set(...spec.tilt)
      ring.userData.spin = spec.spin
      rings.push(ring)
      group.add(ring)
      tintedRef.current.push({ color: material.color, pick: spec.pick })

      const node = new THREE.Mesh(
        new THREE.SphereGeometry(0.012, 8, 8),
        new THREE.MeshBasicMaterial({
          color: spec.pick === 'a' ? accent.a : accent.b,
          transparent: true,
          opacity: 0.85,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
        }),
      )
      node.position.set(spec.radius, 0, 0)
      ring.add(node)
      tintedRef.current.push({ color: node.material.color, pick: spec.pick })
    }

    const count = compact ? 150 : 320
    const positions = new Float32Array(count * 3)
    for (let i = 0; i < count; i += 1) {
      const radius = 1.18 + Math.random() * 1.05
      const theta = Math.random() * Math.PI * 2
      const phi = Math.acos(2 * Math.random() - 1)
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta)
      positions[i * 3 + 1] = radius * Math.cos(phi) * 0.72
      positions[i * 3 + 2] = radius * Math.sin(phi) * Math.sin(theta)
    }
    const particleGeometry = new THREE.BufferGeometry()
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3))
    const particleMaterial = new THREE.PointsMaterial({
      color: accent.b,
      size: 0.016,
      transparent: true,
      opacity: 0.5,
      sizeAttenuation: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    })
    const particles = new THREE.Points(particleGeometry, particleMaterial)
    group.add(particles)
    tintedRef.current.push({ color: particleMaterial.color, pick: 'b' })

    const pointer = { x: 0, y: 0 }
    const onPointerMove = (event: PointerEvent) => {
      pointer.x = (event.clientX / window.innerWidth) * 2 - 1
      pointer.y = (event.clientY / window.innerHeight) * 2 - 1
    }
    window.addEventListener('pointermove', onPointerMove, { passive: true })

    const resize = () => {
      const width = host.clientWidth
      const height = host.clientHeight
      if (width === 0 || height === 0) return
      renderer.setSize(width, height, false)
      camera.aspect = width / height
      camera.updateProjectionMatrix()
      if (!motion) renderer.render(scene, camera)
    }
    const observer = new ResizeObserver(resize)
    observer.observe(host)
    resize()

    const clock = new THREE.Clock()
    let frame = 0
    let visible = true
    let smoothedLevel = 0

    const render = () => {
      const time = clock.getElapsedTime()
      uniforms.uTime.value = time
      const level = audio.level()
      smoothedLevel += (level - smoothedLevel) * 0.08
      uniforms.uLevel.value = smoothedLevel

      group.rotation.y += (pointer.x * 0.3 - group.rotation.y) * 0.035 + 0.0015
      group.rotation.x += (pointer.y * 0.18 + 0.12 - group.rotation.x) * 0.04
      for (const ring of rings) {
        ring.rotation.z += ring.userData.spin as number
      }
      particles.rotation.y = -time * 0.016
      particles.rotation.x = Math.sin(time * 0.07) * 0.12
      group.scale.setScalar(1 + Math.sin(time * 0.6) * 0.008 + smoothedLevel * 0.03)
      renderer.render(scene, camera)
    }

    repaintRef.current = () => {
      if (!motion) renderer.render(scene, camera)
    }

    const stop = () => {
      if (frame !== 0) {
        cancelAnimationFrame(frame)
        frame = 0
      }
    }

    const start = () => {
      if (!motion || frame !== 0 || !visible) return
      clock.start()
      const loop = () => {
        render()
        frame = requestAnimationFrame(loop)
      }
      frame = requestAnimationFrame(loop)
    }

    if (motion) {
      start()
    } else {
      renderer.render(scene, camera)
    }

    const intersection = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false
        if (visible) start()
        else stop()
      },
      { threshold: 0.02 },
    )
    intersection.observe(host)

    const onVisibility = () => {
      if (document.hidden) stop()
      else start()
    }
    document.addEventListener('visibilitychange', onVisibility)

    return () => {
      stop()
      observer.disconnect()
      intersection.disconnect()
      document.removeEventListener('visibilitychange', onVisibility)
      window.removeEventListener('pointermove', onPointerMove)
      uniformsRef.current = null
      tintedRef.current = []
      repaintRef.current = null
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose()
          const material = object.material
          if (Array.isArray(material)) material.forEach((item) => item.dispose())
          else material.dispose()
        }
      })
      renderer.dispose()
      renderer.domElement.remove()
    }
  }, [motion])

  return (
    <div
      ref={hostRef}
      aria-hidden="true"
      className={`orb-stage relative ${className}`}
    >
      {failed ? (
        <div className="absolute inset-[13%] grid place-items-center">
          <div className="h-[86%] w-[86%] rounded-full border border-white/[0.09] bg-[radial-gradient(circle_at_36%_30%,rgba(255,255,255,0.16),rgba(255,255,255,0.03)_40%,rgba(5,7,13,0.96)_74%)] shadow-[0_0_120px_-20px_rgba(240,213,171,0.5),inset_0_0_60px_rgba(255,255,255,0.05)]" />
        </div>
      ) : null}
    </div>
  )
}
