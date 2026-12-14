import { render } from '@testing-library/react'
import HeroVideo from '../src/hero/HeroVideo.jsx'

test('without WebGL the hero falls back to plain videos with posters', () => {
  const { container } = render(<HeroVideo mode="day" />)
  const vids = container.querySelectorAll('video')
  expect(vids.length).toBe(2)
  vids.forEach(v => expect(v.getAttribute('poster')).toMatch(/\/media\/video\/(day|night)\.jpg/))
  expect(container.querySelector('[data-hero-fallback]')).not.toBeNull()
})
