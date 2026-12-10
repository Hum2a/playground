#!/usr/bin/env node
import { mkdirSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import {
  getSpecimenPrompt,
  getSpecimenRecord,
  getSpecimenSource,
  listSpecimens,
  searchSpecimens,
} from '../dist/catalog.js'

const help = `Usage: playground specimen <command>

  list [--tag <tag>] [--kind <kind>] [--tech <tech>] [--scope <scope>] [--intensity <intensity>] [--franchise <id>] [--work <id>]
  search <text>
  show <slug-or-spx>
  prompt <slug-or-spx> [--adapt | --code | --contract]
  source <slug-or-spx>
  copy <slug-or-spx> <dest>

list and search print "REF  slug  title". prompt prints the recreate prompt, or the adapt prompt with --adapt. copy writes demo.html, demo.css, optional demo.js, spec.md, contract.json, PROMPT.md, and ADAPT.md.
`

function fail(message) {
  console.error(message)
  process.exit(1)
}

function parseArgs(argv) {
  const flags = {}
  const positionals = []
  const booleans = new Set(['adapt', 'code', 'contract', 'help'])
  for (let index = 0; index < argv.length; index += 1) {
    const arg = argv[index]
    if (!arg.startsWith('--')) {
      positionals.push(arg)
      continue
    }
    const key = arg.slice(2)
    if (booleans.has(key)) {
      flags[key] = true
      continue
    }
    const value = argv[index + 1]
    if (!value || value.startsWith('--')) fail(`Missing value for --${key}`)
    flags[key] = value
    index += 1
  }
  return { flags, positionals }
}

function printRows(rows) {
  for (const row of rows) console.log(`${row.ref}\t${row.id}\t${row.title}`)
  console.error(`${rows.length} specimen${rows.length === 1 ? '' : 's'}`)
}

function requireRecord(idOrRef) {
  const record = getSpecimenRecord(idOrRef)
  if (!record) fail(`No specimen matches ${idOrRef}`)
  return record
}

const [group, command, ...rest] = process.argv.slice(2)
if (group === '--help' || group === '-h' || !group) {
  console.log(help)
  process.exit(group ? 0 : 1)
}
if (group !== 'specimen' || !command) fail(help)

const { flags, positionals } = parseArgs(rest)
if (flags.help) {
  console.log(help)
  process.exit(0)
}

if (command === 'list') {
  printRows(
    listSpecimens({
      tag: flags.tag,
      kind: flags.kind,
      tech: flags.tech,
      scope: flags.scope,
      intensity: flags.intensity,
      franchise: flags.franchise,
      work: flags.work,
    }),
  )
} else if (command === 'search') {
  const text = positionals.join(' ').trim()
  if (!text) fail('search needs text')
  printRows(searchSpecimens(text))
} else if (command === 'show') {
  const idOrRef = positionals[0]
  if (!idOrRef) fail('show needs a slug or SPX reference')
  const record = requireRecord(idOrRef)
  const summary = { ...record }
  delete summary.files
  delete summary.spec
  delete summary.contract
  delete summary.prompts
  console.log(JSON.stringify(summary, null, 2))
} else if (command === 'prompt') {
  const idOrRef = positionals[0]
  if (!idOrRef) fail('prompt needs a slug or SPX reference')
  const mode = flags.adapt ? 'adapt' : flags.code ? 'code' : flags.contract ? 'contract' : 'full'
  const prompt = getSpecimenPrompt(idOrRef, mode)
  if (prompt === undefined) fail(`No specimen matches ${idOrRef}`)
  process.stdout.write(prompt.endsWith('\n') ? prompt : `${prompt}\n`)
} else if (command === 'source') {
  const idOrRef = positionals[0]
  if (!idOrRef) fail('source needs a slug or SPX reference')
  const source = getSpecimenSource(idOrRef)
  if (!source) fail(`No specimen matches ${idOrRef}`)
  process.stdout.write(source.html.endsWith('\n') ? source.html : `${source.html}\n`)
} else if (command === 'copy') {
  const [idOrRef, dest] = positionals
  if (!idOrRef || !dest) fail('copy needs a slug or SPX reference and a destination directory')
  const record = requireRecord(idOrRef)
  mkdirSync(dest, { recursive: true })
  writeFileSync(join(dest, 'demo.html'), record.files.html)
  writeFileSync(join(dest, 'demo.css'), record.files.css)
  if (record.files.js?.trim()) writeFileSync(join(dest, 'demo.js'), record.files.js)
  writeFileSync(join(dest, 'spec.md'), record.spec)
  writeFileSync(join(dest, 'contract.json'), JSON.stringify(record.contract, null, 2) + '\n')
  writeFileSync(join(dest, 'PROMPT.md'), record.prompts.full)
  writeFileSync(join(dest, 'ADAPT.md'), record.prompts.adapt)
  console.error(`Copied ${record.ref} ${record.id} to ${dest}`)
} else {
  fail(help)
}
