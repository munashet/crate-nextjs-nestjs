import { Plus } from 'lucide-react'
import Link from 'next/link'

export function Header({ add = true }: { add?: boolean }) {
  return (
    <header className="page flex h-20 items-center justify-between">
      <Link
        href="/"
        className="-m-2 flex items-center gap-2.5 p-2 text-lg font-semibold tracking-tight"
      >
        <svg width="26" height="26" viewBox="0 0 32 32" aria-hidden="true">
          <circle cx="16" cy="16" r="16" fill="currentColor" />
          <circle cx="16" cy="16" r="6" fill="#ff6a3d" />
          <circle cx="16" cy="16" r="1.6" fill="#fff" />
        </svg>
        Crate
      </Link>
      {add && (
        <Link
          href="/records/new"
          className="flex h-11 items-center gap-2 rounded-full bg-ink pr-5 pl-4 text-[15px] font-medium text-white transition-colors hover:bg-accent"
        >
          <Plus size={18} aria-hidden="true" /> Add record
        </Link>
      )}
    </header>
  )
}
