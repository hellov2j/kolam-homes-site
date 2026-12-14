import fs from 'node:fs'
import path from 'node:path'
import { projects, getProject, byCategory, imageSrc } from '../src/content/projects.js'

const pub = p => path.join(process.cwd(), 'public', p)

test('slugs are unique and lookups work', () => {
  const slugs = projects.map(p => p.slug)
  expect(new Set(slugs).size).toBe(slugs.length)
  expect(getProject('villa-49').name).toBe('Villa 49')
  expect(getProject('nope')).toBeUndefined()
})

test('every media file a project names exists on disk', () => {
  const files = []
  for (const p of projects) {
    if (p.cover) files.push(imageSrc(p.cover, 1280), imageSrc(p.cover, 2560))
    for (const g of p.gallery ?? []) files.push(imageSrc(g.img, 1280))
    for (const pl of p.plans ?? []) files.push(`/media/plans/${pl.img}.webp`)
    if (p.keyMap) files.push(imageSrc(p.keyMap, 1280))
    if (p.brochure) files.push(p.brochure)
    if (p.video) files.push(`/media/video/${p.video}.mp4`, `/media/video/${p.video}.jpg`)
  }
  const missing = files.filter(f => !fs.existsSync(pub(f)))
  expect(missing).toEqual([])
})

test('ongoing residential holds the four live projects, in order', () => {
  expect(byCategory('residential', 'ongoing').map(p => p.slug)).toEqual(['villa-49', 'serene', 'sasthiri-street', 'besant-nagar'])
  expect(byCategory('commercial', 'ongoing').map(p => p.slug)).toEqual(['peters-road'])
  expect(byCategory('residential', 'completed')).toHaveLength(8)
  expect(byCategory('commercial', 'completed')).toHaveLength(4)
})

test('only ongoing projects get a page, and no project borrows another one\'s photos', () => {
  for (const p of projects) expect(!!p.page).toBe(p.status === 'ongoing')
  const covers = projects.filter(p => p.cover).map(p => p.cover)
  expect(new Set(covers).size).toBe(covers.length)
})
