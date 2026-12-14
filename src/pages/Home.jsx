import Hero from './home/Hero.jsx'
import Heritage from './home/Heritage.jsx'
import Kolam from './home/Kolam.jsx'
import Split from './home/Split.jsx'
import WorkInProgress from './home/WorkInProgress.jsx'
import HandedOver from './home/HandedOver.jsx'
import './home/home.css'

export default function Home() {
  return (
    <main>
      <Hero />
      <Heritage />
      <Kolam />
      <Split />
      <WorkInProgress />
      <HandedOver />
    </main>
  )
}
