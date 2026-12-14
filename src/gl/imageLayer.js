// A single fixed WebGL canvas that redraws registered <img> elements as shader planes:
// rounded corners, a painted reveal on first view, ripples under the pointer, and a bow
// plus colour split while scrolling. The <img> stays in the DOM (alt text, layout, no-GL
// fallback) and is hidden only once its plane is ready.
import { gsap } from 'gsap'
import { getLenis } from '../components/SmoothScroll.jsx'
import { supportsWebGL, prefersReducedMotion } from '../hero/webgl.js'
import { vertex, fragment } from './imageShader.js'

const items = new Map() // img -> item
let THREE = null, renderer = null, scene = null, camera = null, geometry = null
let booting = null, vel = 0, W = 0, H = 0, drewLast = false

export const imageLayerEnabled = () =>
  typeof window !== 'undefined' && !prefersReducedMotion() && supportsWebGL() &&
  window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 900px)').matches

function boot() {
  booting ??= import('three').then((mod) => {
    THREE = mod
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' })
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
    renderer.domElement.className = 'gl-images'
    renderer.domElement.setAttribute('aria-hidden', 'true')
    document.body.appendChild(renderer.domElement)
    scene = new THREE.Scene()
    camera = new THREE.OrthographicCamera(-1, 1, 1, -1, -10, 10)
    geometry = new THREE.PlaneGeometry(1, 1, 32, 32)
    resize()
    window.addEventListener('resize', resize)
    document.documentElement.classList.add('gl-on')
    gsap.ticker.add(tick)
  })
  return booting
}

function resize() {
  W = window.innerWidth; H = window.innerHeight
  renderer.setSize(W, H)
  Object.assign(camera, { left: -W / 2, right: W / 2, top: H / 2, bottom: -H / 2 })
  camera.updateProjectionMatrix()
  for (const it of items.values()) it.radii = null
}

// The element that clips the photo (rounded, overflow hidden). The plane covers the photo's own box
// cut to this clip, so a caption inside the same figure is never painted over.
function frameOf(img) {
  let el = img
  for (let i = 0; i < 3 && el.parentElement; i++) {
    el = el.parentElement
    if (getComputedStyle(el).overflow === 'hidden') return el
  }
  return img
}
const px = (v) => parseFloat(v) || 0
function readRadii(img, frame) {
  const own = getComputedStyle(img)
  const s = [own.borderTopLeftRadius, own.borderTopRightRadius, own.borderBottomLeftRadius, own.borderBottomRightRadius].some(px) ? own : getComputedStyle(frame)
  return [px(s.borderTopRightRadius), px(s.borderBottomRightRadius), px(s.borderTopLeftRadius), px(s.borderBottomLeftRadius)]
}

// A detached copy of the chosen source: a laid-out <img> reports its CSS width, which would
// size the GPU texture wrongly when srcset picked the 2560 file. Same URL, so it comes from cache.
async function create(it) {
  const { img } = it
  const src = new Image()
  src.src = img.currentSrc || img.src
  try { await src.decode() } catch { return }
  if (!items.has(img) || it.mesh) return
  const tex = new THREE.Texture(src)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy())
  tex.needsUpdate = true
  it.u = {
    uTex: { value: tex }, uPlane: { value: new THREE.Vector2(1, 1) }, uImage: { value: new THREE.Vector2(src.naturalWidth, src.naturalHeight) },
    uRadii: { value: new THREE.Vector4() }, uMouse: { value: new THREE.Vector2(0.5, 0.5) },
    uHover: { value: 0 }, uReveal: { value: it.revealed ? 1 : 0 }, uVel: { value: 0 }, uTime: { value: 0 },
  }
  it.mesh = new THREE.Mesh(geometry, new THREE.ShaderMaterial({ vertexShader: vertex, fragmentShader: fragment, uniforms: it.u, transparent: true, depthTest: false }))
  it.mesh.visible = false
  scene.add(it.mesh)
  img.dataset.glLive = ''
}

/** Registers an <img>; returns an unregister function. A no-op when the layer is off. */
export function addImage(img) {
  if (!imageLayerEnabled() || items.has(img)) return () => {}
  const frame = frameOf(img)
  const target = frame.closest('a, button') ?? frame
  const it = { img, frame, target, mesh: null, u: null, radii: null, visible: false, revealed: false }
  items.set(img, it)

  it.io = new IntersectionObserver(([e]) => {
    it.visible = e.isIntersecting
    if (e.isIntersecting && !it.revealed && it.u) reveal(it)
  }, { rootMargin: '15% 0px' })
  it.io.observe(frame)

  const ready = () => boot().then(() => { if (items.has(img) && !it.mesh) create(it).then(() => { if (it.u && it.visible && !it.revealed) reveal(it) }) })
  if (img.complete && img.naturalWidth) ready(); else img.addEventListener('load', ready, { once: true })

  it.enter = () => it.u && gsap.to(it.u.uHover, { value: 1, duration: 0.9, ease: 'power3.out' })
  it.leave = () => it.u && gsap.to(it.u.uHover, { value: 0, duration: 1.1, ease: 'power3.out' })
  it.move = (e) => {
    if (!it.u) return
    const r = frame.getBoundingClientRect()
    gsap.to(it.u.uMouse.value, { x: (e.clientX - r.left) / r.width, y: 1 - (e.clientY - r.top) / r.height, duration: 0.6, ease: 'power2.out' })
  }
  target.addEventListener('pointerenter', it.enter)
  target.addEventListener('pointerleave', it.leave)
  target.addEventListener('pointermove', it.move)

  return () => {
    it.io.disconnect()
    target.removeEventListener('pointerenter', it.enter)
    target.removeEventListener('pointerleave', it.leave)
    target.removeEventListener('pointermove', it.move)
    if (it.mesh) { gsap.killTweensOf([it.u.uHover, it.u.uReveal, it.u.uMouse.value]); scene.remove(it.mesh); it.mesh.material.dispose(); it.u.uTex.value.dispose() }
    delete img.dataset.glLive
    items.delete(img)
  }
}

function reveal(it) {
  it.revealed = true
  gsap.fromTo(it.u.uReveal, { value: 0 }, { value: 1, duration: 1.8, ease: 'power2.inOut', delay: 0.1 })
}

function tick(time) {
  const lenis = getLenis()
  vel += ((lenis ? lenis.velocity : 0) - vel) * 0.12
  if (!items.size) return
  let any = false
  for (const it of items.values()) {
    if (!it.mesh) continue
    if (!it.visible) { it.mesh.visible = false; continue }
    const a = it.img.getBoundingClientRect(), f = it.frame.getBoundingClientRect()
    const l = Math.max(a.left, f.left), t = Math.max(a.top, f.top)
    const r = { left: l, top: t, width: Math.min(a.right, f.right) - l, height: Math.min(a.bottom, f.bottom) - t }
    r.bottom = r.top + r.height
    if (r.width < 2 || r.height < 2 || r.bottom < -100 || r.top > H + 100) { it.mesh.visible = false; continue }
    any = true
    it.mesh.visible = true
    it.mesh.position.set(r.left + r.width / 2 - W / 2, H / 2 - (r.top + r.height / 2), 0)
    it.mesh.scale.set(r.width, r.height, 1)
    it.u.uPlane.value.set(r.width, r.height)
    if (!it.radii) { it.radii = readRadii(it.img, it.frame); it.u.uRadii.value.set(...it.radii) }
    it.u.uVel.value = vel
    it.u.uTime.value = time
  }
  if (any || drewLast) renderer.render(scene, camera) // one extra frame clears the last plane
  drewLast = any
}
