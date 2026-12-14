import { Link } from 'react-router-dom'
import Img from './Img.jsx'
import { Mark } from './Logo.jsx'
import './project-card.css'

/** An ongoing project. Projects without their own photograph show their name set large instead of a borrowed picture. */
export default function ProjectCard({ project: p, sizes = '(max-width: 760px) 86vw, 40vw', headingLevel = 3 }) {
  const H = `h${headingLevel}`
  const facts = p.specs?.slice(0, 2).map(([, v]) => v)
  return (
    <Link to={`/projects/${p.slug}`} className="pcard">
      <div className="pcard-media">
        {p.portrait || p.cover
          ? <Img name={p.portrait ?? p.cover} alt={`${p.name}, ${p.area}`} sizes={sizes} gl />
          : (
            <div className="pcard-type">
              <Mark size={44} color="var(--copper)" />
              <span>{p.area}</span>
              <small>Elevation coming soon</small>
            </div>
          )}
        <span className="pcard-view" aria-hidden="true">View</span>
      </div>
      <div className="pcard-body">
        <H className="h3">{p.name}<span className="pcard-area">, {p.area}</span></H>
        {facts && <p className="pcard-facts">{facts.join(' · ')}</p>}
      </div>
    </Link>
  )
}
