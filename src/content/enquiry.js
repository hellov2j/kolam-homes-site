// Shared by the contact form (instant feedback) and the server (the real check).
import { projects } from './projects.js'

const SLUGS = new Set(projects.map(p => p.slug))
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

/** Checks and tidies an enquiry. Returns { ok, value, errors } with one message per bad field. */
export function validateEnquiry(body = {}) {
  const s = (v) => (typeof v === 'string' ? v.trim() : '')
  const value = {
    name: s(body.name), email: s(body.email), phone: s(body.phone), message: s(body.message),
    project: SLUGS.has(s(body.project)) ? s(body.project) : null,
  }
  const errors = {}
  if (value.name.length < 2 || value.name.length > 80) errors.name = 'Please enter your name.'
  if (!EMAIL.test(value.email) || value.email.length > 120) errors.email = 'Please enter an email address like name@example.com.'
  const digits = value.phone.replace(/[\s()+-]/g, '')
  if (!/^\d{8,15}$/.test(digits)) errors.phone = 'Please enter a phone number with 8 to 15 digits.'
  if (value.message.length < 5 || value.message.length > 2000) errors.message = 'Please tell us a little about what you are looking for.'
  if (s(body.website)) errors.website = 'Rejected.' // honeypot: people never see this field
  return { ok: Object.keys(errors).length === 0, value, errors }
}
