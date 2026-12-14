import { Link } from 'react-router-dom'
import Reveal from '../../components/Reveal.jsx'
import Counter from '../../components/Counter.jsx'
import Img from '../../components/Img.jsx'

export default function Heritage() {
  return (
    <Reveal as="section" className="heritage section wrap" aria-labelledby="heritage-title">
      <div className="heritage-left">
        <h2 id="heritage-title" className="h2 heritage-title" data-rise>The heritage<br />makers</h2>
        <figure className="heritage-fig" data-reveal-img style={{ '--i': 2 }}>
          <Img name="katupakkam-wide" alt="Villa 49 in Kattupakkam: a white triplex with hanging planters and a pergola roof" sizes="(max-width: 900px) 100vw, 40vw" gl />
          <figcaption>Villa 49, Kattupakkam. On site now.</figcaption>
        </figure>
      </div>
      <div className="heritage-body">
        <p className="lede" data-rise style={{ '--i': 1 }}>Kolam Homes was founded in 1986 to do the whole job of building: finding the land, designing, building and handing over the keys. We want every buyer to end up with a home that is worth more each year, not just a roof.</p>
        <p data-rise style={{ '--i': 2 }}>Since then we have completed more than 45 projects across Chennai, from villas in Anna Nagar to offices on Cenotaph Road. Each one is built by the same family, to the same standard.</p>
        <dl className="stats" data-rise style={{ '--i': 3 }}>
          <div><dt>Building since</dt><dd><Counter from={1950} to={1986} duration={1800} /></dd></div>
          <div><dt>Projects completed</dt><dd><Counter to={45} suffix="+" /></dd></div>
          <div><dt>Building now</dt><dd><Counter to={5} /></dd></div>
        </dl>
        <Link className="text-link" to="/about" data-rise style={{ '--i': 4 }}>Our story <span className="arrow" aria-hidden="true">→</span></Link>
      </div>
    </Reveal>
  )
}
