import { useEffect, useState } from 'react'
import LetterGlitch from '../vendor/react-bits/LetterGlitch/LetterGlitch'
import FuzzyText from '../vendor/react-bits/FuzzyText/FuzzyText'

type Props = {
  active: boolean
  onDone?: () => void
}

/** All-out-attack style loading splash — abstract shapes only, no character art. */
export function AllOutSplash({ active, onDone }: Props) {
  const [phase, setPhase] = useState<'idle' | 'go' | 'out'>('idle')

  useEffect(() => {
    if (!active) {
      setPhase('idle')
      return
    }
    setPhase('go')
    const reduce =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const t1 = window.setTimeout(() => setPhase('out'), reduce ? 200 : 1400)
    const t2 = window.setTimeout(() => onDone?.(), reduce ? 280 : 1800)
    return () => {
      window.clearTimeout(t1)
      window.clearTimeout(t2)
    }
  }, [active, onDone])

  if (phase === 'idle') return null

  return (
    <div
      className={`p5-allout ${phase === 'out' ? 'is-out' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="All-out attack transition"
    >
      <div className="p5-allout__glitch" aria-hidden="true">
        <LetterGlitch
          glitchColors={['#E60012', '#111111', '#ffffff']}
          glitchAmount={1.2}
          speed={1.4}
          baseColor="#1a0505"
          characters="01TAKE♥"
        />
      </div>
      <div className="p5-allout__slash" aria-hidden="true" />
      <div className="p5-allout__slash p5-allout__slash--2" aria-hidden="true" />
      <p className="p5-allout__label">
        <FuzzyText fontSize="clamp(2rem, 8vw, 5rem)" color="#fff" baseIntensity={0.15} hoverIntensity={0.45}>
          ALL-OUT ATTACK
        </FuzzyText>
      </p>
    </div>
  )
}
