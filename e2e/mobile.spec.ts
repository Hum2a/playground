import { expect, test, type Page } from '@playwright/test'

/**
 * Mobile / tablet layout guard (MUD-151).
 *
 * Asserts, per touch project and route:
 * - the page does not scroll horizontally (`scrollWidth <= clientWidth`)
 * - the site header fits the viewport
 * - visible primary controls are at least 44×44 CSS pixels
 *
 * A new overflow fails the test and names the element that sticks out.
 * Entries in KNOWN_LAYOUT_FAILURES are current bugs. Do not "fix" them by
 * editing src/ in an infrastructure change, and do not add a row for a
 * regression this change introduced. Remove a row once the layout is fixed.
 */
const TAP_MIN_PX = 44
const SLOP_PX = 1

type FailureKind = 'overflow' | 'header' | 'tap'

type KnownLayoutFailure = {
  id: string
  kind: FailureKind
  /** Viewport widths (CSS px) this bug shows up on. Omit to match every width. */
  widths?: number[]
  /** Pathname, `*` for every route, or a prefix ending in `*`. Query string is ignored. */
  path: string
  /** For tap failures, the control name from the probe. */
  control?: string
  /** Substring of the failure detail, so one control name can allow a single element. */
  textIncludes?: string
  reason: string
}

/**
 * Measured on a local production build (vite preview), Chromium, Dec 2026.
 * Catalogue `?view=large` / `?view=extra-large` and the shell header did not
 * overflow at these widths, so they are not listed.
 */
const KNOWN_LAYOUT_FAILURES: KnownLayoutFailure[] = [
  {
    id: 'detail-320-overflow',
    kind: 'overflow',
    widths: [320],
    path: '/s/coming-soon-tape',
    reason:
      'At 320px the specimen detail page scrolls sideways (scrollWidth 328). Named elements: code.language-html (the markup sample, ~606px wide) and the contract table Notes column (th/td right edge 327px).',
  },
  {
    id: 'docs-320-overflow',
    kind: 'overflow',
    widths: [320],
    path: '/docs',
    reason:
      'At 320px /docs scrolls sideways (scrollWidth 375). Named elements: span.docs-hero__nowrap "@hum2a/playground" (355px wide) and inline code samples (import lines up to ~686px). Wider phones in this matrix did not overflow.',
  },
  {
    id: 'shell-wordmark-short',
    kind: 'tap',
    path: '*',
    control: 'wordmark',
    reason:
      'The shell wordmark link is the logo text, about 22px tall (221–230×22 on phones, 215×22 on the 768 tablet), under the 44px target.',
  },
  {
    id: 'docs-nav-narrow',
    kind: 'tap',
    widths: [768],
    path: '*',
    control: 'nav link',
    textIncludes: '"Docs"',
    reason:
      'At 768px the header shows the inline nav (the phone menu is hidden above 640px) and the Docs link is 40×44px.',
  },
  {
    id: 'docs-install-tabs-narrow',
    kind: 'tap',
    path: '/docs',
    control: 'docs install tab',
    reason:
      'The npm and bun install tabs on /docs are 41×44px.',
  },
  {
    id: 'persona-header-short',
    kind: 'tap',
    path: '/persona',
    control: 'persona header control',
    reason:
      'Persona header controls are under 44px tall: .p5-wordmark ~220×38, and Calling Card / Thieves / Gallery / Personas / ← Archive links ~33px tall.',
  },
]

const ROUTES: { path: string; ready: string }[] = [
  { path: '/', ready: '.filter-bar' },
  { path: '/?view=compact', ready: '.filter-bar' },
  { path: '/?view=standard', ready: '.filter-bar' },
  { path: '/?view=large', ready: '.filter-bar' },
  { path: '/?view=extra-large', ready: '.filter-bar' },
  { path: '/s/coming-soon-tape', ready: '[role="tab"]' },
  { path: '/playground', ready: '.playground' },
  { path: '/docs', ready: '.docs-layout' },
  { path: '/about', ready: '.shell__main' },
  { path: '/persona', ready: '.p5-header' },
]

