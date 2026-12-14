import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { Mark } from './Logo.jsx'

/** On each route change (not the first load) a navy curtain carrying the mark lifts off the new page. */
export default function PageTransition() {
  const { pathname } = useLocation()
  const first = useRef(true)
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    setDone(false)
    setRun(r => r + 1)
  }, [pathname])
  if (!run || done) return null
  return (
    <div key={run} className="curtain" aria-hidden="true" onAnimationEnd={(e) => { if (e.target === e.currentTarget) setDone(true) }}>
      <Mark size={72} color="var(--copper-light)" />
    </div>
  )
}
