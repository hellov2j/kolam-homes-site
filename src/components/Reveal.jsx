import { createElement, useEffect, useRef, useState } from 'react'

/** Adds `is-in` once the element enters the viewport. Children marked data-rise stagger in (see base.css). */
export default function Reveal({ as = 'div', className = '', threshold = 0.18, children, ...rest }) {
  const ref = useRef(null)
  const [inView, setIn] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') { setIn(true); return }
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setIn(true); io.disconnect() } }, { threshold, rootMargin: '0px 0px -8% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [threshold])
  return createElement(as, { ref, className: `${className} ${inView ? 'is-in' : ''}`.trim(), ...rest }, children)
}
