/** Persisted chrome theme. Keep the inline script in `index.html` in sync. */
export const THEME_STORAGE_KEY = 'archive-theme'

export type ArchiveTheme = 'light' | 'dark'

export function isArchiveTheme(value: string | null): value is ArchiveTheme {
  return value === 'light' || value === 'dark'
}

/** Stored choice wins. Otherwise follow the OS. Dark is the archive default. */
export function resolveArchiveTheme(
  stored: string | null,
  prefersLight: boolean,
): ArchiveTheme {
  if (isArchiveTheme(stored)) return stored
  return prefersLight ? 'light' : 'dark'
}

const THEME_COLOR: Record<ArchiveTheme, string> = {
  dark: '#12141a',
  light: '#f6f4ef',
}

export function applyArchiveTheme(theme: ArchiveTheme) {
  const root = document.documentElement
  root.dataset.theme = theme
  root.style.colorScheme = theme
  const meta = document.querySelector('meta[name="theme-color"]')
  if (meta) meta.setAttribute('content', THEME_COLOR[theme])
}

export function readStoredTheme(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY)
  } catch {
    return null
  }
}

export function storeTheme(theme: ArchiveTheme) {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    /* Private mode and disabled storage still apply for this view. */
  }
}
