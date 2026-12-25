import Link from 'next/link'
import { connection } from 'next/server'
import { Header } from '@/components/header'
import { Grid, Rows } from '@/components/shelf'
import { filterUrl, type Filters } from '@/lib/filters'
import { Toolbar } from '@/components/toolbar'
import { UndoToast } from '@/components/undo-toast'
import { api } from '@/lib/api'
import { GENRES, SORTS, type Genre, type Sort, type Summary } from '@/lib/records'

const PAGE = 24
const LAST = 240

function headline({ search, genre }: Filters, total: number, summary: Summary) {
  const kind = genre ? `${genre.toLowerCase()} ` : ''
  const count = `${total} ${kind}${total === 1 ? 'record' : 'records'}`
  if (search) return total ? `${count} for “${search}”.` : `Nothing for “${search}”.`
  if (!total) return genre ? `No ${kind}records yet.` : 'An empty crate.'
  const genres = summary.genres.filter((g) => !genre || g.genre === genre)
  const from = Math.min(...genres.map((g) => g.from))
  const to = Math.max(...genres.map((g) => g.to))
  return from === to ? `${count}, from ${from}.` : `${count}, from ${from} to ${to}.`
}

export default async function Home({ searchParams }: PageProps<'/'>) {
  await connection()
  const query = await searchParams
  const one = (name: string) => [query[name]].flat()[0] ?? ''
  const filters: Filters = {
    search: one('search').trim().slice(0, 80),
    genre: GENRES.includes(one('genre') as Genre) ? (one('genre') as Genre) : '',
    sort: Object.hasOwn(SORTS, one('sort')) ? (one('sort') as Sort) : 'newest',
    view: one('view') === 'list' ? 'list' : 'grid',
  }
  const show = Math.min(LAST, Math.max(PAGE, Math.floor(Number(one('show'))) || PAGE))

  const [{ items, total }, summary] = await Promise.all([
    api.list({
      limit: String(show),
      sort: filters.sort,
      ...(filters.search && { search: filters.search }),
      ...(filters.genre && { genre: filters.genre }),
    }),
    api.summary(),
  ])

  return (
    <>
      <Header />
      <main className="page pb-28">
        <h1 className="max-w-[16ch] text-balance pt-[clamp(28px,5vw,72px)] pb-[clamp(36px,5vw,72px)] text-[clamp(44px,8vw,116px)] leading-[0.95] font-medium tracking-[-0.055em] break-words">
          {headline(filters, total, summary)}
        </h1>
        <Toolbar filters={filters} summary={summary} />
        <div className="mt-9">
          {items.length === 0 ? (
            <div className="border-t border-ink py-16 text-lg text-muted">
              {filters.search || filters.genre ? (
                <Link href="/" className="text-ink underline underline-offset-4">
                  Show every record
                </Link>
              ) : (
                <Link href="/records/new" className="text-ink underline underline-offset-4">
                  Add the first record
                </Link>
              )}
            </div>
          ) : filters.view === 'list' ? (
            <Rows records={items} />
          ) : (
            <Grid records={items} />
          )}
        </div>
        {total > items.length && show < LAST && (
          <div className="mt-16 text-center">
            <Link
              href={filterUrl(filters, { show: String(show + PAGE) })}
              scroll={false}
              className="inline-flex h-12 items-center rounded-full bg-field px-7 font-medium hover:bg-line"
            >
              Show more
            </Link>
          </div>
        )}
      </main>
      <footer className="page py-8 text-sm text-muted">
        Crate is a demo built with Next.js, NestJS and PostgreSQL. The albums and artists are
        invented.
        {process.env.DEMO_RESET === 'on' &&
          ' Add, change and delete what you like: everything is put back once a day.'}
        <span className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          {[
            ['API documentation', process.env.DOCS_URL ?? 'http://localhost:4000/docs'],
            ['Source code', 'https://github.com/munashet/crate-nextjs-nestjs'],
            ['The same app in .NET and React', 'https://crate-dotnet.avelora.co.za'],
          ].map(([label, href]) => (
            <a key={href} href={href} className="text-ink underline underline-offset-4">
              {label}
            </a>
          ))}
        </span>
      </footer>
      {one('deleted') && <UndoToast key={one('deleted')} id={one('deleted')} />}
    </>
  )
}
