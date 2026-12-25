import Link from 'next/link'
import { ViewTransition } from 'react'
import type { VinylRecord } from '@/lib/records'
import { Cover, Disc } from './cover'
import { Stars } from './stars'

function Sleeve({ record }: { record: VinylRecord }) {
  return (
    <ViewTransition name={`sleeve-${record.id}`} share="sleeve-move" default="none">
      <div className="sleeve relative rounded-[2px]">
        <Cover record={record} />
      </div>
    </ViewTransition>
  )
}

export function Grid({ records }: { records: VinylRecord[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-5 gap-y-9 sm:gap-x-8 sm:gap-y-12 md:grid-cols-3 lg:grid-cols-4 2xl:grid-cols-5">
      {records.map((record, i) => (
        <li
          key={record.id}
          className="rise relative hover:z-10"
          style={{ '--i': i % 24 } as React.CSSProperties}
        >
          <Link href={`/records/${record.id}`} className="group relative block">
            <div className="relative">
              <div className="absolute inset-[3%] transition-transform duration-500 ease-out group-hover:translate-x-[24%] group-hover:rotate-45 group-focus-visible:translate-x-[24%]">
                <Disc palette={record.palette} />
              </div>
              <Sleeve record={record} />
            </div>
            <div className="mt-3.5 flex items-baseline justify-between gap-3">
              <span className="truncate font-semibold tracking-tight">{record.title}</span>
              <span className="shrink-0 text-sm text-muted">{record.year}</span>
            </div>
            <div className="truncate text-[15px] text-muted">{record.artist}</div>
          </Link>
        </li>
      ))}
    </ul>
  )
}

export function Rows({ records }: { records: VinylRecord[] }) {
  return (
    <ul className="border-t border-ink">
      {records.map((record, i) => (
        <li
          key={record.id}
          className="rise border-b border-line"
          style={{ '--i': i % 24 } as React.CSSProperties}
        >
          <Link
            href={`/records/${record.id}`}
            className="group grid grid-cols-[56px_minmax(0,1fr)_auto] items-center gap-4 py-3 transition-colors hover:bg-field sm:gap-6 md:grid-cols-[56px_minmax(0,2fr)_110px_110px_110px_56px]"
          >
            <div className="transition-transform duration-300 ease-out group-hover:scale-110">
              <Sleeve record={record} />
            </div>
            <div className="min-w-0">
              <div className="truncate font-semibold tracking-tight">{record.title}</div>
              <div className="truncate text-[15px] text-muted">{record.artist}</div>
            </div>
            <span className="hidden text-[15px] text-muted md:block">{record.genre}</span>
            <span className="hidden text-[15px] text-muted md:block">{record.condition}</span>
            <span className="hidden md:block">
              <Stars rating={record.rating} />
            </span>
            <span className="pr-3 text-right text-[15px]">{record.year}</span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
