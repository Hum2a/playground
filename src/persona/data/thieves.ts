export type PhantomThief = {
  id: string
  label: string
  code: string
  realName: string
  arcana: string
  color: string
  match: RegExp
  blurb: string
}

/** Curated Phantom Thieves roster for the character-select experience. */
export const PHANTOM_THIEVES: PhantomThief[] = [
  {
    id: 'joker',
    label: 'Joker',
    code: 'JOKER',
    realName: 'Ren Amamiya',
    arcana: 'Fool',
    color: '#E60012',
    match: /Joker|Protagonist|Ren Amamiya|Hero\s*\/\s*Joker/i,
    blurb: 'The leader. A wild card who steals distorted desires.',
  },
  {
    id: 'skull',
    label: 'Skull',
    code: 'SKULL',
    realName: 'Ryuji Sakamoto',
    arcana: 'Chariot',
    color: '#F5C518',
    match: /Ryuji/i,
    blurb: 'Blunt force and loyal fists — the first ally.',
  },
  {
    id: 'panther',
    label: 'Panther',
    code: 'PANTHER',
    realName: 'Ann Takamaki',
    arcana: 'Lovers',
    color: '#FF6B9D',
    match: /Ann Takamaki/i,
    blurb: 'Whip-crack presence and a heart that refuses to freeze.',
  },
  {
    id: 'mona',
    label: 'Mona',
    code: 'MONA',
    realName: 'Morgana',
    arcana: 'Magician',
    color: '#4FC3F7',
    match: /Morgana/i,
    blurb: 'Guide, getaway driver, and occasional talking cat.',
  },
  {
    id: 'fox',
    label: 'Fox',
    code: 'FOX',
    realName: 'Yusuke Kitagawa',
    arcana: 'Emperor',
    color: '#7EC8E3',
    match: /Yusuke/i,
    blurb: 'Aesthetics as a weapon — beauty against corruption.',
  },
  {
    id: 'queen',
    label: 'Queen',
    code: 'QUEEN',
    realName: 'Makoto Niijima',
    arcana: 'Priestess',
    color: '#5B6CFF',
    match: /Makoto/i,
    blurb: 'Strategy, iron will, and a motorcycle roar.',
  },
  {
    id: 'oracle',
    label: 'Oracle',
    code: 'ORACLE',
    realName: 'Futaba Sakura',
    arcana: 'Hermit',
    color: '#7CFF6B',
    match: /Futaba/i,
    blurb: 'Nav on the line — the Metaverse’s brightest hacker.',
  },
  {
    id: 'noir',
    label: 'Noir',
    code: 'NOIR',
    realName: 'Haru Okumura',
    arcana: 'Empress',
    color: '#C9A0DC',
    match: /Haru/i,
    blurb: 'Graceful axe swings and a quietly radical kindness.',
  },
  {
    id: 'crow',
    label: 'Crow',
    code: 'CROW',
    realName: 'Goro Akechi',
    arcana: 'Justice',
    color: '#D4AF37',
    match: /Akechi/i,
    blurb: 'Detective prince — ally, rival, and rupture.',
  },
  {
    id: 'violet',
    label: 'Violet',
    code: 'VIOLET',
    realName: 'Kasumi Yoshizawa',
    arcana: 'Faith',
    color: '#E040FB',
    match: /Kasumi|Sumire|Violet/i,
    blurb: 'Ribboned precision — a new leap in Royal.',
  },
]

export function thiefForCharacter(character: string | null | undefined) {
  if (!character) return null
  return PHANTOM_THIEVES.find((t) => t.match.test(character)) ?? null
}