const PRIMARY_CONTROLS: { name: string; selector: string }[] = [
  { name: 'menu', selector: '.shell__menu-btn' },
  { name: 'wordmark', selector: '.shell__wordmark' },
  { name: 'theme', selector: '.shell__theme' },
  { name: 'nav link', selector: '.shell__nav-link' },
  { name: 'filter toggle', selector: '.filter-bar__toggle' },
  { name: 'search', selector: '.filter-bar__search input' },
  { name: 'view option', selector: '.filter-bar__view-option' },
  { name: 'plate copy', selector: '.specimen-plate .copy-button__btn' },
  { name: 'plate open', selector: '.specimen-plate__open' },
  { name: 'detail tab', selector: '.specimen-detail [role="tab"]' },
  { name: 'docs install tab', selector: '.docs-install__tab' },
  { name: 'docs contents', selector: '.docs-mobile-toc__summary' },
  { name: 'playground pane', selector: '.playground__pane-switch button' },
  { name: 'persona header control', selector: '.p5-header a, .p5-header button' },
]

type OverflowOffender = {
  name: string
  right: number
  width: number
}

type TapOffender = {
  name: string
  width: number
  height: number
  selector: string
}

type LayoutProbe = {
  clientWidth: number
  scrollWidth: number
  header: { present: boolean; fits: boolean; name: string; right: number; width: number } | null
  overflow: OverflowOffender[]
  taps: TapOffender[]
}

function pathnameOf(path: string) {
  return new URL(path, 'http://127.0.0.1').pathname
}

function pathMatches(pattern: string, pathname: string) {
  if (pattern === '*') return true
  if (pattern.endsWith('*')) return pathname.startsWith(pattern.slice(0, -1))
  return pathname === pattern
}

function knownMatch(
  kind: FailureKind,
  width: number,
  pathname: string,
  control: string | undefined,
  detail: string,
) {
  return KNOWN_LAYOUT_FAILURES.find(
    (entry) =>
      entry.kind === kind &&
      pathMatches(entry.path, pathname) &&
      (entry.widths == null || entry.widths.includes(width)) &&
      (entry.control == null || entry.control === control) &&
      (entry.textIncludes == null || detail.includes(entry.textIncludes)),
  )
}

async function settle(page: Page, path: string, ready: string) {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.goto(path, { waitUntil: 'load' })
  await page.locator(ready).first().waitFor({ state: 'visible', timeout: 20_000 })
  if (pathnameOf(path) === '/') {
    await page.locator('.specimen-plate').first().waitFor({ state: 'visible', timeout: 20_000 })
  }
  await page.evaluate(() => document.fonts?.ready)
  const menu = page.locator('.shell__menu-btn')
  if (await menu.isVisible()) {
    await menu.click()
    await page.locator('.shell__tools--open .shell__nav-link').first().waitFor({ state: 'visible' })
  }
}

