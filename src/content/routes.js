import { company } from './company.js'
import { getProject, projects } from './projects.js'

const SUFFIX = `${company.name}, Chennai`
const DEFAULT_IMAGE = '/media/video/day.jpg'

const STATIC = {
  '/': { title: `${company.name} — Crafting homes in Chennai since 1986`, description: `Homes and workplaces across Chennai, built by one family-run developer since 1986. More than ${company.projectsCompleted} projects handed over.` },
  '/residential': { title: `Residential projects — ${SUFFIX}`, description: 'Apartments, villas and duplexes across Chennai: the homes we are building now, and the ones families already live in.' },
  '/commercial': { title: `Commercial projects — ${SUFFIX}`, description: 'Offices and shop floors on Chennai’s main roads: what we are building now, and what we have handed over.' },
  '/about': { title: `Our story — ${SUFFIX}`, description: `Founded in 1986, ${company.name} builds homes and commercial spaces across Chennai, with quality, service and a fair price.` },
  '/contact': { title: `Contact — ${SUFFIX}`, description: 'Ask about a home being built, a site you own or an office you need. Leave your details and we will get back to you.' },
}

/** Title, description, share image and HTTP status for a path. Unknown paths are 404s. */
export function pageMeta(pathname) {
  const path = pathname.replace(/\/+$/, '') || '/'
  if (STATIC[path]) return { ...STATIC[path], image: DEFAULT_IMAGE, path, status: 200 }
  const m = path.match(/^\/projects\/([^/]+)$/)
  const p = m && getProject(m[1])
  if (p) return { title: `${p.name}, ${p.area} — ${SUFFIX}`, description: p.blurb, image: p.cover ? `/media/img/${p.cover}@1280.webp` : DEFAULT_IMAGE, path, status: 200 }
  return { title: `Page not found — ${company.name}`, description: STATIC['/'].description, image: DEFAULT_IMAGE, path, status: 404 }
}

/** Every path that has a page, for prerendering and the server's route table. */
export const allPaths = () => [...Object.keys(STATIC), ...projects.filter(p => p.page).map(p => `/projects/${p.slug}`)]
