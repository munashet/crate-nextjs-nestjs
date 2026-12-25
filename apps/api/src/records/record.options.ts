export const GENRES = [
  'Jazz',
  'Soul',
  'Electronic',
  'Rock',
  'Folk',
  'Ambient',
  'Afrobeat',
  'Hip-hop',
] as const
export const CONDITIONS = ['Mint', 'Near mint', 'Very good', 'Good', 'Worn'] as const
export const PATTERNS = [
  'rings',
  'sun',
  'bars',
  'arcs',
  'dots',
  'waves',
  'blocks',
  'slant',
] as const
export const PALETTES = [
  'cobalt',
  'tomato',
  'butter',
  'forest',
  'lilac',
  'night',
  'pink',
  'sky',
] as const
export const SORTS = ['newest', 'title', 'artist', 'year', 'rating'] as const

export type Genre = (typeof GENRES)[number]
export type Condition = (typeof CONDITIONS)[number]
export type Pattern = (typeof PATTERNS)[number]
export type Palette = (typeof PALETTES)[number]
export type Sort = (typeof SORTS)[number]
