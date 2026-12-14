import { useEffect, useRef, useState } from 'react'
import { stepMix } from './mix.js'
import * as heroShaderSync from './heroShader.js'
import { supportsWebGL, prefersReducedMotion } from './webgl.js'
import './hero-video.css'

const src = (name) => {
  const small = typeof window !== 'undefined' && window.innerWidth < 900
  return `/media/video/${name}${small ? '-720' : ''}.mp4`
}

/**
 * The house at noon and at night, frame-matched films drawn through one shader.
 * mode: 'day' | 'night'. origin: [x, y] in 0..1 (y up) where the night wipe starts.
 * Falls back to two stacked <video>s with a CSS circle wipe when WebGL is missing or motion is reduced.
 */
export default function HeroVideo({ mode = 'day', origin = [0.85, 0.15] }) {
  const host = useRef(null)
  const dayRef = useRef(null)
  const nightRef = useRef(null)
  const target = useRef(0)
  const originRef = useRef(origin)
  const [gl, setGl] = useState(false)
  const [ready, setReady] = useState(false)
  const [still, setStill] = useState(false)

  target.current = mode === 'night' ? 1 : 0
  originRef.current = origin

  useEffect(() => {
    const reduced = prefersReducedMotion()
    setStill(reduced)
    setGl(!reduced && supportsWebGL())
  }, [])

  // keep the night film on the day film's clock
  useEffect(() => {
    if (still) return
    const day = dayRef.current, night = nightRef.current
    if (!day || !night) return
    const sync = () => { if (Math.abs(night.currentTime - day.currentTime) > 0.12) night.currentTime = day.currentTime }
    day.addEventListener('timeupdate', sync)
    for (const v of [day, night]) { try { Promise.resolve(v.play?.()).catch(() => {}) } catch { /* autoplay refused: poster stays */ } }
    return () => day.removeEventListener('timeupdate', sync)
  }, [still, gl])

  useEffect(() => {
    if (!gl) return
    let disposed = false, raf = 0, cleanup = () => {}
    import('three').then((THREE) => {
      if (disposed) return
      const el = host.current
      const renderer = new THREE.WebGLRenderer({ antialias: false, powerPreference: 'high-performance' })
      renderer.outputColorSpace = THREE.LinearSRGBColorSpace
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.75))
      el.appendChild(renderer.domElement)
      renderer.domElement.className = 'hero-canvas'

      const tex = (v) => { const t = new THREE.VideoTexture(v); t.colorSpace = THREE.NoColorSpace; t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; return t }
      const { vertex, fragment } = heroShaderSync
      const uniforms = {
        uDay: { value: tex(dayRef.current) }, uNight: { value: tex(nightRef.current) },
        uMix: { value: target.current }, uOrigin: { value: new THREE.Vector2(...originRef.current) },
        uMouse: { value: new THREE.Vector2() }, uRes: { value: new THREE.Vector2(1, 1) },
        uVideoAspect: { value: 16 / 9 }, uTime: { value: 0 },
      }
      const mat = new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms, depthTest: false })
      const scene = new THREE.Scene()
      scene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), mat))
      const cam = new THREE.Camera()

      const resize = () => {
        const { width, height } = el.getBoundingClientRect()
        renderer.setSize(width, height, false)
        uniforms.uRes.value.set(width, height)
      }
      const ro = new ResizeObserver(resize); ro.observe(el); resize()

      const mouse = { x: 0, y: 0 }
      const onMove = (e) => { const r = el.getBoundingClientRect(); mouse.x = ((e.clientX - r.left) / r.width) * 2 - 1; mouse.y = -(((e.clientY - r.top) / r.height) * 2 - 1) }
      window.addEventListener('pointermove', onMove, { passive: true })

      let visible = true
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)

      const onFrame = () => setReady(true)
      dayRef.current.addEventListener('playing', onFrame, { once: true })
      if (dayRef.current.readyState >= 3) setReady(true)

      const onLost = (e) => { e.preventDefault(); setGl(false) }
      renderer.domElement.addEventListener('webglcontextlost', onLost)

      let last = performance.now(), mix = target.current
      const tick = (now) => {
        raf = requestAnimationFrame(tick)
        const dt = Math.min(0.1, (now - last) / 1000); last = now
        if (!visible) return
        mix = stepMix(mix, target.current, dt, 0.7)
        uniforms.uMix.value = mix
        if (import.meta.env.DEV) { window.__heroMix = mix; if (typeof window.__heroForceMix === 'number') uniforms.uMix.value = window.__heroForceMix }
        uniforms.uOrigin.value.set(...originRef.current)
        uniforms.uMouse.value.x += (mouse.x - uniforms.uMouse.value.x) * 0.05
        uniforms.uMouse.value.y += (mouse.y - uniforms.uMouse.value.y) * 0.05
        uniforms.uTime.value = now / 1000
        renderer.render(scene, cam)
      }
      raf = requestAnimationFrame(tick)

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect()
        window.removeEventListener('pointermove', onMove)
        uniforms.uDay.value.dispose(); uniforms.uNight.value.dispose(); mat.dispose()
        renderer.dispose(); renderer.domElement.remove()
      }
    })
    return () => { disposed = true; cleanup() }
  }, [gl])

  const [ox, oy] = origin
  return (
    <div
      ref={host}
      className={`hero-media ${gl ? 'is-gl' : 'is-css'} ${ready ? 'is-ready' : ''}`}
      data-mode={mode}
      style={{ '--ox': `${ox * 100}%`, '--oy': `${(1 - oy) * 100}%` }}
      {...(!gl ? { 'data-hero-fallback': '' } : {})}
      aria-hidden="true"
    >
      <video ref={dayRef} className="hero-src hero-src--day" poster="/media/video/day.jpg" src={still ? undefined : src('day')}
        muted loop playsInline autoPlay={!still} preload="auto" crossOrigin="anonymous" />
      <video ref={nightRef} className="hero-src hero-src--night" poster="/media/video/night.jpg" src={still ? undefined : src('night')}
        muted loop playsInline autoPlay={!still} preload="auto" crossOrigin="anonymous" />
    </div>
  )
}

