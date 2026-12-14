import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../src/App.jsx'

const at = path => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)
const fill = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } })

afterEach(() => { delete global.fetch })

test('about page has its title and story', () => {
  at('/about')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/our story/i)
  expect(screen.getAllByText(/1986/).length).toBeGreaterThan(0)
})

test('contact form shows field errors and does not send', () => {
  global.fetch = vi.fn()
  at('/contact')
  fireEvent.click(screen.getByRole('button', { name: /send enquiry/i }))
  expect(screen.getByText(/please enter your name/i)).toBeInTheDocument()
  expect(screen.getByLabelText(/email/i)).toHaveAttribute('aria-invalid', 'true')
  expect(global.fetch).not.toHaveBeenCalled()
})

test('contact form preselects the project and posts the enquiry', async () => {
  global.fetch = vi.fn().mockResolvedValue({ ok: true, status: 201, json: async () => ({ ok: true }) })
  at('/contact?project=serene')
  expect(screen.getByLabelText(/^project$/i)).toHaveValue('serene')
  fill(/name/i, 'Asha R'); fill(/email/i, 'asha@example.com'); fill(/phone/i, '98400 12345'); fill(/message/i, 'Looking for a 4 BHK.')
  fireEvent.click(screen.getByRole('button', { name: /send enquiry/i }))
  await waitFor(() => expect(screen.getByRole('status')).toHaveTextContent(/thank you/i))
  const [url, opts] = global.fetch.mock.calls[0]
  expect(url).toBe('/api/enquiry')
  expect(JSON.parse(opts.body)).toMatchObject({ name: 'Asha R', project: 'serene' })
})

test('a server failure is reported, and the typed message is kept', async () => {
  global.fetch = vi.fn().mockRejectedValue(new Error('offline'))
  at('/contact')
  fill(/name/i, 'Asha R'); fill(/email/i, 'asha@example.com'); fill(/phone/i, '98400 12345'); fill(/message/i, 'Looking for a flat.')
  fireEvent.click(screen.getByRole('button', { name: /send enquiry/i }))
  await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent(/could not send/i))
  expect(screen.getByLabelText(/message/i)).toHaveValue('Looking for a flat.')
})
