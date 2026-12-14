import { Routes, Route } from 'react-router-dom'
import Nav from './components/Nav.jsx'
import Footer from './components/Footer.jsx'
import SmoothScroll from './components/SmoothScroll.jsx'
import PageTransition from './components/PageTransition.jsx'
import Meta from './components/Meta.jsx'
import Home from './pages/Home.jsx'
import NotFound from './pages/NotFound.jsx'
import ProjectsIndex from './pages/ProjectsIndex.jsx'
import Project from './pages/Project.jsx'
import About from './pages/About.jsx'
import Contact from './pages/Contact.jsx'

export function AppRoutes() {
  return (
    <>
      <SmoothScroll />
      <PageTransition />
      <Meta />
      <a className="skip" href="#main">Skip to content</a>
      <Nav />
      <div id="main">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/residential" element={<ProjectsIndex category="residential" key="residential" />} />
          <Route path="/commercial" element={<ProjectsIndex category="commercial" key="commercial" />} />
          <Route path="/projects/:slug" element={<Project />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </div>
      <Footer />
    </>
  )
}
export default AppRoutes
