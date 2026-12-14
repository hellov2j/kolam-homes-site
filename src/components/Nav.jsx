import { Link, NavLink, useLocation } from 'react-router-dom'
import { company } from '../content/company.js'
import Logo from './Logo.jsx'
import './logo.css'
import './nav.css'

const links = [
  { to: '/about', label: 'About' },
  { to: '/residential', label: 'Projects' },
  { to: '/contact', label: 'Contact' },
]

export default function Nav() {
  const { pathname } = useLocation()
  return (
    <header className="nav wrap">
      <Link to="/" className="nav-logo" aria-label={`${company.name}, home`}>
        <Logo size={38} sub={null} />
      </Link>
      <nav aria-label="Main">
        <ul className="nav-links">
          {links.map(l => (
            <li key={l.to}><NavLink to={l.to} className={({ isActive }) => (isActive || (l.to === '/residential' && /^\/(commercial|projects)/.test(pathname)) ? 'active' : undefined)}>{l.label}</NavLink></li>
          ))}
        </ul>
      </nav>
      <a className="btn nav-call" href={`tel:${company.phone.tel}`}>Call us</a>
    </header>
  )
}
