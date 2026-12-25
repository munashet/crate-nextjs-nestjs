import { ArrowLeft } from 'lucide-react'
import Link from 'next/link'

export function FormHeader({ back, label }: { back: string; label: string }) {
  return (
    <div className="absolute inset-x-0 top-0 z-10 flex h-20 items-center px-[clamp(20px,4.5vw,64px)] lg:w-1/2">
      <Link
        href={back}
        className="-ml-3 flex h-11 min-w-0 items-center gap-2 rounded-full px-3 font-medium hover:bg-ink/8"
      >
        <ArrowLeft size={20} aria-hidden="true" className="shrink-0" />{' '}
        <span className="truncate">{label}</span>
      </Link>
    </div>
  )
}
