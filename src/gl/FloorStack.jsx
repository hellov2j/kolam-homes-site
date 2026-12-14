import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { supportsWebGL, prefersReducedMotion } from '../hero/webgl.js'

/**
 * A massing model of the building, one level per floor plan. Choosing a floor (in the model or
 * in the tabs) lifts the floors above it away, lays that floor's plan on its slab and brings the
 * camera to it. Drag to turn the building. The tabs stay the accessible control; this is a view.
 */
export default function FloorStack({ plans, index, onSelect, roof = true }) {
  const host = useRef(null)
  const api = useRef(null)
  const [on, setOn] = useState(false)
  const select = useRef(onSelect)
  select.current = onSelect

  useEffect(() => { setOn(supportsWebGL()) }, [])

  useEffect(() => {
    if (!on) return
    let disposed = false, cleanup = () => {}
    Promise.all([import('three'), import('three/examples/jsm/environments/RoomEnvironment.js')]).then(([THREE, { RoomEnvironment }]) => {
      if (disposed) return
      const el = host.current
      const still = prefersReducedMotion()
      const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
      renderer.shadowMap.enabled = true
      renderer.shadowMap.type = THREE.PCFSoftShadowMap
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1.05
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      const pmrem = new THREE.PMREMGenerator(renderer)
      scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
      const camera = new THREE.PerspectiveCamera(28, 1, 0.1, 100)

      // Footprint from the plan drawings (portrait, 1698 x 2400).
      const W = 1, D = 2400 / 1698, H = 0.44, T = 0.05, n = plans.length
      const white = new THREE.MeshStandardMaterial({ color: 0xf3f1ed, roughness: 0.85 })
      const concrete = new THREE.MeshStandardMaterial({ color: 0xdedad3, roughness: 0.95 })
      const copper = new THREE.Color(0xd29a55)
      const glass = new THREE.MeshPhysicalMaterial({
        color: 0xdff0ee, roughness: 0.08, metalness: 0, transmission: 0.92, thickness: 0.4, ior: 1.45,
        transparent: true, opacity: 1, envMapIntensity: 1.2, clearcoat: 1, clearcoatRoughness: 0.1, side: THREE.DoubleSide,
      })
      const loader = new THREE.TextureLoader()
      const slabGeo = new THREE.BoxGeometry(W, T, D)
      const colGeo = new THREE.BoxGeometry(0.045, H - T, 0.045)
      const glassGeo = new THREE.BoxGeometry(W * 0.94, H - T - 0.01, D * 0.94)
      const edgeGeo = new THREE.EdgesGeometry(glassGeo)
      const planGeo = new THREE.PlaneGeometry(W * 0.96, D * 0.96)
      const pickables = []

      const building = new THREE.Group()
      scene.add(building)
      const levels = plans.map((pl, i) => {
        const g = new THREE.Group()
        g.position.y = i * H
        const slab = new THREE.Mesh(slabGeo, white)
        slab.castShadow = slab.receiveShadow = true
        slab.userData.level = i
        g.add(slab); pickables.push(slab)
        // Columns at the corners and mid-span of the long sides.
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1], [-1, 0], [1, 0]]) {
          const c = new THREE.Mesh(colGeo, concrete)
          c.position.set(x * (W / 2 - 0.04), T / 2 + (H - T) / 2, z * (D / 2 - 0.04))
          c.castShadow = true
          g.add(c)
        }
        // The ground floor is stilt parking: open sides, no glass.
        let skin = null, edges = null
        if (i > 0) {
          skin = new THREE.Mesh(glassGeo, glass)
          skin.position.y = T / 2 + (H - T) / 2
          skin.userData.level = i
          g.add(skin); pickables.push(skin)
        }
        edges = new THREE.LineSegments(edgeGeo, new THREE.LineBasicMaterial({ color: copper, transparent: true, opacity: 0.25 }))
        edges.position.y = T / 2 + (H - T) / 2
        g.add(edges)
        const planMat = new THREE.MeshBasicMaterial({ transparent: true, opacity: 0, toneMapped: false, depthWrite: false })
        loader.load(`/media/plans/${pl.img}.webp`, (tex) => { tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8; planMat.map = tex; planMat.needsUpdate = true; render() })
        const plan = new THREE.Mesh(planGeo, planMat)
        plan.rotation.x = -Math.PI / 2
        plan.position.y = T / 2 + 0.002
        g.add(plan)
        building.add(g)
        return { g, edges, plan, skin, baseY: i * H }
      })

      // Roof slab and pergola: slats as one instanced mesh.
      const roofGroup = new THREE.Group()
      roofGroup.position.y = n * H
      const roofSlab = new THREE.Mesh(slabGeo, white)
      roofSlab.castShadow = roofSlab.receiveShadow = true
      roofGroup.add(roofSlab)
      if (roof) {
        const slats = 22, slatGeo = new THREE.BoxGeometry(W * 0.86, 0.012, 0.022)
        const pergola = new THREE.InstancedMesh(slatGeo, new THREE.MeshStandardMaterial({ color: 0x3a3d42, roughness: 0.5, metalness: 0.6 }), slats)
        const m = new THREE.Matrix4()
        for (let s = 0; s < slats; s++) { m.makeTranslation(0, 0.26, -D * 0.4 + (s / (slats - 1)) * D * 0.8); pergola.setMatrixAt(s, m) }
        pergola.castShadow = true
        roofGroup.add(pergola)
        for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) {
          const post = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.25, 0.03), concrete)
          post.position.set(x * W * 0.42, 0.13, z * D * 0.4)
          roofGroup.add(post)
        }
      }
      building.add(roofGroup)
      building.position.y = -((n + 0.6) * H) / 2

      const ground = new THREE.Mesh(new THREE.CircleGeometry(3.2, 64), new THREE.ShadowMaterial({ opacity: 0.16 }))
      ground.rotation.x = -Math.PI / 2
      ground.position.y = building.position.y - T / 2
      ground.receiveShadow = true
      scene.add(ground)

      const sun = new THREE.DirectionalLight(0xfff4e6, 2.2)
      sun.position.set(2.5, 5, 2)
      sun.castShadow = true
      sun.shadow.mapSize.set(2048, 2048)
      sun.shadow.radius = 6
      sun.shadow.bias = -0.0004
      Object.assign(sun.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -2.5, near: 0.5, far: 12 })
      scene.add(sun, new THREE.HemisphereLight(0xffffff, 0xd8d2c8, 0.5))

      // Camera orbits a target that follows the chosen floor.
      const view = { yaw: -0.65, pitch: 0.5, dist: 8.4, ty: 0, spin: 0 }
      const placeCamera = () => {
        const cy = view.ty + building.position.y
        camera.position.set(Math.sin(view.yaw) * Math.cos(view.pitch) * view.dist, cy + Math.sin(view.pitch) * view.dist, Math.cos(view.yaw) * Math.cos(view.pitch) * view.dist)
        camera.lookAt(0, cy, 0)
      }
      const resize = () => { const r = el.getBoundingClientRect(); renderer.setSize(r.width, r.height, false); camera.aspect = r.width / r.height; camera.updateProjectionMatrix(); view.dist = 8.4 * Math.max(1, 1.05 / camera.aspect); render() }
      function render() { placeCamera(); renderer.render(scene, camera) }

      const choose = (k, immediate = false) => {
        const d = immediate || still ? 0 : 1.1
        levels.forEach((L, i) => {
          const lift = i > k ? 0.7 + (i - k) * 0.12 : 0
          gsap.to(L.g.position, { y: L.baseY + lift, duration: d, ease: 'power3.inOut' })
          gsap.to(L.plan.material, { opacity: i === k ? 1 : 0, duration: d * 0.8, ease: 'power2.out' })
          gsap.to(L.edges.material, { opacity: i === k ? 1 : 0.25, duration: d * 0.6 })
        })
        gsap.to(roofGroup.position, { y: n * H + (k < n - 1 ? 0.7 + (n - k) * 0.12 : 0.35), duration: d, ease: 'power3.inOut' })
        gsap.to(view, { ty: k * H + 0.55, pitch: 0.6, duration: d, ease: 'power3.inOut', onUpdate: render })
      }
      // Glass hides the chosen floor's plan from the side; the chosen level's skin goes clear.
      const skinFor = (k) => levels.forEach((L, i) => { if (L.skin) L.skin.visible = i !== k })

      // Drag to turn; a click without a drag picks a floor.
      const ray = new THREE.Raycaster(), ndc = new THREE.Vector2()
      let drag = null
      const pick = (e) => {
        const r = el.getBoundingClientRect()
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1)
        ray.setFromCamera(ndc, camera)
        return ray.intersectObjects(pickables, false)[0]?.object.userData.level
      }
      const down = (e) => { drag = { x: e.clientX, yaw: view.yaw, moved: false }; el.setPointerCapture(e.pointerId) }
      const move = (e) => {
        if (drag) {
          const dx = e.clientX - drag.x
          if (Math.abs(dx) > 4) drag.moved = true
          view.yaw = drag.yaw - dx * 0.008
          view.spin = 0
          render()
        } else el.style.cursor = pick(e) !== undefined ? 'pointer' : 'grab'
      }
      const up = (e) => {
        if (drag && !drag.moved) { const k = pick(e); if (k !== undefined) select.current(k) }
        drag = null
      }
      el.addEventListener('pointerdown', down)
      el.addEventListener('pointermove', move)
      el.addEventListener('pointerup', up)
      el.addEventListener('pointercancel', up)

      let visible = false
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
      const ro = new ResizeObserver(resize); ro.observe(el)
      // Idle: the building turns slowly unless someone is holding it.
      const tick = (_t, dt) => {
        if (!visible || drag || still) return
        view.spin = Math.min(view.spin + dt * 0.00002, 0.0016)
        view.yaw += view.spin * dt * 0.06
        render()
      }
      gsap.ticker.add(tick)

      api.current = { choose: (k, imm) => { skinFor(k); choose(k, imm) } }
      api.current.choose(index, true)
      resize()

      cleanup = () => {
        gsap.ticker.remove(tick); io.disconnect(); ro.disconnect()
        el.removeEventListener('pointerdown', down); el.removeEventListener('pointermove', move)
        el.removeEventListener('pointerup', up); el.removeEventListener('pointercancel', up)
        gsap.killTweensOf(view)
        scene.traverse(o => { o.geometry?.dispose?.(); const m = o.material; if (m) { m.map?.dispose(); m.dispose() } })
        scene.environment.dispose(); pmrem.dispose(); renderer.dispose(); renderer.domElement.remove()
        api.current = null
      }
    })
    return () => { disposed = true; cleanup() }
    // plans is static per page; index changes are handled below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [on])

  useEffect(() => { api.current?.choose(index) }, [index])

  if (!on) return null
  return (
    <div className="stack">
      <div className="stack-stage" ref={host} aria-hidden="true" />
      <p className="stack-hint">Drag to turn the building. Choose a floor in the model to open its plan.</p>
    </div>
  )
}
