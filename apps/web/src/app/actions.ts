'use server'

import { refresh } from 'next/cache'
import { redirect } from 'next/navigation'
import { api, ApiError } from '@/lib/api'
import type { FormState, RecordInput } from '@/lib/records'

export async function saveRecord(
  id: string | null,
  _: FormState,
  form: FormData,
): Promise<FormState> {
  const text = (name: string) => String(form.get(name) ?? '')
  // The API checks every value, so nothing here needs to be trusted.
  const input = {
    title: text('title'),
    artist: text('artist'),
    year: text('year').trim() ? Number(text('year')) : null,
    genre: text('genre'),
    condition: text('condition'),
    rating: Number(text('rating') || 0),
    notes: text('notes').replace(/\r\n/g, '\n'),
    pattern: text('pattern'),
    palette: text('palette'),
  } as RecordInput

  let saved
  try {
    saved = id ? await api.update(id, input) : await api.create(input)
  } catch (error) {
    if (error instanceof ApiError && error.status < 500) {
      return { message: error.body.message, errors: error.body.errors }
    }
    return { message: 'That could not be saved just now. Please try again.' }
  }
  redirect(`/records/${saved.id}`)
}

export async function deleteRecord(id: string) {
  try {
    await api.remove(id)
  } catch (error) {
    // Already deleted, for example in another tab: the result is what was asked for.
    if (!(error instanceof ApiError && error.status === 404)) throw error
  }
  redirect(`/?deleted=${id}`)
}

export async function restoreRecord(id: string): Promise<boolean> {
  try {
    await api.restore(id)
  } catch {
    return false
  }
  refresh()
  return true
}
