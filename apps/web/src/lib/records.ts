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
export const SORTS = {
  newest: 'Newly added',
  title: 'Title',
  artist: 'Artist',
  year: 'Oldest first',
  rating: 'Best rated',
} as const

/** Every colour set keeps its ink readable on its ground. */
export const PALETTES = {
  cobalt: { ground: '#1f3df0', ink: '#ffffff', a: '#ff6a3d', b: '#ffd23f', c: '#0d1c86' },
  tomato: { ground: '#ee4b30', ink: '#1b0a06', a: '#ffd9c2', b: '#1b0a06', c: '#a51f0e' },
  butter: { ground: '#f7cb47', ink: '#1c1a12', a: '#e5482d', b: '#2a5bd7', c: '#fff3c9' },
  forest: { ground: '#0f4f3c', ink: '#f1f7ee', a: '#b9e55a', b: '#f3a6c0', c: '#09301f' },
  lilac: { ground: '#c9b6f2', ink: '#1d1433', a: '#5a2fd0', b: '#ff7a45', c: '#efe8ff' },
  night: { ground: '#17181b', ink: '#f4f4f5', a: '#ff4f37', b: '#8b8f98', c: '#33363d' },
  pink: { ground: '#f7a8c4', ink: '#2b0d1a', a: '#d41f4f', b: '#fbe46b', c: '#0f5b52' },
  sky: { ground: '#a8d8ee', ink: '#0b2433', a: '#0f5fa8', b: '#ff6b3d', c: '#e9f7fc' },
} as const

export type Genre = (typeof GENRES)[number]
export type Condition = (typeof CONDITIONS)[number]
export type Pattern = (typeof PATTERNS)[number]
export type Palette = keyof typeof PALETTES
export type Sort = keyof typeof SORTS

export type RecordInput = {
  title: string
  artist: string
  year: number
  genre: Genre
  condition: Condition
  rating: number
  notes: string
  pattern: Pattern
  palette: Palette
}
export type VinylRecord = RecordInput & { id: string; createdAt: string; updatedAt: string }
export type Summary = {
  total: number
  genres: { genre: Genre; count: number; from: number; to: number }[]
}
export type FormState = { message?: string; errors?: Partial<Record<keyof RecordInput, string>> }
