import Link from 'next/link'
import { Header } from '@/components/header'

export default function NotFound() {
  return (
    <>
      <Header />
      <main className="page py-24">
        <h1 className="max-w-[14ch] text-[clamp(44px,8vw,104px)] leading-[0.95] font-medium tracking-[-0.055em]">
          That record is not in the crate.
        </h1>
        <Link
          href="/"
          className="mt-10 inline-flex h-12 items-center rounded-full bg-ink px-7 font-medium text-white hover:bg-accent"
        >
          See every record
        </Link>
      </main>
    </>
  )
}
