import fs from 'node:fs'
import path from 'node:path'
import express from 'express'
import { validateEnquiry } from '../src/content/enquiry.js'

export { validateEnquiry }

export function createApp({ dataFile, distDir } = {}) {
  const app = express()
  app.disable('x-powered-by')
  app.use('/api', express.json({ limit: '10kb' }))

  app.post('/api/enquiry', (req, res) => {
    const { ok, value, errors } = validateEnquiry(req.body)
    if (!ok) return res.status(400).json({ errors })
    const list = fs.existsSync(dataFile) ? JSON.parse(fs.readFileSync(dataFile, 'utf8')) : []
    list.push({ ...value, receivedAt: new Date().toISOString() })
    fs.mkdirSync(path.dirname(dataFile), { recursive: true })
    fs.writeFileSync(dataFile, JSON.stringify(list, null, 2))
    res.status(201).json({ ok: true })
  })

  // body-parser errors: oversized → 413, malformed JSON → 400
  app.use('/api', (err, req, res, next) => {
    if (err?.type === 'entity.too.large') return res.status(413).json({ errors: { form: 'That message is too long.' } })
    if (err?.type === 'entity.parse.failed') return res.status(400).json({ errors: { form: 'The form could not be read.' } })
    next(err)
  })

  if (distDir) {
    const noCache = (r, f) => { if (f.endsWith('.html')) r.setHeader('Cache-Control', 'no-cache') }
    app.use(express.static(distDir, { maxAge: '7d', index: false, redirect: false, setHeaders: noCache }))
    // Prerendered pages live at dist/<path>/index.html; anything else is a real 404 with the 404 page.
    app.get(/^(?!\/api\/).*/, (req, res) => {
      const clean = path.posix.normalize(decodeURIComponent(req.path)).replace(/\/+$/, '')
      const file = path.join(distDir, clean, 'index.html')
      const inside = file.startsWith(path.resolve(distDir) + path.sep)
      if (inside && fs.existsSync(file)) return res.set('Cache-Control', 'no-cache').sendFile(file)
      res.status(404).set('Cache-Control', 'no-cache').sendFile(path.join(distDir, '404.html'))
    })
  }
  return app
}
