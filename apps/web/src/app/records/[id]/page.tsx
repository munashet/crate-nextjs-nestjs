import { ArrowLeft } from 'lucide-react'
import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'
import { cache, ViewTransition } from 'react'
import { deleteRecord } from '@/app/actions'
import { Cover, Disc } from '@/components/cover'
import { DeleteButton } from '@/components/delete-button'
import { Stars } from '@/components/stars'
import { api } from '@/lib/api'
import { PALETTES } from '@/lib/records'

const getRecord = cache(api.get)

export async function generateMetadata({ params }: PageProps<'/records/[id]'>): Promise<Metadata> {
  const record = await getRecord((await params).id)
  return { title: record ? `${record.title} by ${record.artist}` : 'Not found' }
}

export default async function RecordPage({ params }: PageProps<'/records/[id]'>) {
  const record = await getRecord((await params).id)
  if (!record) notFound()

  const { ground, ink } = PALETTES[record.palette]
  const more = (await api.list({ genre: record.genre, sort: 'rating', limit: '5' })).items
    .filter((other) => other.id !== record.id)
    .slice(0, 4)
  const long = record.title.length > 34
  const added = new Date(record.createdAt).toLocaleDateString('en-ZA', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'Africa/Johannesburg',
  })

  return (
    <>
      <main
        style={{ background: ground, color: ink, '--focus': ink } as React.CSSProperties}
        className="overflow-hidden"
      >
        <div className="page flex min-h-dvh flex-col pb-14">
          <div className="flex h-20 items-center">
            <Link
              href="/"
              className="-ml-3 flex h-11 items-center gap-2 rounded-full px-3 font-medium hover:bg-current/10"
            >
              <ArrowLeft size={20} aria-hidden="true" /> All records
            </Link>
          </div>
          <div className="my-auto grid items-center gap-x-[clamp(120px,15vw,250px)] gap-y-12 py-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
            <div className="relative w-[70%] max-w-[560px] sm:w-[60%] lg:w-full">
              <div className="pull-out absolute inset-[2.5%] translate-x-[41%]">
                <Disc palette={record.palette} spinning />
              </div>
              <ViewTransition name={`sleeve-${record.id}`} share="sleeve-move" default="none">
                <div className="relative rounded-[2px] shadow-[0_24px_60px_-20px_rgb(0_0_0/0.55),0_0_0_1px_rgb(128_128_128/0.18)]">
                  <Cover record={record} />
                </div>
              </ViewTransition>
            </div>

            <div className="rise min-w-0" style={{ '--i': 4 } as React.CSSProperties}>
              <h1
                className={`condensed leading-[0.88] font-semibold tracking-[-0.045em] break-words text-balance ${long ? 'text-[clamp(38px,5vw,76px)]' : 'text-[clamp(52px,7.6vw,124px)]'}`}
              >
                {record.title}
              </h1>
              <p className="mt-5 text-[clamp(20px,2vw,28px)] tracking-tight break-words">
                {record.artist}
              </p>

              <dl className="mt-9 grid grid-cols-2 border-t border-current/30 sm:grid-cols-4">
                {[
                  ['Year', record.year],
                  ['Genre', record.genre],
                  ['Condition', record.condition],
                  ['Rating', <Stars key="stars" rating={record.rating} size={17} />],
                ].map(([label, value]) => (
                  <div key={label as string} className="pt-3.5 pr-3 pb-3">
                    <dt className="text-sm">{label}</dt>
                    <dd className="mt-0.5 flex h-7 items-center text-lg font-semibold tracking-tight">
                      {value}
                    </dd>
                  </div>
                ))}
              </dl>

              {record.notes && (
                <p className="mt-6 max-w-[52ch] text-lg leading-relaxed break-words whitespace-pre-line">
                  {record.notes}
                </p>
              )}

              <div className="mt-9 flex flex-wrap items-center gap-2">
                <Link
                  href={`/records/${record.id}/edit`}
                  className="flex h-12 items-center rounded-full px-7 font-medium transition-transform hover:scale-[1.03]"
                  style={{ background: ink, color: ground }}
                >
                  Edit
                </Link>
                <form action={deleteRecord.bind(null, record.id)}>
                  <DeleteButton />
                </form>
                <span className="ml-auto text-sm">Added {added}</span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {more.length > 0 && (
        <section className="page py-16">
          <h2 className="mb-8 text-[clamp(26px,3vw,40px)] font-medium tracking-[-0.035em]">
            More {record.genre.toLowerCase()} in the crate
          </h2>
          <ul className="grid grid-cols-2 gap-5 sm:gap-8 md:grid-cols-4">
            {more.map((other) => (
              <li key={other.id}>
                <Link href={`/records/${other.id}`} className="group block">
                  <div className="sleeve transition-transform duration-300 ease-out group-hover:-translate-y-1.5">
                    <Cover record={other} />
                  </div>
                  <div className="mt-3 truncate font-semibold tracking-tight">{other.title}</div>
                  <div className="truncate text-[15px] text-muted">{other.artist}</div>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </>
  )
}
