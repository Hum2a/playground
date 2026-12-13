import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import BorderGlow from '../vendor/react-bits/BorderGlow/BorderGlow'
import GradualBlur from '../vendor/react-bits/GradualBlur/GradualBlur'
import Silk from '../vendor/react-bits/Silk/Silk'
import TextType from '../vendor/react-bits/TextType/TextType'
import { filterAssets, personaCatalogue } from '../data/assets'
import { LazyGallery } from '../components/LazyGallery'
import { useDocumentTitle } from '../../app/useDocumentTitle'

export function PersonaGalleryPage() {
  useDocumentTitle('Persona 5 — Gallery')
  const [params, setParams] = useSearchParams()
  const [q, setQ] = useState(params.get('q') ?? '')

  const game = params.get('game') ?? ''
  const category = params.get('category') ?? ''

  const assets = useMemo(
    () =>
      filterAssets({
        game: game || undefined,
        category: category || undefined,
        q: q || undefined,
      }),
    [game, category, q],
  )

  const setFilter = (key: 'game' | 'category', value: string) => {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: true })
  }

  return (
    <div className="p5-page p5-page--gallery">
      <div className="p5-page__silk" aria-hidden="true">
        <Silk color="#E60012" speed={3} scale={1.1} noiseIntensity={1.2} />
      </div>

      <header className="p5-section-head">
        <p className="p5-kicker">Archives</p>
        <h1>
          <TextType
            text={['Metaverse Gallery', 'Cut-ins & Portraits', 'All-Out Frames']}
            typingSpeed={55}
            pauseDuration={1800}
            showCursor
            cursorCharacter="_"
          />
        </h1>
        <p className="p5-lede">
          Filters use manifest fields (game, category, character). Cards show each asset uncropped;
          click or press Enter to open the full frame with metadata.
        </p>
      </header>

      <BorderGlow
        className="p5-filters"
        glowColor="rgba(230,0,18,0.65)"
        backgroundColor="rgba(10,10,10,0.85)"
        borderRadius={12}
      >
        <label>
          <span>Game</span>
          <select
            value={game}
            onChange={(e) => setFilter('game', e.target.value)}
            data-p5-target
          >
            <option value="">All games</option>
            {personaCatalogue.games.map((g) => (
              <option key={g} value={g}>
                {g}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>Category</span>
          <select
            value={category}
            onChange={(e) => setFilter('category', e.target.value)}
            data-p5-target
          >
            <option value="">All categories</option>
            {personaCatalogue.categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </label>
        <label className="p5-filters__search">
          <span>Search</span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Character, filename…"
            data-p5-target
          />
        </label>
        <p className="p5-filters__count" aria-live="polite">
          {assets.length} matches
        </p>
      </BorderGlow>

      <LazyGallery assets={assets} />
      <GradualBlur position="bottom" height="6rem" strength={2} target="parent" />
    </div>
  )
}
