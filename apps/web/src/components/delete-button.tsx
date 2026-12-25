'use client'

import { useFormStatus } from 'react-dom'

export function DeleteButton() {
  const { pending } = useFormStatus()
  return (
    <button
      disabled={pending}
      className="h-12 rounded-full px-5 font-medium hover:bg-current/10 disabled:opacity-60"
    >
      {pending ? 'Deleting…' : 'Delete'}
    </button>
  )
}
