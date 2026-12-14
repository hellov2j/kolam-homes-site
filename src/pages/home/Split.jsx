import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import Img from '../../components/Img.jsx'

const tiles = [
  { to: '/residential', title: 'Residential', img: 'residential', alt: 'A brick apartment building with deep balconies and planters', text: 'Apartments, bungalows, duplexes, farm houses and beach houses.' },
  { to: '/commercial', title: 'Commercial', img: 'commercial', alt: 'A white office building with timber louvres and a roof garden', text: 'Offices, shops, restaurants, medical buildings and campuses.' },
]

export default function Split() {
  return (
    <Reveal as="section" className="split section wrap" aria-labelledby="split-title">
      <h2 id="split-title" className="h2" data-rise>Homes and<br />workplaces</h2>
      <div className="split-grid">
        {tiles.map((t, i) => (
          <Link key={t.to} to={t.to} className="split-tile" style={{ '--i': i + 1 }} data-rise>
            <div className="split-media" data-reveal-img style={{ '--i': i + 1 }}>
              <Img name={t.img} alt={t.alt} sizes="(max-width: 760px) 100vw, 50vw" gl />
            </div>
            <div className="split-text">
              <h3 className="h3">{t.title}</h3>
              <p>{t.text}</p>
              <span className="split-go" aria-hidden="true">→</span>
            </div>
          </Link>
        ))}
      </div>
    </Reveal>
  )
}
