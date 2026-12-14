import { Link, useSearchParams } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import ProjectCard from '../components/ProjectCard.jsx'
import Img from '../components/Img.jsx'
import { byCategory } from '../content/projects.js'
import './projects-index.css'

const COPY = {
  residential: { title: 'Residential projects', lede: 'Apartments, villas and duplexes across Chennai: the homes we are building now, and the ones families already live in.' },
  commercial: { title: 'Commercial projects', lede: 'Offices, showrooms and shopfronts on some of Chennai’s busiest roads, built to work hard for the businesses inside.' },
}
const TABS = [{ id: 'ongoing', label: 'Ongoing' }, { id: 'completed', label: 'Completed' }]

export default function ProjectsIndex({ category }) {
  const [params, setParams] = useSearchParams()
  const status = params.get('status') === 'completed' ? 'completed' : 'ongoing'
  const list = byCategory(category, status)
  const other = category === 'residential' ? 'commercial' : 'residential'
  const select = (id) => setParams(id === 'ongoing' ? {} : { status: id }, { replace: true })
  const onKey = (e) => { if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { const next = status === 'ongoing' ? 'completed' : 'ongoing'; select(next); document.getElementById(`tab-${next}`)?.focus() } }

  return (
    <main className="pindex">
      <Reveal as="header" className="pindex-head wrap">
        <h1 className="pindex-title" data-rise>{COPY[category].title}</h1>
        <div className="pindex-side" data-rise style={{ '--i': 1 }}>
          <p className="lede">{COPY[category].lede}</p>
          <Link className="text-link" to={`/${other}`}>See {other} projects <span className="arrow" aria-hidden="true">→</span></Link>
        </div>
      </Reveal>

      <div className="pindex-tabs wrap" role="tablist" aria-label="Project status" onKeyDown={onKey}>
        {TABS.map(t => (
          <button key={t.id} id={`tab-${t.id}`} role="tab" type="button" aria-selected={status === t.id} aria-controls="pindex-panel"
            tabIndex={status === t.id ? 0 : -1} onClick={() => select(t.id)}>
            {t.label}<span className="pindex-count">{byCategory(category, t.id).length}</span>
          </button>
        ))}
      </div>

      <section id="pindex-panel" role="tabpanel" aria-labelledby={`tab-${status}`} className="wrap" key={`${category}-${status}`}>
        {status === 'ongoing' ? (
          <Reveal as="ol" className="pindex-ongoing">
            {list.map((p, i) => <li key={p.slug} data-rise style={{ '--i': i }}><ProjectCard project={p} headingLevel={2} sizes="(max-width: 760px) 100vw, 33vw" /></li>)}
          </Reveal>
        ) : (
          <ol className="pindex-done">
            {list.map((p, i) => (
              <Reveal as="li" key={p.slug} className={`done ${i % 2 ? 'done--alt' : ''}`}>
                <div className="done-media" data-reveal-img><Img name={p.cover} alt={`${p.name}, ${p.area}`} sizes="(max-width: 760px) 100vw, 50vw" gl /></div>
                <div className="done-text">
                  <h2 className="done-name" data-rise>{p.name}</h2>
                  <p className="done-area" data-rise style={{ '--i': 1 }}>{p.area} · Completed</p>
                  <p data-rise style={{ '--i': 2 }}>{p.blurb}</p>
                </div>
              </Reveal>
            ))}
          </ol>
        )}
      </section>
    </main>
  )
}
