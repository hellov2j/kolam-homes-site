import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import HeroVideo from '../../hero/HeroVideo.jsx'
import DayNightSwitch from '../../hero/DayNightSwitch.jsx'
import './hero.css'

export default function Hero() {
  const frame = useRef(null)
  const [mode, setMode] = useState('day')
  const [origin, setOrigin] = useState([0.85, 0.12])
  const [inView, setIn] = useState(false)

  useEffect(() => { const id = requestAnimationFrame(() => setIn(true)); return () => cancelAnimationFrame(id) }, [])

  return (
    <section className={`hero wrap ${inView ? 'is-in' : ''}`} aria-labelledby="hero-title">
      <div className="hero-frame" ref={frame} data-mode={mode}>
        <HeroVideo mode={mode} origin={origin} />
        <div className="hero-scrim" aria-hidden="true" />
        <div className="hero-copy">
          <h1 id="hero-title" className="hero-title">
            <span className="line-mask"><span>Crafting</span></span>{' '}
            <span className="line-mask"><span>Homes</span></span>
          </h1>
          <p className="hero-lede">Homes and workplaces across Chennai, built by one family-run developer since 1986. More than 45 projects handed over.</p>
          <Link className="btn btn--light hero-cta" to="/residential">See our projects</Link>
        </div>
        <DayNightSwitch mode={mode} frameRef={frame} onChange={(m, o) => { setOrigin(o); setMode(m) }} />
      </div>
    </section>
  )
}
