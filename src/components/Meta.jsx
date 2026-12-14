import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { pageMeta } from '../content/routes.js'

/** Keeps the tab title and description in step with client-side navigation. */
export default function Meta() {
  const { pathname } = useLocation()
  useEffect(() => {
    const m = pageMeta(pathname)
    document.title = m.title
    document.querySelector('meta[name="description"]')?.setAttribute('content', m.description)
  }, [pathname])
  return null
}
