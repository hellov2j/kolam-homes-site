import { useEffect, useLayoutEffect, useRef } from 'react'

// Layout effect in the browser (pins before paint); plain effect during prerender, where layout effects warn.
const useIsoLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Reveal from '../../components/Reveal.jsx'
import ProjectCard from '../../components/ProjectCard.jsx'
import { ongoing } from '../../content/projects.js'

gsap.registerPlugin(ScrollTrigger)

/** Desktop: the section pins and the five ongoing projects travel past. Phone or reduced motion: a swipeable row. */
export default function WorkInProgress() {
  const section = useRef(null)
  const track = useRef(null)
  const list = ongoing()

  useIsoLayoutEffect(() => {
    const mm = gsap.matchMedia()
    mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
      const distance = () => track.current.scrollWidth - track.current.parentElement.clientWidth
      gsap.to(track.current, {
        x: () => -distance(), ease: 'none',
        scrollTrigger: { trigger: section.current, start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
      })
    })
    return () => mm.revert()
  }, [])

  return (
    <section ref={section} className="wip" aria-labelledby="wip-title">
      <Reveal className="wip-head wrap">
        <h2 id="wip-title" className="h2" data-rise>Work in<br />progress</h2>
        <p className="lede" data-rise style={{ '--i': 1 }}>Five projects are on site right now, four homes and one office building. Each one follows the same brief: modern, sustainable design that lasts.</p>
      </Reveal>
      <div className="wip-viewport wrap">
        <ol className="wip-track" ref={track}>
          {list.map(p => <li key={p.slug}><ProjectCard project={p} /></li>)}
        </ol>
      </div>
    </section>
  )
}
