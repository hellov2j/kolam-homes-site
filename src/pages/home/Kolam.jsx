import { useEffect, useRef, useState } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../../components/Reveal.jsx'
import { kolam, kolamSvgPath } from '../../gl/kolamPath.js'
import { supportsWebGL, prefersReducedMotion } from '../../hero/webgl.js'
import { lineVertex, lineFragment, dustVertex, dustFragment } from '../../gl/kolamShader.js'

gsap.registerPlugin(ScrollTrigger)
const K = kolam(7, 5)
const SVG_PATH = kolamSvgPath(K)

/**
 * The name, drawn. The dots appear, then one line travels round every one of them as you scroll,
 * and when the loop closes a copper pulse runs round it. Without WebGL, or with reduced motion,
 * the finished kolam is a static drawing.
 */
export default function Kolam() {
  const section = useRef(null)
  const stage = useRef(null)
  const [gl, setGl] = useState(false)

  useEffect(() => { setGl(!prefersReducedMotion() && supportsWebGL()) }, [])

  useEffect(() => {
    if (!gl) return
    let disposed = false, cleanup = () => {}
    Promise.all([
      import('three'),
      import('three/examples/jsm/postprocessing/EffectComposer.js'),
      import('three/examples/jsm/postprocessing/RenderPass.js'),
      import('three/examples/jsm/postprocessing/UnrealBloomPass.js'),
      import('three/examples/jsm/postprocessing/OutputPass.js'),
    ]).then(([THREE, { EffectComposer }, { RenderPass }, { UnrealBloomPass }, { OutputPass }]) => {
      if (disposed) return
      const el = stage.current
      const wide = () => window.innerWidth >= 900
      const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' })
      renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
      renderer.toneMapping = THREE.ACESFilmicToneMapping
      renderer.toneMappingExposure = 1
      el.appendChild(renderer.domElement)

      const scene = new THREE.Scene()
      // Tone mapping darkens the navy; lift it so the canvas meets the section's CSS navy at its edges.
      const navy = new THREE.Color(0x0a0a3c).multiplyScalar(2.1)
      scene.background = navy
      scene.fog = new THREE.Fog(navy, 14, 30)
      const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 60)
      const board = new THREE.Group()
      scene.add(board)

      // Threshold floor: dark, a little rough, lit only by the drawing hand.
      const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40), new THREE.MeshStandardMaterial({ color: 0x14143f, roughness: 0.85, metalness: 0.1 }))
      floor.rotation.x = -Math.PI / 2
      floor.position.y = -0.03
      scene.add(floor)
      scene.add(new THREE.AmbientLight(0x8890ff, 0.8))
      const hand = new THREE.PointLight(0xd29a55, 6, 4.5, 1.6)
      hand.position.y = 0.45
      board.add(hand)

      // Dots: one instanced mesh, each grows in on its own beat.
      const dotGeo = new THREE.SphereGeometry(0.075, 20, 12)
      const dotMat = new THREE.MeshStandardMaterial({ color: 0xf6f3ee, emissive: 0xf6f3ee, emissiveIntensity: 0.3, roughness: 0.6 })
      const dots = new THREE.InstancedMesh(dotGeo, dotMat, K.dots.length)
      const order = K.dots.map((d, i) => ({ i, r: Math.hypot(d[0], d[1]) })).sort((a, b) => a.r - b.r).map(o => o.i)
      const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = new THREE.Vector3(), pos = new THREE.Vector3()
      board.add(dots)

      // The line: a tube along the loop, drawn by the shader up to uProgress.
      const curve = new THREE.CatmullRomCurve3(K.points.map(([x, y]) => new THREE.Vector3(x, 0.05, -y)), true, 'centripetal')
      const tube = new THREE.TubeGeometry(curve, 1800, 0.032, 10, true)
      const lineU = {
        uProgress: { value: 0 }, uTime: { value: 0 }, uDone: { value: 0 },
        uFlour: { value: new THREE.Color(0xf6f3ee).multiplyScalar(0.78) }, uCopper: { value: new THREE.Color(0xd29a55) },
      }
      board.add(new THREE.Mesh(tube, new THREE.ShaderMaterial({ vertexShader: lineVertex, fragmentShader: lineFragment, uniforms: lineU })))
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.06, 16, 12), new THREE.MeshBasicMaterial({ color: new THREE.Color(0xd29a55).multiplyScalar(4) }))
      board.add(tip)

      // Dust in the light.
      const N = 260, dp = new Float32Array(N * 3), seed = new Float32Array(N)
      for (let i = 0; i < N; i++) { dp[i * 3] = (Math.random() - 0.5) * 9; dp[i * 3 + 1] = 0; dp[i * 3 + 2] = (Math.random() - 0.5) * 7; seed[i] = Math.random() }
      const dustGeo = new THREE.BufferGeometry()
      dustGeo.setAttribute('position', new THREE.BufferAttribute(dp, 3))
      dustGeo.setAttribute('aSeed', new THREE.BufferAttribute(seed, 1))
      const dustU = { uTime: { value: 0 }, uPixel: { value: 300 }, uColor: { value: new THREE.Color(0xf3d9b3) } }
      const dust = new THREE.Points(dustGeo, new THREE.ShaderMaterial({ vertexShader: dustVertex, fragmentShader: dustFragment, uniforms: dustU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }))
      board.add(dust)

      const composer = new EffectComposer(renderer)
      composer.addPass(new RenderPass(scene, camera))
      const bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.45, 0.88)
      composer.addPass(bloom)
      composer.addPass(new OutputPass())

      const resize = () => {
        const r = el.getBoundingClientRect()
        renderer.setSize(r.width, r.height, false)
        composer.setSize(r.width, r.height)
        bloom.resolution.set(r.width / 2, r.height / 2)
        camera.aspect = r.width / r.height
        camera.updateProjectionMatrix()
        dustU.uPixel.value = r.height * 0.03
        // Desktop: the drawing sits right of the text. Shift the projection, not the board, so the camera still frames it.
        if (wide()) camera.setViewOffset(r.width, r.height, -r.width * 0.23, 0, r.width, r.height); else camera.clearViewOffset()
        board.scale.setScalar(wide() ? 0.82 : Math.min(0.82, camera.aspect * 0.78)) // narrow screens: fit the width
      }
      const ro = new ResizeObserver(resize); ro.observe(el); resize()

      // One driver: scroll progress p. 0 to 0.14 the dots land, 0.14 to 0.9 the line runs, then the camera settles.
      const state = { p: 0, shown: 0 }
      const st = ScrollTrigger.create({
        trigger: section.current,
        start: wide() ? 'top top' : 'top 75%',
        end: wide() ? '+=170%' : 'bottom 60%',
        pin: wide() ? section.current : false,
        scrub: 0.8,
        invalidateOnRefresh: true,
        onUpdate: (self) => { state.p = self.progress },
      })
      const ease = (t) => t * t * (3 - 2 * t)
      const clamp01 = (t) => Math.min(1, Math.max(0, t))

      let visible = false
      const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting }); io.observe(el)
      const tick = (time) => {
        if (!visible) return
        state.shown += (state.p - state.shown) * 0.12
        const p = state.shown
        for (let k = 0; k < order.length; k++) {
          const s = ease(clamp01((p / 0.14) * 2 - k / order.length))
          const [x, y] = K.dots[order[k]]
          m4.compose(pos.set(x, 0.05, -y), q, sc.setScalar(Math.max(s, 0.0001)))
          dots.setMatrixAt(order[k], m4)
        }
        dots.instanceMatrix.needsUpdate = true
        const draw = clamp01((p - 0.14) / 0.76)
        lineU.uProgress.value = draw
        lineU.uDone.value += ((draw >= 0.999 ? 1 : 0) - lineU.uDone.value) * 0.05
        lineU.uTime.value = time
        dustU.uTime.value = time
        const at = curve.getPointAt(Math.min(draw, 0.9999))
        tip.position.copy(at); tip.visible = draw > 0.001 && draw < 0.999
        hand.position.set(at.x, 0.45, at.z)
        hand.intensity = 6 * (1 - lineU.uDone.value) + 2
        // Camera: from straight above (the drawing) to a low threshold view (the doorstep), drifting a little at rest.
        const tilt = ease(clamp01((p - 0.05) / 0.95))
        const yaw = -0.35 + tilt * 0.55 + Math.sin(time * 0.15) * 0.04
        const pitch = 1.45 - tilt * 0.62
        const dist = 12.5 - tilt * 1.2
        const cx = 0
        camera.position.set(cx + Math.sin(yaw) * Math.cos(pitch) * dist, Math.sin(pitch) * dist, Math.cos(yaw) * Math.cos(pitch) * dist)
        camera.lookAt(cx, 0, 0)
        composer.render()
      }
      gsap.ticker.add(tick)

      cleanup = () => {
        gsap.ticker.remove(tick); st.kill(); ro.disconnect(); io.disconnect()
        scene.traverse(o => { o.geometry?.dispose?.(); o.material?.dispose?.() })
        composer.dispose(); renderer.dispose(); renderer.domElement.remove()
      }
    })
    return () => { disposed = true; cleanup() }
  }, [gl])

  return (
    <section ref={section} className={`kolam ${gl ? 'kolam--gl' : ''}`} aria-labelledby="kolam-title">
      <Reveal className="kolam-copy wrap">
        <h2 id="kolam-title" className="h2" data-rise>One line,<br />every dot</h2>
        <p className="lede" data-rise style={{ '--i': 1 }}>Each morning in homes across Tamil Nadu, a kolam is drawn in rice flour at the threshold: rows of dots, and a line that loops around every one of them.</p>
        <p data-rise style={{ '--i': 2 }}>It is where our name comes from, and how we like to build. Every part accounted for, nothing left loose.</p>
        {gl && <p className="kolam-hint" data-rise style={{ '--i': 3 }} aria-hidden="true">Keep scrolling to draw it</p>}
      </Reveal>
      <div className="kolam-stage" ref={stage} aria-hidden="true">
        {!gl && (
          <svg className="kolam-svg" viewBox="-170 -130 340 260">
            <path d={SVG_PATH} fill="none" stroke="var(--on-dark)" strokeWidth="2.6" strokeLinejoin="round" />
            {K.dots.map(([x, y], i) => <circle key={i} cx={x * 40} cy={-y * 40} r="3.6" fill="var(--on-dark)" />)}
          </svg>
        )}
      </div>
    </section>
  )
}
