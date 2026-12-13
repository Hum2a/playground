import FaultyTerminal from '../vendor/react-bits/FaultyTerminal/FaultyTerminal'
import ScrollReveal from '../vendor/react-bits/ScrollReveal/ScrollReveal'
import { ThiefSelect } from '../components/ThiefSelect'
import { useDocumentTitle } from '../../app/useDocumentTitle'

export function PersonaThieves() {
  useDocumentTitle('Persona 5 — Phantom Thieves')

  return (
    <div className="p5-page">
      <div className="p5-page__terminal" aria-hidden="true">
        <FaultyTerminal tint="#E60012" scale={1.1} mouseReact brightness={0.55} />
      </div>
      <ScrollReveal containerClassName="p5-scroll-title">
        Choose your thief
      </ScrollReveal>
      <ThiefSelect />
    </div>
  )
}
