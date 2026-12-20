import { useEffect, useState } from 'react'
import { NavLink, Outlet, useLocation } from 'react-router-dom'
import { RouteErrorBoundary } from './RouteErrorBoundary'
import { ThemeToggle } from './ThemeToggle'
import './shell.css'

function ArchiveMark() {
  return (
    <svg className="shell__mark" viewBox="0 0 32 32" aria-hidden="true">
      <rect
        x="2.5"
        y="2.5"
        width="27"
        height="27"
        rx="5"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
      />
      <path
        d="M9 11.5h14M9 16h10M9 20.5h6"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="square"
      />
    </svg>
  )
}

export function Shell() {
  const { pathname } = useLocation()
  const onCatalogue = pathname === '/'
  const reserveViewport = onCatalogue || pathname.startsWith('/s/')
  const skipHref = onCatalogue ? '#catalogue-filters' : '#main-content'
  const skipLabel = onCatalogue ? 'Skip to filters' : 'Skip to content'
  const [menuOpen,setMenuOpen]=useState(false)
  useEffect(()=>{setMenuOpen(false)},[pathname])
  useEffect(()=>{if(!menuOpen)return;const f=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenuOpen(false)};document.addEventListener('keydown',f);return ()=>document.removeEventListener('keydown',f)},[menuOpen])

  return (
    <div className="shell">
      <a className="shell__skip" href={skipHref}>
        {skipLabel}
      </a>
      <header className="shell__header">
        <NavLink to="/" className="shell__wordmark" end aria-label="Specimen Archive home">
          <ArchiveMark />
          <span className="shell__wordmark-text">Specimen Archive</span>
        </NavLink>
        <button type="button" className="shell__menu-btn" aria-expanded={menuOpen} aria-controls="primary-nav" aria-label={menuOpen?'Close menu':'Open menu'} onClick={()=>setMenuOpen(v=>!v)}>{menuOpen?'×':'☰'}</button>
        <div className={menuOpen?'shell__tools shell__tools--open':'shell__tools'}>
          <nav className="shell__nav" id="primary-nav" aria-label="Primary">
            <NavLink to="/" end className="shell__nav-link">
              Catalogue
            </NavLink>
            <NavLink to="/playground" className="shell__nav-link">
              Playground
            </NavLink>
            <NavLink to="/persona" className="shell__nav-link">
              Persona
            </NavLink>
            <NavLink to="/docs" end className="shell__nav-link">
              Docs
            </NavLink>
            <NavLink to="/about" end className="shell__nav-link">
              About
            </NavLink>
          </nav>
          <ThemeToggle />
        </div>
      </header>
      <main
        className={reserveViewport ? 'shell__main shell__main--reserve-viewport' : 'shell__main'}
        id="main-content"
        tabIndex={-1}
      >
        <RouteErrorBoundary>
          <Outlet />
        </RouteErrorBoundary>
      </main>
      <footer className="shell__footer">
        <p className="mono-label">Specimen Archive</p>
        <nav className="shell__footer-nav" aria-label="Secondary">
          <NavLink to="/docs" end>Docs</NavLink>
          <NavLink to="/persona">Persona</NavLink>
          <NavLink to="/about" end>About</NavLink>
          <a href="/llms.txt">Agent guide</a>
          <a href="https://github.com/Hum2a/playground">Source</a>
        </nav>
      </footer>
    </div>
  )
}
