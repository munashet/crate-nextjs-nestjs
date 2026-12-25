import type { Genre, Sort } from './records'

export type Filters = { search: string; genre: Genre | ''; sort: Sort; view: 'grid' | 'list' }

export function filterUrl(filters: Filters, extra: Record<string, string> = {}) {
  const query = new URLSearchParams()
  if (filters.search) query.set('search', filters.search)
  if (filters.genre) query.set('genre', filters.genre)
  if (filters.sort !== 'newest') query.set('sort', filters.sort)
  if (filters.view !== 'grid') query.set('view', filters.view)
  for (const [key, value] of Object.entries(extra)) query.set(key, value)
  return query.size ? `/?${query}` : '/'
}
