import { describe, expect, it } from 'vitest'
import {
  coverForThief,
  filterAssets,
  personaCatalogue,
  PHANTOM_THIEVES,
} from './assets'

describe('persona catalogue metadata', () => {
  it('ships a non-empty trimmed selection', () => {
    expect(personaCatalogue.selectionCount).toBeGreaterThan(50)
    expect(personaCatalogue.assets.length).toBe(personaCatalogue.selectionCount)
    expect(personaCatalogue.games.length).toBeGreaterThanOrEqual(4)
  })

  it('defaults to placeholder mode without pulled paths', () => {
    expect(personaCatalogue.assetsReady).toBe(false)
    expect(personaCatalogue.assets.every((a) => a.localPath == null || a.localPath === '')).toBe(
      true,
    )
  })

  it('filters by game and thief', () => {
    const royal = filterAssets({ game: 'Persona 5 Royal' })
    expect(royal.length).toBeGreaterThan(0)
    expect(royal.every((a) => a.game === 'Persona 5 Royal')).toBe(true)

    const joker = filterAssets({ thiefId: 'joker' })
    expect(joker.length).toBeGreaterThan(0)
    expect(coverForThief('joker')).not.toBeNull()
  })

  it('lists ten phantom thieves', () => {
    expect(PHANTOM_THIEVES).toHaveLength(10)
  })
})
