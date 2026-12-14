import { render, screen, fireEvent, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { AppRoutes } from '../src/App.jsx'

const at = path => render(<MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter>)

test('residential index shows ongoing by default and completed when asked', () => {
  const { unmount } = at('/residential')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/residential/i)
  expect(screen.getByRole('heading', { name: /villa 49/i })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /al block/i })).toBeNull()
  unmount()
  at('/residential?status=completed')
  expect(screen.getByRole('heading', { name: /al block/i })).toBeInTheDocument()
  expect(screen.queryByRole('heading', { name: /villa 49/i })).toBeNull()
})

test('the status tabs switch the list', () => {
  at('/commercial')
  expect(screen.getByRole('heading', { name: /peters road/i })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('tab', { name: /completed/i }))
  expect(screen.getByRole('heading', { name: /mandaveli/i })).toBeInTheDocument()
  expect(screen.getByRole('tab', { name: /completed/i })).toHaveAttribute('aria-selected', 'true')
})

test('project page: title, specs, plan tabs and gallery lightbox', () => {
  at('/projects/villa-49')
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent(/villa 49/i)
  expect(screen.getByText(/3 BHK triplex/i)).toBeInTheDocument()
  const plans = screen.getByRole('tablist', { name: /floor plans/i })
  fireEvent.click(within(plans).getByRole('tab', { name: /second floor/i }))
  expect(screen.getByRole('img', { name: /second floor plan/i })).toBeInTheDocument()
  fireEvent.click(screen.getByRole('button', { name: /open kitchen/i }))
  const dialog = screen.getByRole('dialog')
  expect(within(dialog).getByRole('img', { name: /kitchen/i })).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'ArrowRight' })
  expect(within(screen.getByRole('dialog')).getByRole('img', { name: /dining/i })).toBeInTheDocument()
  fireEvent.keyDown(window, { key: 'Escape' })
  expect(screen.queryByRole('dialog')).toBeNull()
})

test('completed projects and unknown slugs have no page', () => {
  const { unmount } = at('/projects/al-block')
  expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  unmount()
  at('/projects/xyz')
  expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
})
