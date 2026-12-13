import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import ClickSpark from './vendor/react-bits/ClickSpark/ClickSpark'
import Noise from './vendor/react-bits/Noise/Noise'
import SplashCursor from './vendor/react-bits/SplashCursor/SplashCursor'
import TargetCursor from './vendor/react-bits/TargetCursor/TargetCursor'
import { personaCatalogue } from './data/assets'
import { AllOutSplash } from './components/AllOutSplash'
import { useDocumentTitle } from '../app/useDocumentTitle'
import './styles/persona.css'

export function PersonaLayout() {
  useDocumentTitle('Persona 5 Gallery')
  const location = useLocation()
  const navigate = useNavigate()
  const [splash, setSplash] = useState(false)
  const [reduceFx, setReduceFx] = useState(false)

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const sync = () => setReduceFx(mq.matches)
    sync()
    mq.addEventListener('change', sync)
    return () => mq.removeEventListener('change', sync)
  }, [])

  useEffect(() => {
    document.documentElement.dataset.personaTheme = 'p5'
    return () => {
      delete document.documentElement.dataset.personaTheme
    }
  }, [])

  const triggerEnter = () => {
    if (reduceFx) {
      navigate('/persona/gallery')
      return
    }
    setSplash(true)
  }

  return (
    <div className="p5-root" data-assets-ready={personaCatalogue.assetsReady ? 'true' : 'false'}>
      {!reduceFx && (
        <>
          <SplashCursor
            colors={['#E60012', '#111111', '#ffffff', '#4E9E8F']}
            intensity={0.45}
            quality="medium"
            zIndex={40}
          />
          <TargetCursor
            targetSelector="[data-p5-target], a, button"
            cursorColor="#E60012"
            hideDefaultCursor={false}
            spinDuration={2.2}
          />
        </>
      )}
      <Noise opacity={0.07} size={120} blendMode="overlay" className="p5-noise" />
      <AllOutSplash
        active={splash}
        onDone={() => {
          setSplash(false)
          navigate('/persona/gallery')
        }}
      />

      <ClickSpark sparkColor="#E60012" sparkCount={10} sparkRadius={28}>
        <div className="p5-shell">
          <a className="p5-skip" href="#p5-main">
            Skip to content
          </a>
          <header className="p5-header">
            <Link to="/persona" className="p5-wordmark" data-p5-target>
              <span className="p5-wordmark__mark" aria-hidden="true">
                P5
              </span>
              <span className="p5-wordmark__text">Phantom Gallery</span>
            </Link>
            <nav className="p5-nav" aria-label="Persona gallery">
              <NavLink to="/persona" end data-p5-target>
                Calling Card
              </NavLink>
              <NavLink to="/persona/thieves" data-p5-target>
                Thieves
              </NavLink>
              <NavLink to="/persona/gallery" data-p5-target>
                Gallery
              </NavLink>
              <NavLink to="/persona/personas" data-p5-target>
                Personas
              </NavLink>
              <Link to="/" className="p5-nav__exit" data-p5-target>
                ← Archive
              </Link>
            </nav>
          </header>

          {!personaCatalogue.assetsReady && (
            <div className="p5-banner" role="status">
              Placeholder mode — licensed images pull at deploy when{' '}
              <code>P5_ASSETS_KEY</code> is set ({personaCatalogue.selectionCount} assets selected ·{' '}
              {personaCatalogue.totalManifestCount} in manifest).
            </div>
          )}

          <main id="p5-main" className="p5-main" key={location.pathname} tabIndex={-1}>
            <Outlet context={{ triggerEnter }} />
          </main>

          <footer className="p5-footer">
            <p>{personaCatalogue.notice}</p>
            <p>
              Motion effects from{' '}
              <a href="https://reactbits.dev" rel="noreferrer" target="_blank">
                React Bits
              </a>
              . Not affiliated with ATLUS / SEGA.
            </p>
          </footer>
        </div>
      </ClickSpark>
    </div>
  )
}
