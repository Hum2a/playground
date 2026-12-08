import { afterEach, describe, expect, it } from 'vitest'
import {
  applyArchiveTheme,
  isArchiveTheme,
  resolveArchiveTheme,
  storeTheme,
  THEME_STORAGE_KEY,
} from './theme'

describe('resolveArchiveTheme', () => {
  it('prefers a stored light or dark choice', () => {
    expect(resolveArchiveTheme('light', false)).toBe('light')
    expect(resolveArchiveTheme('dark', true)).toBe('dark')
  })

  it('follows the OS when nothing valid is stored', () => {
    expect(resolveArchiveTheme(null, true)).toBe('light')
    expect(resolveArchiveTheme('sepia', false)).toBe('dark')
    expect(isArchiveTheme('light')).toBe(true)
    expect(isArchiveTheme('auto')).toBe(false)
  })
})

describe('applyArchiveTheme', () => {
  afterEach(() => {
    document.documentElement.removeAttribute('data-theme')
    document.documentElement.style.colorScheme = ''
    localStorage.clear()
  })

  it('sets the document theme and theme-color', () => {
    document.head.innerHTML = '<meta name="theme-color" content="#12141a">'
    applyArchiveTheme('light')
    expect(document.documentElement.dataset.theme).toBe('light')
    expect(document.documentElement.style.colorScheme).toBe('light')
    expect(document.querySelector('meta[name="theme-color"]')?.getAttribute('content')).toBe(
      '#f6f4ef',
    )
  })

  it('persists the choice', () => {
    storeTheme('light')
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('light')
  })
})
