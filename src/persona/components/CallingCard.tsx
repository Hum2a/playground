import DecryptedText from '../vendor/react-bits/DecryptedText/DecryptedText'
import GlitchText from '../vendor/react-bits/GlitchText/GlitchText'
import ShinyText from '../vendor/react-bits/ShinyText/ShinyText'
import StarBorder from '../vendor/react-bits/StarBorder/StarBorder'

type Props = {
  onEnter?: () => void
}

export function CallingCard({ onEnter }: Props) {
  return (
    <section className="p5-calling" aria-labelledby="p5-calling-title">
      <div className="p5-calling__card">
        <p className="p5-calling__eyebrow">
          <ShinyText text="CALLING CARD" speed={3} color="#111" shineColor="#E60012" />
        </p>
        <h1 id="p5-calling-title" className="p5-calling__title">
          <GlitchText speed={0.8} enableShadows enableOnHover>
            TAKE YOUR HEART
          </GlitchText>
        </h1>
        <p className="p5-calling__body">
          <DecryptedText
            text="Sir Humza — your distorted desires for motion UI have been noted. The Phantom Gallery opens at midnight."
            animateOn="view"
            sequential
            speed={28}
            maxIterations={12}
          />
        </p>
        <div className="p5-calling__actions">
          <StarBorder
            as="button"
            type="button"
            className="p5-btn"
            color="#E60012"
            duration={4}
            onClick={onEnter}
          >
            Enter the Gallery
          </StarBorder>
        </div>
      </div>
    </section>
  )
}
