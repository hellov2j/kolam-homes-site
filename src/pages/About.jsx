import { Link } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import Img from '../components/Img.jsx'
import Counter from '../components/Counter.jsx'
import './about.css'

export default function About() {
  return (
    <main className="about">
      <Reveal as="header" className="about-head wrap">
        <h1 className="about-title" data-rise><span className="line-mask"><span>Our story</span></span></h1>
        <p className="lede about-lede" data-rise style={{ '--i': 1 }}>Founded in 1986, Kolam Homes builds homes and commercial spaces across Chennai. Over the decades our care for quality has earned the trust of the families and businesses who live and work in what we build.</p>
      </Reveal>

      <Reveal className="about-wide wrap">
        <figure data-reveal-img><Img name="how-we-work" alt="A bright living room with a curved white sofa and a reading corner" eager sizes="100vw" gl /></figure>
      </Reveal>

      <Reveal as="section" className="section wrap about-work" aria-labelledby="work-title">
        <h2 id="work-title" className="h2" data-rise>How we work</h2>
        <div className="about-work-body">
          <p className="about-statement" data-rise style={{ '--i': 1 }}>Thirty-five years of studying the Chennai market, street by street.</p>
          <p data-rise style={{ '--i': 2 }}>With more than 45 projects completed, we take pride in quality, careful design and good workmanship. We plan for the long term: the right plot, the right homes, the right materials.</p>
          <p data-rise style={{ '--i': 3 }}>We build spaces that stand the test of time and keep their value for the next generation.</p>
          <dl className="stats" data-rise style={{ '--i': 4 }}>
            <div><dt>Founded</dt><dd><Counter from={1950} to={1986} duration={1800} /></dd></div>
            <div><dt>Projects completed</dt><dd><Counter to={45} suffix="+" /></dd></div>
            <div><dt>Years of experience</dt><dd><Counter to={35} suffix="+" /></dd></div>
          </dl>
        </div>
      </Reveal>

      <Reveal as="section" className="section wrap about-mission" aria-labelledby="mission-title">
        <figure className="about-mission-fig" data-reveal-img><Img name="mission" alt="A dining nook with a round table, a green feature wall and pendant lights" sizes="(max-width: 900px) 100vw, 55vw" gl /></figure>
        <div className="about-mission-body">
          <h2 id="mission-title" className="h2" data-rise>Our mission</h2>
          <p className="about-statement" data-rise style={{ '--i': 1 }}>Put the customer first, every time.</p>
          <p data-rise style={{ '--i': 2 }}>We want to change how modern Chennai lives: creative, environmentally careful buildings that people are proud of, and that leave a lasting, sustainable mark on their street.</p>
          <p data-rise style={{ '--i': 3 }}>For more than three and a half decades our values have not moved: quality, service and a fair price. Much in the industry has changed. That has not.</p>
          <Link className="btn" to="/residential" data-rise style={{ '--i': 4 }}>See what we are building</Link>
        </div>
      </Reveal>
    </main>
  )
}
