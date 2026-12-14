// Runs after `vite build` and `vite build --ssr`: writes real HTML for every page (plus 404.html,
// sitemap.xml and robots.txt) into dist/, so crawlers, link previews and no-JS visitors get content.
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const dist = path.join(root, 'dist')
const ssr = path.join(root, 'dist-ssr')
const { render, pageMeta, allPaths } = await import(pathToFileURL(path.join(ssr, 'entry-server.js')).href)
const { company } = await import(pathToFileURL(path.join(root, 'src', 'content', 'company.js')).href)
const template = fs.readFileSync(path.join(dist, 'index.html'), 'utf8')
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

const org = {
  '@context': 'https://schema.org', '@type': 'Organization', name: company.name, url: company.site,
  foundingDate: String(company.founded), email: company.email, telephone: company.phone.tel,
  address: { '@type': 'PostalAddress', streetAddress: company.office, addressLocality: 'Chennai', addressCountry: 'IN' },
}

function page(url) {
  const m = pageMeta(url)
  const abs = (p) => company.site + p
  const head = [
    `<title>${esc(m.title)}</title>`,
    `<meta name="description" content="${esc(m.description)}" />`,
    m.status === 200 ? `<link rel="canonical" href="${abs(m.path)}" />` : '<meta name="robots" content="noindex" />',
    '<meta property="og:type" content="website" />',
    `<meta property="og:site_name" content="${esc(company.name)}" />`,
    `<meta property="og:title" content="${esc(m.title)}" />`,
    `<meta property="og:description" content="${esc(m.description)}" />`,
    `<meta property="og:image" content="${abs(m.image)}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    '<meta name="theme-color" content="#0a0a3c" />',
    `<script type="application/ld+json">${JSON.stringify(org).replace(/</g, '\\u003c')}</script>`,
  ].join('\n    ')
  const out = template.replace(/<!--meta-->[\s\S]*?<!--\/meta-->/, head).replace('<!--app-->', render(url))
  if (out.includes('<!--meta-->') || out.includes('<!--app-->')) throw new Error(`markers left in ${url}`)
  return out
}

for (const url of allPaths()) {
  const file = path.join(dist, url === '/' ? '' : url, 'index.html')
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, page(url))
}
fs.writeFileSync(path.join(dist, '404.html'), page('/404'))
const urls = allPaths().map(u => `  <url><loc>${company.site}${u}</loc></url>`).join('\n')
fs.writeFileSync(path.join(dist, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
fs.writeFileSync(path.join(dist, 'robots.txt'), `User-agent: *\nAllow: /\nSitemap: ${company.site}/sitemap.xml\n`)
fs.rmSync(ssr, { recursive: true, force: true })
console.log(`prerendered ${allPaths().length} pages + 404`)
