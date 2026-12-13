import { useOutletContext } from 'react-router-dom'
import Balatro from '../vendor/react-bits/Balatro/Balatro'
import CircularText from '../vendor/react-bits/CircularText/CircularText'
import CountUp from '../vendor/react-bits/CountUp/CountUp'
import FadeContent from '../vendor/react-bits/FadeContent/FadeContent'
import TrueFocus from '../vendor/react-bits/TrueFocus/TrueFocus'
import { CallingCard } from '../components/CallingCard'
import { ThiefSelect } from '../components/ThiefSelect'
import { personaCatalogue } from '../data/assets'
import { useDocumentTitle } from '../../app/useDocumentTitle'

type Ctx = { triggerEnter: () => void }

export function PersonaHome() {
  useDocumentTitle('Persona 5 — Calling Card')
  const { triggerEnter } = useOutletContext<Ctx>()

  return (
    <div className="p5-home">
      <div className="p5-home__bg" aria-hidden="true">
        <Balatro
          color1="#E60012"
          color2="#0a0a0a"
          color3="#ffffff"
          mouseInteraction
          opacity={0.55}
          speed={0.6}
        />
      </div>

      <div className="p5-home__hero">
        <div className="p5-home__orbit" aria-hidden="true">
          <CircularText
            text="PHANTOM THIEVES • TAKE YOUR HEART • "
            spinDuration={28}
            className="p5-circular"
          />
        </div>
        <CallingCard onEnter={triggerEnter} />
      </div>

      <FadeContent className="p5-stats" blur duration={0.9}>
        <div className="p5-stat">
          <CountUp to={personaCatalogue.selectionCount} duration={1.4} className="p5-stat__n" />
          <span>Selected assets</span>
        </div>
        <div className="p5-stat">
          <CountUp to={personaCatalogue.games.length} duration={1.2} className="p5-stat__n" />
          <span>Games</span>
        </div>
        <div className="p5-stat">
          <CountUp to={personaCatalogue.totalManifestCount} duration={1.6} className="p5-stat__n" />
          <span>Manifest total</span>
        </div>
      </FadeContent>

      <div className="p5-home__focus">
        <TrueFocus
          sentence="Steal the Show Steal the Heart"
          focusStyle="brackets"
          borderColor="#E60012"
        />
      </div>

      <ThiefSelect />
    </div>
  )
}