async function probe(page: Page): Promise<LayoutProbe> {
  return page.evaluate(
    ({ tapMin, slop, controls }) => {
      const doc = document.documentElement
      const clientWidth = doc.clientWidth
      const describe = (el: Element) => {
        const id = el.id ? `#${el.id}` : ''
        const cls = [...el.classList]
          .slice(0, 4)
          .map((name) => `.${name}`)
          .join('')
        const text = (el.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 42)
        return `${el.tagName.toLowerCase()}${id}${cls}${text ? ` "${text}"` : ''}`
      }
      const visible = (el: Element) => {
        const style = getComputedStyle(el)
        if (style.display === 'none' || style.visibility === 'hidden') return false
        const rect = el.getBoundingClientRect()
        return rect.width > 0 && rect.height > 0
      }

      const pageOverflows = doc.scrollWidth > clientWidth + slop
      let overflow: { name: string; right: number; width: number }[] = []
      if (pageOverflows) {
        const stuck = [...document.querySelectorAll('body *')].filter((el) => {
          if (el.closest('iframe') || el.tagName === 'IFRAME') return false
          if (!visible(el)) return false
          const rect = el.getBoundingClientRect()
          return rect.right > clientWidth + slop || rect.left < -slop
        })
        const tight = stuck.filter(
          (el) => !stuck.some((other) => other !== el && el.contains(other)),
        )
        overflow = tight.slice(0, 8).map((el) => {
          const rect = el.getBoundingClientRect()
          return {
            name: describe(el),
            right: Math.round(rect.right),
            width: Math.round(rect.width),
          }
        })
        if (overflow.length === 0) {
          overflow = [
            {
              name: `documentElement scrollWidth=${doc.scrollWidth}`,
              right: doc.scrollWidth,
              width: doc.scrollWidth,
            },
          ]
        }
      }

      const header = document.querySelector('.shell__header, .p5-header')
      let headerProbe: LayoutProbe['header'] = null
      if (header && visible(header)) {
        const rect = header.getBoundingClientRect()
        const fits =
          header.scrollWidth <= header.clientWidth + slop &&
          rect.right <= clientWidth + slop &&
          rect.left >= -slop &&
          rect.width <= clientWidth + slop
        headerProbe = {
          present: true,
          fits,
          name: describe(header),
          right: Math.round(rect.right),
          width: Math.round(rect.width),
        }
      }

      const taps: { name: string; width: number; height: number; selector: string }[] = []
      for (const control of controls) {
        const nodes = [...document.querySelectorAll(control.selector)].filter(visible).slice(0, 6)
        for (const el of nodes) {
          const rect = el.getBoundingClientRect()
          const width = rect.width
          const height = rect.height
          if (width + slop < tapMin || height + slop < tapMin) {
            taps.push({
              name: `${control.name}: ${describe(el)}`,
              width: Math.round(width),
              height: Math.round(height),
              selector: control.selector,
            })
          }
        }
      }

      return { clientWidth, scrollWidth: doc.scrollWidth, header: headerProbe, overflow, taps }
    },
    { tapMin: TAP_MIN_PX, slop: SLOP_PX, controls: PRIMARY_CONTROLS },
  )
}

for (const route of ROUTES) {
  test(`${route.path} fits the viewport and keeps 44px targets`, async ({ page }, testInfo) => {
    await settle(page, route.path, route.ready)
    const width = page.viewportSize()?.width ?? 0
    const pathname = pathnameOf(route.path)
    const layout = await probe(page)

    const notes: string[] = []
    const failures: string[] = []

    const record = (kind: FailureKind, detail: string, control?: string) => {
      const known = knownMatch(kind, width, pathname, control, detail)
      if (known) {
        notes.push(`${known.id} (${known.reason}) — ${detail}`)
        return
      }
      failures.push(detail)
    }

    if (layout.scrollWidth > layout.clientWidth + SLOP_PX) {
      const names = layout.overflow
        .map((item) => `${item.name} (right ${item.right}px, width ${item.width}px)`)
        .join('; ')
      record(
        'overflow',
        `horizontal overflow: scrollWidth ${layout.scrollWidth} > clientWidth ${layout.clientWidth}. Offending element: ${names}`,
      )
    }

    if (!layout.header) {
      record('header', 'no site header (.shell__header or .p5-header) to measure')
    } else if (!layout.header.fits) {
      record(
        'header',
        `header does not fit: ${layout.header.name} (right ${layout.header.right}px, width ${layout.header.width}px, viewport ${layout.clientWidth}px)`,
      )
    }

    for (const tap of layout.taps) {
      record(
        'tap',
        `tap target under ${TAP_MIN_PX}px: ${tap.name} is ${tap.width}×${tap.height}px`,
        tap.name.split(':')[0],
      )
    }

    for (const note of notes) {
      testInfo.annotations.push({ type: 'known-layout', description: note })
    }

    expect(
      failures,
      [`${route.path} @ ${width}px`, ...failures].join('\n'),
    ).toEqual([])
  })
}
