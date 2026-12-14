import { useEffect, useRef, useState } from 'react'
import { Mark, MARK_DOTS } from './Logo.jsx'
import { supportsWebGL, prefersReducedMotion } from '../hero/webgl.js'

// The Kolam mark's single line, in SVG units (y down). Arc = the doorway.
function markPoints() {
  const pts = [[50, 10], [86, 40], [86, 88], [62, 88], [62, 70]]
  for (let i = 1; i <= 16; i++) { const a = (i / 16) * Math.PI; pts.push([50 + 12 * Math.cos(a), 70 - 12 * Math.sin(a)]) }
  pts.push([38, 88], [14, 88], [14, 40], [50, 10])
  return pts
}

/** The mark as a copper rod and six copper beads, turning slowly; follows the pointer a little. */
export default function LogoMark3D({ className = '' }) {
  const host = useRef(null)
  const [gl, setGl] = useState(false)

  useEffect(() => { setGl(!prefersReducedMotion() && supportsWebGL()) }, [])

  useEffect(() => {
    if (!gl) return
    let disposed = false, cleanup = () => {}
    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]).then(([THREE, { RoomEnvironment }]) => {
      if (disposed) return
      const el = host.current
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.15
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 50)
      cam.position.set(0, 0, 5.2)

      const to3 = ([x, y]) => new THREE.Vector3((x - 50) * 0.022, (50 - y) * 0.022, 0)
      const path = new THREE.CurvePath()
      const p = markPoints()
      for (let i = 0; i < p.length - 1; i++) path.add(new THREE.LineCurve3(to3(p[i]), to3(p[i + 1])))
      const copper = new THREE.MeshPhysicalMaterial({ color: 0xc98a44, metalness: 1, roughness: 0.28, clearcoat: 0.4, clearcoatRoughness: 0.3 })
      const group = new THREE.Group()
      group.add(new THREE.Mesh(new THREE.TubeGeometry(path, 900, 0.062, 20, true), copper))
      const bead = new THREE.SphereGeometry(0.088, 32, 24)
      for (const d of MARK_DOTS) { const m = new THREE.Mesh(bead, copper); m.position.copy(to3(d)); group.add(m) }
      scene.add(group)

      const resize = () => { const { width, height } = el.getBoundingClientRect(); renderer.setSize(width, height, false); cam.aspect = width / height; cam.updateProjectionMatrix() }
      const ro = new ResizeObserver(resize); ro.observe(el); resize()

      const pointer = { x: 0, y: 0 }
      const onMove = (e) => { pointer.x = (e.clientX / window.innerWidth) * 2 - 1; pointer.y = (e.clientY / window.innerHeight) * 2 - 1 }
      window.addEventListener('pointermove', onMove, { passive: true })
      let visible = false
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)

      let raf = 0
      const t0 = performance.now()
      const tick = (now) => {
        raf = requestAnimationFrame(tick)
        if (!visible) return
        const t = (now - t0) / 1000
        group.rotation.y += ((Math.sin(t * 0.45) * 0.55 + pointer.x * 0.35) - group.rotation.y) * 0.05
        group.rotation.x += ((pointer.y * 0.18 - 0.06) - group.rotation.x) * 0.05
        group.position.y = Math.sin(t * 0.8) * 0.03
        renderer.render(scene, cam)
      }
      raf = requestAnimationFrame(tick)

      cleanup = () => {
        cancelAnimationFrame(raf); ro.disconnect(); io.disconnect(); window.removeEventListener('pointermove', onMove)
        scene.traverse(o => { o.geometry?.dispose?.() }); copper.dispose(); scene.environment.dispose(); pmrem.dispose()
        renderer.dispose(); renderer.domElement.remove()
      }
    })
    return () => { disposed = true; cleanup() }
  }, [gl])

  return (
    <div ref={host} className={`mark3d ${className}`} aria-hidden="true">
      {!gl && <Mark size="100%" color="var(--copper-light)" />}
    </div>
  )
}
