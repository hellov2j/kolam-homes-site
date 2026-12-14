// @vitest-environment node
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import request from 'supertest'
import { createApp, validateEnquiry } from '../server/app.js'

const tmp = () => path.join(fs.mkdtempSync(path.join(os.tmpdir(), 'kolam-')), 'enquiries.json')
const good = { name: 'Asha R', email: 'asha@example.com', phone: '+91 98400 12345', message: 'Looking for a 3 BHK near Anna Nagar.', project: 'villa-49' }

test('validateEnquiry accepts a real enquiry and trims it', () => {
  const r = validateEnquiry({ ...good, name: '  Asha R  ' })
  expect(r.ok).toBe(true)
  expect(r.value.name).toBe('Asha R')
})

test('validateEnquiry names each bad field', () => {
  const r = validateEnquiry({ name: 'A', email: 'nope', phone: '12', message: '' })
  expect(r.ok).toBe(false)
  expect(Object.keys(r.errors).sort()).toEqual(['email', 'message', 'name', 'phone'])
})

test('unknown project slugs are dropped, not stored', () => {
  expect(validateEnquiry({ ...good, project: '<script>' }).value.project).toBeNull()
})

test('POST /api/enquiry stores a valid enquiry', async () => {
  const file = tmp()
  const res = await request(createApp({ dataFile: file })).post('/api/enquiry').send(good)
  expect(res.status).toBe(201)
  const saved = JSON.parse(fs.readFileSync(file, 'utf8'))
  expect(saved).toHaveLength(1)
  expect(saved[0]).toMatchObject({ name: 'Asha R', project: 'villa-49' })
  expect(saved[0].receivedAt).toMatch(/^\d{4}-/)
})

test('invalid, spam and oversized posts are refused and nothing is written', async () => {
  const file = tmp()
  const app = createApp({ dataFile: file })
  expect((await request(app).post('/api/enquiry').send({ name: 'x' })).status).toBe(400)
  expect((await request(app).post('/api/enquiry').send({ ...good, website: 'http://spam' })).status).toBe(400)
  expect((await request(app).post('/api/enquiry').send({ ...good, message: 'x'.repeat(20000) })).status).toBe(413)
  expect((await request(app).post('/api/enquiry').set('content-type', 'application/json').send('{bad json')).status).toBe(400)
  expect(fs.existsSync(file)).toBe(false)
})

test('serves prerendered pages, and unknown paths get a real 404 page', async () => {
  const dist = fs.mkdtempSync(path.join(os.tmpdir(), 'kolam-dist-'))
  fs.writeFileSync(path.join(dist, 'index.html'), '<h1>Home</h1>')
  fs.writeFileSync(path.join(dist, '404.html'), '<h1>Page not found</h1>')
  fs.mkdirSync(path.join(dist, 'about'))
  fs.writeFileSync(path.join(dist, 'about', 'index.html'), '<h1>Our story</h1>')
  const app = createApp({ dataFile: tmp(), distDir: dist })
  expect((await request(app).get('/')).text).toContain('Home')
  const about = await request(app).get('/about/')
  expect(about.status).toBe(200); expect(about.text).toContain('Our story')
  const missing = await request(app).get('/nope')
  expect(missing.status).toBe(404); expect(missing.text).toContain('Page not found')
  expect((await request(app).get('/../package.json')).status).toBe(404)
  expect((await request(app).get('/api/missing')).status).toBe(404)
})
