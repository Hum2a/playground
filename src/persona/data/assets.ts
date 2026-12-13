import catalogue from './catalogue.json'
import generated from './generated-paths.json'
import { PHANTOM_THIEVES, thiefForCharacter } from './thieves'

type CatalogueAsset = (typeof catalogue.assets)[number]

export type PersonaAsset = Omit<CatalogueAsset, 'localPath'> & {
  localPath: string | null
}

export type PersonaCatalogue = {
  notice: string
  placeholder: boolean
  selectionCount: number
  totalManifestCount: number
  games: string[]
  categories: string[]
  characters: string[]
  assets: PersonaAsset[]
  assetsReady: boolean
  readyReason: string
}

const paths = (generated as { ready?: boolean; reason?: string; paths?: Record<string, string> })
  .paths ?? {}

const assets: PersonaAsset[] = catalogue.assets.map((a) => ({
  ...a,
  localPath: paths[a.id] ?? a.localPath ?? null,
}))

export const personaCatalogue: PersonaCatalogue = {
  notice: catalogue.notice,
  placeholder: !generated.ready,
  selectionCount: catalogue.selectionCount,
  totalManifestCount: catalogue.totalManifestCount,
  games: catalogue.games,
  categories: catalogue.categories,
  characters: catalogue.characters,
  assets,
  assetsReady: Boolean(generated.ready) && Object.keys(paths).length > 0,
  readyReason: generated.reason ?? 'unknown',
}

export function assetsForThief(thiefId: string): PersonaAsset[] {
  const thief = PHANTOM_THIEVES.find((t) => t.id === thiefId)
  if (!thief) return []
  return assets.filter((a) => a.character && thief.match.test(a.character))
}

export function coverForThief(thiefId: string): PersonaAsset | null {
  const list = assetsForThief(thiefId)
  const preferred =
    list.find((a) => a.selectReason === 'select-cover' || a.selectReason === 'character-art') ||
    list.find((a) => a.category === 'Portraits') ||
    list[0]
  return preferred ?? null
}

export function filterAssets(opts: {
  game?: string
  category?: string
  character?: string
  q?: string
  thiefId?: string
}): PersonaAsset[] {
  const q = opts.q?.trim().toLowerCase()
  return assets.filter((a) => {
    if (opts.game && a.game !== opts.game) return false
    if (opts.category && a.category !== opts.category) return false
    if (opts.character && a.character !== opts.character) return false
    if (opts.thiefId) {
      const t = PHANTOM_THIEVES.find((x) => x.id === opts.thiefId)
      if (!t || !a.character || !t.match.test(a.character)) return false
    }
    if (q) {
      const hay = `${a.filename} ${a.character ?? ''} ${a.category} ${a.game}`.toLowerCase()
      if (!hay.includes(q)) return false
    }
    return true
  })
}

export { PHANTOM_THIEVES, thiefForCharacter, catalogue }
