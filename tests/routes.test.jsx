import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../src/App.jsx'

const at = path => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)

test('home renders nav and the title', () => {
  at('/')
  for (const name of ['About', 'Projects', 'Contact']) expect(screen.getAllByRole('link', { name }).length).toBeGreaterThan(0)
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/crafting homes/i)
})

test('unknown path shows not found', () => {
  at('/nowhere/at-all')
  expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
})
