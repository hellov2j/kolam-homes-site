import { Link } from 'react-router-dom'
import { company } from '../content/company.js'
import LogoMark3D from './LogoMark3D.jsx'
import Reveal from './Reveal.jsx'
import './footer.css'

export default function Footer() {
  return (
    <footer className="footer">
      <Reveal className="footer-top wrap">
        <div className="footer-cta">
          <h2 className="h2" data-rise>Let’s build<br />your home</h2>
          <p className="lede" data-rise style={{ '--i': 1 }}>Tell us what you are looking for: a flat near a good school, a villa with room for parents, an office on a main road. We will get back to you.</p>
          <div className="footer-actions" data-rise style={{ '--i': 2 }}>
            <Link className="btn" to="/contact">Send an enquiry</Link>
            <a className="btn btn--light" href={`tel:${company.phone.tel}`}>{company.phone.label}</a>
          </div>
        </div>
        <LogoMark3D className="footer-mark" />
      </Reveal>

      <div className="footer-grid wrap">
        <div>
          <h3 className="footer-h">Office</h3>
          <p>{company.office}</p>
        </div>
        <div>
          <h3 className="footer-h">Write to us</h3>
          <p><a href={`mailto:${company.email}`}>{company.email}</a></p>
        </div>
        <nav aria-label="Footer">
          <h3 className="footer-h">Pages</h3>
          <ul>
            <li><Link to="/">Home</Link></li>
            <li><Link to="/about">About</Link></li>
            <li><Link to="/contact">Contact</Link></li>
          </ul>
        </nav>
        <nav aria-label="Projects">
          <h3 className="footer-h">Projects</h3>
          <ul>
            <li><Link to="/residential">Residential</Link></li>
            <li><Link to="/commercial">Commercial</Link></li>
          </ul>
        </nav>
      </div>

      <div className="footer-name wrap" aria-hidden="true">Kolam Homes</div>
      <p className="footer-legal wrap">© {new Date().getFullYear()} {company.name}. Building in Chennai since {company.founded}.</p>
    </footer>
  )
}
