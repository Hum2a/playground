import { useState } from 'react'
import {
  applyArchiveTheme,
  isArchiveTheme,
  storeTheme,
  type ArchiveTheme,
} from './theme'

function initialTheme(): ArchiveTheme {
  const current = document.documentElement.dataset.theme ?? null
  return isArchiveTheme(current) ? current : 'dark'
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<ArchiveTheme>(initialTheme)
  const next: ArchiveTheme = theme === 'dark' ? 'light' : 'dark'

  return (
    <button
      type="button"
      className="shell__theme"
      aria-label={next === 'light' ? 'Use light theme' : 'Use dark theme'}
      aria-pressed={theme === 'light'}
      onClick={() => {
        applyArchiveTheme(next)
        storeTheme(next)
        setTheme(next)
      }}
    >
      {next === 'light' ? 'Light' : 'Dark'}
    </button>
  )
}
