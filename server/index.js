import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { createApp } from './app.js'

const here = path.dirname(fileURLToPath(import.meta.url))
const port = Number(process.env.PORT) || 8791
createApp({ dataFile: path.join(here, 'data', 'enquiries.json'), distDir: path.join(here, '..', 'dist') })
  .listen(port, () => console.log(`Kolam Homes on http://localhost:${port}`))
