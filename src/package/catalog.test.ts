import { describe, expect, it } from 'vitest'
import { buildAdaptPrompt } from './adaptPrompt'
import { filterSpecimens, renderSpecimenMarkdown, type CatalogSummary } from './catalogQuery'
import type { SpecimenResolved } from '../specimens/types'

const specimen = {
  id: 'ki-charge-meter',
  ref: 'SPX-966',
  title: 'Ki Charge Meter',
  blurb: 'Units converge on a charge vessel.',
  origin: { project: 'Original', surface: 'Abstract charge' },
  facets: { kind: 'interaction', tech: 'tiny-js', scope: 'inline', intensity: 'graphic' },
  inspiredBy: { franchise: 'dragonball' },
  tags: ['progress'],
  deps: 'none',
  motion: {
    loops: false,
    respectsReducedMotion: true,
    reducedMotionNote: 'Reduced motion fills the vessel immediately.',
  },
  preview: { width: 360, height: 370, background: 'dark', label: 'Ki charge meter' },
  files: { html: '<div class="kcm"></div>', css: '.kcm{color:black}', js: 'export function charge(){}' },
  spec: '# Ki Charge Meter',
  contract: { name: 'ki-charge-meter' },
  integration: ['Mount inside a relative host.'],
  acceptance: ['Final state is static READY.'],
} as SpecimenResolved

const other: CatalogSummary = {
  id: 'blink-selection',
  ref: 'SPX-2950',
  title: 'Blink Selection',
  blurb: 'A selection blinks.',
  origin: { project: 'Original' },
  facets: { kind: 'loop', tech: 'css-only', scope: 'card', intensity: 'subtle' },
  tags: ['selection'],
  deps: 'none',
  motion: { loops: true, respectsReducedMotion: true },
  preview: { width: 200, height: 80, background: 'card', label: 'Blink' },
}

describe('catalog query', () => {
  const rows = [specimen, other]

  it('filters by text, tag, facet, and franchise', () => {
    expect(filterSpecimens(rows, { text: 'spx-966' }).map((row) => row.id)).toEqual([
      'ki-charge-meter',
    ])
    expect(filterSpecimens(rows, { tag: 'progress', kind: 'interaction' })).toHaveLength(1)
    expect(filterSpecimens(rows, { franchise: 'Dragonball' })).toHaveLength(1)
    expect(filterSpecimens(rows, { tech: 'css-only' }).map((row) => row.id)).toEqual([
      'blink-selection',
    ])
    expect(filterSpecimens(rows)).toHaveLength(2)
  })
})

describe('adapt prompt', () => {
  const prompt = buildAdaptPrompt(specimen)

  it('includes the source, the ref, and the reduced-motion note', () => {
    expect(prompt).toContain('# Adapt: Ki Charge Meter (SPX-966)')
    expect(prompt).toContain('<div class="kcm"></div>')
    expect(prompt).toContain('.kcm{color:black}')
    expect(prompt).toContain('export function charge(){}')
    expect(prompt).toContain('Reduced motion fills the vessel immediately.')
    expect(prompt).toContain('Mount inside a relative host.')
    expect(prompt).not.toMatch(/playground/i)
    const hosted = buildAdaptPrompt({
      ...specimen,
      preview: { ...specimen.preview, scaffold: '<div class="host">{{specimen}}</div>' },
    })
    expect(hosted).toContain('## Host scaffold')
    expect(hosted).toContain('{{specimen}}')
    expect(prompt).not.toContain('humza.website')
  })

  it('renders a markdown file that contains both prompts', () => {
    const full = '# Recreate: Ki Charge Meter (SPX-966)\n\nbody\n'
    const markdown = renderSpecimenMarkdown({ prompts: { adapt: prompt, full } })
    expect(markdown.startsWith('# Adapt:')).toBe(true)
    expect(markdown).toContain('# Recreate: Ki Charge Meter (SPX-966)')
  })
})
