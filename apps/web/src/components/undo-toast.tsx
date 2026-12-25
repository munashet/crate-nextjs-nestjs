'use client'

import { useEffect, useState, useTransition } from 'react'
import { restoreRecord } from '@/app/actions'

export function UndoToast({ id }: { id: string }) {
  const [open, setOpen] = useState(true)
  const [failed, setFailed] = useState(false)
  const [pending, startTransition] = useTransition()

  // Reloading or sharing the page should not offer the undo again.
  useEffect(() => {
    const url = new URL(window.location.href)
    url.searchParams.delete('deleted')
    window.history.replaceState(null, '', url)
  }, [])
  useEffect(() => {
    if (pending) return
    const timer = setTimeout(() => setOpen(false), 9000)
    return () => clearTimeout(timer)
  }, [pending])

  if (!open) return null
  return (
    <div
      role="status"
      className="rise fixed bottom-6 left-1/2 z-50 flex h-14 -translate-x-1/2 items-center gap-2 rounded-full bg-ink pr-2 pl-6 whitespace-nowrap text-white shadow-2xl"
    >
      {failed ? 'That could not be undone' : 'Record deleted'}
      <button
        type="button"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            if (await restoreRecord(id)) setOpen(false)
            else setFailed(true)
          })
        }
        className="h-10 rounded-full px-4 font-semibold text-[#ffd23f] hover:bg-white/10 disabled:opacity-60"
      >
        {failed ? 'Try again' : 'Undo'}
      </button>
    </div>
  )
}
