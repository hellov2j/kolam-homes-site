import { useEffect, useRef, useState } from 'react'

/** Counts up to `to` once visible. Reduced motion or no observer: shows the final value. */
export default function Counter({ to, from = 0, suffix = '', duration = 1600 }) {
  const ref = useRef(null)
  const [v, setV] = useState(to)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return
    setV(from)
    let raf = 0
    const io = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      io.disconnect()
      const t0 = performance.now()
      const step = (now) => {
        const k = Math.min(1, (now - t0) / duration)
        setV(Math.round(from + (to - from) * (1 - Math.pow(1 - k, 4))))
        if (k < 1) raf = requestAnimationFrame(step)
      }
      raf = requestAnimationFrame(step)
    }, { threshold: 0.5 })
    io.observe(el)
    return () => { io.disconnect(); cancelAnimationFrame(raf) }
  }, [to, from, duration])
  return <span ref={ref} className="counter">{v}{suffix}</span>
}
