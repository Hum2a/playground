import { useEffect, useState } from 'react'
import {
  applyArchiveTheme,
  isArchiveTheme,
  readStoredTheme,
  storeTheme,
  type ArchiveTheme,
} from './theme'

function initialTheme(): ArchiveTheme {
  const current = document.documentElement.dataset.theme ?? null
  return isArchiveTheme(current) ? current : 'dark'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ArchiveTheme>(initialTheme)
  const [followsSystem, setFollowsSystem] = useState(() => !readStoredTheme())
  const next: ArchiveTheme = theme === 'dark' ? 'light' : 'dark'

  useEffect(() => {
    if (!followsSystem) return
    const media = window.matchMedia('(prefers-color-scheme: light)')
    const apply = () => {
      const systemTheme: ArchiveTheme = media.matches ? 'light' : 'dark'
      applyArchiveTheme(systemTheme)
      setTheme(systemTheme)
    }
    media.addEventListener('change', apply)
    return () => media.removeEventListener('change', apply)
  }, [followsSystem])

  return (
    <button
      type="button"
      className="shell__theme"
      aria-label={`Switch to ${next} theme (current: ${theme})`}
      title={`Theme: ${theme} — switch to ${next}`}
      aria-pressed={theme === 'light'}
      onClick={() => {
        applyArchiveTheme(next)
        storeTheme(next)
        setFollowsSystem(false)
        setTheme(next)
      }}
    >
      <span aria-hidden="true">{theme === 'light' ? '☀' : '☾'}</span>
    </button>
  )
}
