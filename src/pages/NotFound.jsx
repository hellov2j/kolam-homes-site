import { Link } from 'react-router-dom'
export default function NotFound() {
  return (
    <main className="wrap" style={{ minHeight: '70svh', display: 'grid', alignContent: 'center', gap: 32 }}>
      <h1 style={{ fontSize: 'var(--size-h2)', textTransform: 'uppercase' }}>Page not found</h1>
      <p>That address doesn’t lead to one of our pages.</p>
      <p><Link className="btn" to="/">Back to home</Link></p>
    </main>
  )
}
