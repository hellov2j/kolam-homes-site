import { useCallback, useEffect, useRef, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { getProject, nextProject, imageSrc } from '../content/projects.js'
import HeroVideo from '../hero/HeroVideo.jsx'
import DayNightSwitch from '../hero/DayNightSwitch.jsx'
import Reveal from '../components/Reveal.jsx'
import Img from '../components/Img.jsx'
import { Mark } from '../components/Logo.jsx'
import NotFound from './NotFound.jsx'
import FloorStack from '../gl/FloorStack.jsx'
import './home/hero.css'
import './project.css'

function ProjectHero({ p }) {
  const frame = useRef(null)
  const [mode, setMode] = useState('day')
  const [origin, setOrigin] = useState([0.85, 0.12])
  const hasMedia = p.film || p.video || p.cover
  return (
    <section className="phero wrap is-in" aria-labelledby="project-title">
      <div className={`phero-frame ${hasMedia ? '' : 'phero-frame--type'}`} ref={frame}>
        {p.film === 'daynight' && <HeroVideo mode={mode} origin={origin} />}
        {p.video && (
          <video className="phero-media" src={`/media/video/${p.video}.mp4`} poster={`/media/video/${p.video}.jpg`} muted loop playsInline autoPlay aria-hidden="true" />
        )}
        {!p.film && !p.video && p.cover && <Img name={p.cover} alt="" eager className="phero-media" />}
        {!hasMedia && <div className="phero-mark" aria-hidden="true"><Mark size="100%" color="var(--copper)" /></div>}
        {hasMedia && <div className="hero-scrim" aria-hidden="true" />}
        <div className="phero-copy">
          <p className="phero-area">{p.area} · {p.category === 'residential' ? 'Residential' : 'Commercial'} · Ongoing</p>
          <h1 id="project-title" className="phero-title"><span className="line-mask"><span>{p.name}</span></span></h1>
        </div>
        {p.film === 'daynight' && <DayNightSwitch mode={mode} frameRef={frame} caption="See Villa 49" onChange={(m, o) => { setOrigin(o); setMode(m) }} />}
      </div>
    </section>
  )
}

function Plans({ plans, name }) {
  const [i, setI] = useState(0)
  const onKey = (e) => {
    const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (!d) return
    const n = (i + d + plans.length) % plans.length
    setI(n); document.getElementById(`plan-tab-${n}`)?.focus()
  }
  return (
    <Reveal as="section" className="section wrap plans" aria-labelledby="plans-title">
      <div className="plans-head">
        <h2 id="plans-title" className="h2" data-rise>Floor plans</h2>
        {plans.length > 1 && (
          <div className="pindex-tabs" role="tablist" aria-label="Floor plans" onKeyDown={onKey} data-rise style={{ '--i': 1 }}>
            {plans.map((pl, n) => (
              <button key={pl.img} id={`plan-tab-${n}`} role="tab" type="button" aria-selected={i === n} aria-controls="plan-panel" tabIndex={i === n ? 0 : -1} onClick={() => setI(n)}>{pl.label}</button>
            ))}
          </div>
        )}
      </div>
      <div id="plan-panel" role="tabpanel" aria-labelledby={plans.length > 1 ? `plan-tab-${i}` : 'plans-title'} className="plans-panel">
        {plans.length > 1 && <FloorStack plans={plans} index={i} onSelect={setI} />}
        <img key={plans[i].img} src={`/media/plans/${plans[i].img}.webp`} alt={`${plans[i].label} plan, ${name}`} loading="lazy" decoding="async" />
      </div>
    </Reveal>
  )
}

function Gallery({ items }) {
  const [open, setOpen] = useState(-1)
  const lastFocus = useRef(null)
  const closeRef = useRef(null)
  const show = (n) => { lastFocus.current = document.activeElement; setOpen(n) }
  const close = useCallback(() => { setOpen(-1); lastFocus.current?.focus?.() }, [])
  useEffect(() => {
    if (open < 0) return
    closeRef.current?.focus()
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      if (e.key === 'ArrowRight') setOpen(o => (o + 1) % items.length)
      if (e.key === 'ArrowLeft') setOpen(o => (o - 1 + items.length) % items.length)
    }
    window.addEventListener('keydown', onKey)
    document.documentElement.classList.add('no-scroll')
    return () => { window.removeEventListener('keydown', onKey); document.documentElement.classList.remove('no-scroll') }
  }, [open, items.length, close])

  return (
    <Reveal as="section" className="section wrap gallery" aria-labelledby="gallery-title">
      <h2 id="gallery-title" className="h2" data-rise>Inside</h2>
      <ul className="gallery-grid">
        {items.map((g, n) => (
          <li key={`${g.img}-${n}`} className={`gallery-item gallery-item--${n % 6}`} data-rise style={{ '--i': n }}>
            <button type="button" onClick={() => show(n)} aria-label={`Open ${g.label}`}>
              <Img name={g.img} alt="" sizes="(max-width: 760px) 100vw, 50vw" gl />
            </button>
            <p>{g.label}</p>
          </li>
        ))}
      </ul>
      {open >= 0 && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={`${items[open].label}, picture ${open + 1} of ${items.length}`} onClick={(e) => { if (e.target === e.currentTarget) close() }}>
          <figure>
            <img src={imageSrc(items[open].img, 2560)} alt={items[open].label} />
            <figcaption>{items[open].label} <span>{open + 1} / {items.length}</span></figcaption>
          </figure>
          <button type="button" className="lightbox-btn lightbox-prev" aria-label="Previous picture" onClick={() => setOpen(o => (o - 1 + items.length) % items.length)}>←</button>
          <button type="button" className="lightbox-btn lightbox-next" aria-label="Next picture" onClick={() => setOpen(o => (o + 1) % items.length)}>→</button>
          <button type="button" className="lightbox-btn lightbox-close" aria-label="Close" ref={closeRef} onClick={close}>×</button>
        </div>
      )}
    </Reveal>
  )
}

