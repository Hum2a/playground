import type { SpecimenResolved } from '../specimens/types'

function fenceFor(content: string, language: string): string {
  const longest = (content.match(/`+/g) ?? []).reduce(
    (max, ticks) => Math.max(max, ticks.length),
    0,
  )
  const ticks = '`'.repeat(Math.max(3, longest + 1))
  return `${ticks}${language}\n${content.trimEnd()}\n${ticks}`
}

function scaffoldBlock(specimen: SpecimenResolved): string {
  const scaffold = specimen.scaffold ?? specimen.preview.scaffold
  if (!scaffold?.trim()) return ''
  return [
    '## Host scaffold',
    'The markup is a fragment. Mount it where {{specimen}} appears in this wrapper.',
    fenceFor(scaffold, 'html'),
    '',
  ].join('\n')
}

function depsLine(specimen: SpecimenResolved): string {
  if (specimen.deps === 'none') return 'None. Plain HTML, CSS, and optional JavaScript.'
  return specimen.deps.map((dep) => `- ${dep}`).join('\n')
}

/**
 * Ready-to-paste instructions for porting one specimen into a host app.
 * The exact recreate prompt stays `buildPrompt`; this one asks for an adaptation.
 */
export function buildAdaptPrompt(specimen: SpecimenResolved): string {
  const origin = specimen.origin.surface
    ? `Originally from ${specimen.origin.project}, ${specimen.origin.surface}.`
    : `Originally from ${specimen.origin.project}.`

  const integration = specimen.integration?.length
    ? ['## Usage notes', ...specimen.integration.map((step, index) => `${index + 1}. ${step}`), ''].join(
        '\n',
      )
    : ''

  const acceptance = specimen.acceptance?.length
    ? ['## Acceptance', ...specimen.acceptance.map((item) => `- [ ] ${item}`), ''].join('\n')
    : ''

  const motion = specimen.motion.respectsReducedMotion
    ? (specimen.motion.reducedMotionNote ??
      'Stop the animation under prefers-reduced-motion and when data-force-reduced-motion is set; keep the static effect visible.')
    : 'This specimen does not advertise a reduced-motion path. Add one if the host requires it.'

  const script = specimen.files.js?.trim()
    ? `\n\n## Behaviour\n${fenceFor(specimen.files.js, 'js')}`
    : ''

  return [
    `# Adapt: ${specimen.title} (${specimen.ref})`,
    '',
    `Port "${specimen.title}" into the current codebase. Keep the behavior, timing, and structure that the acceptance notes describe. Use this project's components, tokens, and copy.`,
    'Do not copy franchise names, logos, or branded colours into product UI.',
    'To embed the original unchanged, mount the markup in a sandboxed iframe with sandbox="allow-scripts" only.',
    'To rebuild it natively, map the behavior onto host components instead of restyling the source at random. If you paste the source unchanged, keep its class names and numbers.',
    '',
    '## What it does',
    specimen.blurb,
    origin,
    `Slug: \`${specimen.id}\`. Catalogue reference: \`${specimen.ref}\`.`,
    '',
    '## Dependencies',
    depsLine(specimen),
    '',
    '## Motion',
    motion,
    specimen.motion.loops ? 'The effect loops.' : 'The effect does not loop.',
    '',
    integration,
    acceptance,
    scaffoldBlock(specimen),
    '## Markup',
    fenceFor(specimen.files.html, 'html'),
    '',
    '## Styles',
    fenceFor(specimen.files.css, 'css'),
    script,
  ]
    .filter((line, index, lines) => !(line === '' && lines[index - 1] === ''))
    .join('\n')
    .replace(/\n{3,}/g, '\n\n')
    .trimEnd() + '\n'
}
