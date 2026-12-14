import { useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import Reveal from '../components/Reveal.jsx'
import Img from '../components/Img.jsx'
import { company } from '../content/company.js'
import { ongoing } from '../content/projects.js'
import { validateEnquiry } from '../content/enquiry.js'
import './contact.css'

const FIELDS = [
  { id: 'name', label: 'Your name', type: 'text', autoComplete: 'name' },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { id: 'phone', label: 'Phone', type: 'tel', autoComplete: 'tel', inputMode: 'tel' },
]

export default function Contact() {
  const [params] = useSearchParams()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '', project: params.get('project') ?? '', website: '' })
  const [errors, setErrors] = useState({})
  const [state, setState] = useState('idle') // idle | sending | sent | failed

  const set = (k) => (e) => { setForm(f => ({ ...f, [k]: e.target.value })); if (errors[k]) setErrors(({ [k]: _, ...rest }) => rest) }

  const submit = async (e) => {
    e.preventDefault()
    const check = validateEnquiry(form)
    if (!check.ok) {
      setErrors(check.errors)
      document.getElementById(Object.keys(check.errors)[0])?.focus()
      return
    }
    setState('sending')
    try {
      const res = await fetch('/api/enquiry', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) })
      if (res.status === 400) { const body = await res.json(); setErrors(body.errors ?? {}); setState('idle'); return }
      if (!res.ok) throw new Error(String(res.status))
      setState('sent')
    } catch {
      setState('failed')
    }
  }

  return (
    <main className="contact">
      <Reveal as="header" className="contact-head wrap">
        <h1 className="contact-title" data-rise><span className="line-mask"><span>Let’s</span></span> <span className="line-mask"><span>connect</span></span></h1>
        <p className="lede" data-rise style={{ '--i': 1 }}>Ask about a home that is being built, a site you own or an office you need. Leave your details and we will get back to you.</p>
      </Reveal>

      <div className="contact-grid wrap">
        <Reveal as="section" aria-labelledby="form-title" className="contact-form-wrap">
          <h2 id="form-title" className="h3" data-rise>Send an enquiry</h2>
          {state === 'sent' ? (
            <div className="contact-done" role="status">
              <p className="about-statement">Thank you, {form.name.split(' ')[0]}.</p>
              <p>We have your enquiry and will be in touch at {form.email}.</p>
            </div>
          ) : (
            <form className="contact-form" onSubmit={submit} noValidate data-rise style={{ '--i': 1 }}>
              {FIELDS.map(f => (
                <div className="field" key={f.id}>
                  <label htmlFor={f.id}>{f.label}</label>
                  <input id={f.id} name={f.id} type={f.type} autoComplete={f.autoComplete} inputMode={f.inputMode} value={form[f.id]} onChange={set(f.id)}
                    aria-invalid={errors[f.id] ? 'true' : undefined} aria-describedby={errors[f.id] ? `${f.id}-error` : undefined} required />
                  {errors[f.id] && <p className="field-error" id={`${f.id}-error`}>{errors[f.id]}</p>}
                </div>
              ))}
              <div className="field">
                <label htmlFor="project">Project</label>
                <select id="project" name="project" value={form.project} onChange={set('project')}>
                  <option value="">Not sure yet / something else</option>
                  {ongoing().map(p => <option key={p.slug} value={p.slug}>{p.name}, {p.area}</option>)}
                </select>
              </div>
              <div className="field field--wide">
                <label htmlFor="message">Message</label>
                <textarea id="message" name="message" rows={5} value={form.message} onChange={set('message')}
                  aria-invalid={errors.message ? 'true' : undefined} aria-describedby={errors.message ? 'message-error' : undefined} required />
                {errors.message && <p className="field-error" id="message-error">{errors.message}</p>}
              </div>
              <div className="field-trap" aria-hidden="true">
                <label htmlFor="website">Leave this empty</label>
                <input id="website" name="website" tabIndex={-1} autoComplete="off" value={form.website} onChange={set('website')} />
              </div>
              {state === 'failed' && <p className="field-error field--wide" role="alert">We could not send your enquiry. Please try again, or call us on {company.phone.label}.</p>}
              <button className="btn contact-submit" type="submit" disabled={state === 'sending'}>{state === 'sending' ? 'Sending…' : 'Send enquiry'}</button>
            </form>
          )}
        </Reveal>

        <Reveal as="aside" className="contact-side" aria-label="Office">
          <figure data-reveal-img><Img name="contact" alt="A slim white apartment tower with planted balconies" sizes="(max-width: 900px) 100vw, 40vw" gl /></figure>
          <dl className="contact-details" data-rise style={{ '--i': 1 }}>
            <div><dt>Office</dt><dd>{company.office}</dd></div>
            <div><dt>Phone</dt><dd><a href={`tel:${company.phone.tel}`}>{company.phone.label}</a></dd></div>
            <div><dt>Email</dt><dd><a href={`mailto:${company.email}`}>{company.email}</a></dd></div>
          </dl>
        </Reveal>
      </div>
    </main>
  )
}