export default function Project() {
  const { slug } = useParams()
  const p = getProject(slug)
  if (!p) return <NotFound />
  const next = nextProject(p.slug)
  return (
    <main className="project" key={p.slug}>
      <ProjectHero p={p} />

      <Reveal as="section" className="section wrap overview" aria-labelledby="overview-title">
        <div className="overview-main">
          <h2 id="overview-title" className="h2" data-rise>The building</h2>
          <p className="lede" data-rise style={{ '--i': 1 }}>{p.blurb}</p>
          <dl className="specs" data-rise style={{ '--i': 2 }}>
            {p.specs.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
          </dl>
          <div className="overview-actions" data-rise style={{ '--i': 3 }}>
            {p.brochure && <a className="btn" href={p.brochure} download>Download the brochure (PDF)</a>}
            <Link className={p.brochure ? 'text-link' : 'btn'} to={`/contact?project=${p.slug}`}>Ask about {p.name} <span className="arrow" aria-hidden="true">→</span></Link>
          </div>
        </div>
        {p.amenities && (
          <div className="amenities">
            <h3 className="h3" data-rise>What every home gets</h3>
            <ul>{p.amenities.map((a, n) => <li key={a} data-rise style={{ '--i': Math.min(n, 8) }}>{a}</li>)}</ul>
          </div>
        )}
      </Reveal>

      {p.keyMap && (
        <Reveal as="section" className="section wrap location" aria-labelledby="location-title">
          <h2 id="location-title" className="h2" data-rise>Location</h2>
          <figure className="location-map" data-reveal-img>
            <Img name={p.keyMap} alt={`Key map showing the site of ${p.name} in ${p.area}`} sizes="100vw" />
          </figure>
        </Reveal>
      )}

      {p.plans && <Plans plans={p.plans} name={p.name} />}
      {p.gallery && <Gallery items={p.gallery} />}

      <section className="section wrap next" aria-label="Next project">
        <Link to={`/projects/${next.slug}`} className="next-link">
          <span className="next-label">Next project</span>
          <span className="next-name">{next.name}<span className="arrow" aria-hidden="true"> →</span></span>
          <span className="next-area">{next.area}</span>
        </Link>
      </section>
    </main>
  )
}
