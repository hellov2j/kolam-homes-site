import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import Img from '../../components/Img.jsx'
import { projects } from '../../content/projects.js'

/** Every completed project as a line of type. On desktop the photograph follows the pointer. */
export default function HandedOver() {
  const done = projects.filter(p => p.status === 'completed')
  const [active, setActive] = useState(null)
  const preview = useRef(null)
  const onMove = (e) => {
    const el = preview.current
    if (el) el.style.transform = `translate3d(${e.clientX + 24}px, ${e.clientY - 140}px, 0)`
  }
  return (
    <Reveal as="section" className="handed section wrap" aria-labelledby="handed-title" onPointerMove={onMove} onPointerLeave={() => setActive(null)}>
      <div className="handed-head">
        <h2 id="handed-title" className="h2" data-rise>Handed<br />over</h2>
        <p className="lede" data-rise style={{ '--i': 1 }}>A few of the buildings we have finished and handed to their owners, across Anna Nagar, Besant Nagar, Nungambakkam and beyond.</p>
      </div>
      <ul className="handed-list">
        {done.map((p, i) => (
          <li key={p.slug} data-rise style={{ '--i': Math.min(i, 6) }} onPointerEnter={() => setActive(p.slug)}>
            <Link to={`/${p.category}?status=completed`} className="handed-row">
              <Img name={p.cover} alt="" sizes="96px" className="handed-thumb" />
              <span className="handed-name">{p.name}</span>
              <span className="handed-area">{p.area}</span>
              <span className="handed-kind">{p.category === 'residential' ? 'Residential' : 'Commercial'}</span>
            </Link>
          </li>
        ))}
      </ul>
      <div className="handed-preview" ref={preview} aria-hidden="true">
        {done.map(p => (
          <div key={p.slug} className={`handed-preview-img ${active === p.slug ? 'is-on' : ''}`}>
            <Img name={p.cover} alt="" sizes="320px" />
          </div>
        ))}
      </div>
    </Reveal>
  )
}
