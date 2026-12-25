'use client'

import { ChevronDown, LayoutGrid, List, Search, X } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'
import { filterUrl, type Filters } from '@/lib/filters'
import { SORTS, type Genre, type Sort, type Summary } from '@/lib/records'

export function Toolbar({ filters, summary }: { filters: Filters; summary: Summary }) {
  const router = useRouter()
  const [text, setText] = useState(filters.search)
  const [pending, startTransition] = useTransition()
  const sent = useRef(filters.search)

  // Search while typing, once the typing pauses.
  useEffect(() => {
    const search = text.trim()
    if (search === sent.current) return
    const timer = setTimeout(() => {
      sent.current = search
      startTransition(() => router.replace(filterUrl({ ...filters, search }), { scroll: false }))
    }, 220)
    return () => clearTimeout(timer)
  }, [text, filters, router])

  // Follow the address when it changes from outside, such as "Clear" or the back button.
  useEffect(() => {
    if (filters.search !== sent.current) {
      sent.current = filters.search
      setText(filters.search)
    }
  }, [filters.search])

  const chip = (genre: Genre | '', label: string, count: number) => {
    const active = filters.genre === genre
    return (
      <Link
        key={label}
        href={filterUrl({ ...filters, genre })}
        scroll={false}
        aria-current={active ? 'true' : undefined}
        className={`flex h-10 shrink-0 items-center gap-1.5 rounded-full px-3.5 text-[15px] transition-colors ${
          active ? 'bg-ink text-white' : 'text-muted hover:bg-field hover:text-ink'
        }`}
      >
        {label}
        <span className="text-xs tabular-nums opacity-75">{count}</span>
      </Link>
    )
  }

  const view = (value: Filters['view'], label: string, Icon: typeof List) => (
    <Link
      href={filterUrl({ ...filters, view: value })}
      scroll={false}
      aria-label={label}
      aria-current={filters.view === value ? 'true' : undefined}
      className={`grid size-11 place-items-center rounded-full transition-colors ${
        filters.view === value ? 'bg-field text-ink' : 'text-muted hover:text-ink'
      }`}
    >
      <Icon size={19} aria-hidden="true" />
    </Link>
  )

  return (
    <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
      <nav
        aria-label="Genres"
        className="-mx-5 flex gap-1 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:mx-0 md:flex-wrap md:px-0"
      >
        {chip('', 'All', summary.total)}
        {summary.genres.map((g) => chip(g.genre, g.genre, g.count))}
      </nav>
      <div className="flex shrink-0 items-center gap-2">
        <div className="relative min-w-0 flex-1 md:max-w-72 xl:w-52">
          <Search size={17} aria-hidden="true" className="absolute top-3.5 left-4 text-muted" />
          <input
            type="search"
            aria-label="Search titles and artists"
            placeholder="Search"
            maxLength={80}
            value={text}
            onChange={(event) => setText(event.target.value)}
            className="h-11 w-full rounded-full bg-field pr-10 pl-11 text-base placeholder:text-muted [&::-webkit-search-cancel-button]:hidden"
          />
          {text && (
            <button
              type="button"
              aria-label="Clear search"
              onClick={() => setText('')}
              className="absolute top-0 right-0 grid size-11 place-items-center text-muted hover:text-ink"
            >
              <X size={16} aria-hidden="true" />
            </button>
          )}
        </div>
        <div className="relative">
          <select
            aria-label="Sort by"
            value={filters.sort}
            onChange={(event) =>
              startTransition(() =>
                router.replace(filterUrl({ ...filters, sort: event.target.value as Sort }), {
                  scroll: false,
                }),
              )
            }
            className="h-11 max-w-36 appearance-none truncate rounded-full bg-field pr-9 pl-4 text-[15px] sm:max-w-none"
          >
            {Object.entries(SORTS).map(([value, label]) => (
              <option key={value} value={value}>
                {label}
              </option>
            ))}
          </select>
          <ChevronDown
            size={16}
            aria-hidden="true"
            className="pointer-events-none absolute top-3.5 right-3.5"
          />
        </div>
        <div className="hidden sm:flex">
          {view('grid', 'Show as covers', LayoutGrid)}
          {view('list', 'Show as a list', List)}
        </div>
      </div>
      <span role="status" className="sr-only">
        {pending ? 'Loading' : ''}
      </span>
    </div>
  )
}
