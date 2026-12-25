'use client'

import Link from 'next/link'
import { startTransition, useActionState, useEffect, useRef, useState } from 'react'
import {
  CONDITIONS,
  GENRES,
  PALETTES,
  PATTERNS,
  type FormState,
  type Palette,
  type RecordInput,
  type VinylRecord,
} from '@/lib/records'
import { Cover, CoverArt, Disc } from './cover'
import { STAR } from './stars'

type Values = Omit<RecordInput, 'year'> & { year: string }
type Props = {
  record?: VinylRecord
  cancel: string
  action: (state: FormState, form: FormData) => Promise<FormState>
}

const FIELD =
  'w-full rounded-lg border border-line bg-white px-4 text-base transition-colors hover:border-muted aria-invalid:border-danger'

export function RecordForm({ record, cancel, action }: Props) {
  const [state, submit, pending] = useActionState(action, {})
  const [values, setValues] = useState<Values>(() => ({
    title: record?.title ?? '',
    artist: record?.artist ?? '',
    year: record ? String(record.year) : '',
    genre: record?.genre ?? 'Jazz',
    condition: record?.condition ?? 'Very good',
    rating: record?.rating ?? 0,
    notes: record?.notes ?? '',
    pattern: record?.pattern ?? 'rings',
    palette: record?.palette ?? 'cobalt',
  }))
  const form = useRef<HTMLFormElement>(null)
  const set = <K extends keyof Values>(key: K, value: Values[K]) =>
    setValues((v) => ({ ...v, [key]: value }))

  useEffect(() => {
    if (state.errors) form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
  }, [state])

  const input = (
    name: 'title' | 'artist' | 'year',
    label: string,
    extra: React.ComponentProps<'input'> = {},
  ) => (
    <div className={name === 'title' ? 'sm:col-span-2' : ''}>
      <label htmlFor={name} className="mb-2 block text-[15px] font-medium">
        {label}
      </label>
      <input
        id={name}
        name={name}
        value={values[name]}
        autoComplete="off"
        onChange={(event) => set(name, event.target.value)}
        aria-invalid={!!state.errors?.[name]}
        aria-describedby={state.errors?.[name] ? `${name}-error` : undefined}
        className={`${FIELD} h-12`}
        {...extra}
      />
      {state.errors?.[name] && (
        <p id={`${name}-error`} className="mt-2 text-sm text-danger">
          {state.errors[name]}
        </p>
      )}
    </div>
  )

  const legend = 'mb-2.5 text-[15px] font-medium'
  const { ground } = PALETTES[values.palette]

  return (
    <div className="grid lg:min-h-dvh lg:grid-cols-2">
      <div
        className="grid place-items-center overflow-hidden px-8 pt-24 pb-10 transition-colors duration-500 lg:sticky lg:top-0 lg:h-dvh lg:py-16"
        style={{ background: `color-mix(in oklab, ${ground} 24%, white)` }}
      >
        <div className="relative w-[min(52vw,460px)] -translate-x-[12%] lg:w-[min(30vw,460px)]">
          <div className="absolute inset-[3%] translate-x-[38%]">
            <Disc palette={values.palette} spinning />
          </div>
          <div className="sleeve relative">
            <Cover record={values} />
          </div>
        </div>
      </div>

      <form
        ref={form}
        noValidate
        // Submitted by hand, because React empties a form after its action and a refused one must keep its text.
        onSubmit={(event) => {
          event.preventDefault()
          const data = new FormData(event.currentTarget)
          startTransition(() => submit(data))
        }}
        className="mx-auto flex w-full max-w-2xl flex-col gap-8 px-5 py-10 sm:px-10 lg:py-24"
      >
        <h1 className="text-[clamp(34px,4vw,52px)] leading-none font-medium tracking-[-0.04em]">
          {record ? 'Edit record' : 'Add a record'}
        </h1>

        <div className="grid gap-6 sm:grid-cols-2">
          {input('title', 'Title', { maxLength: 80 })}
          {input('artist', 'Artist', { maxLength: 80 })}
          {input('year', 'Year', { inputMode: 'numeric', maxLength: 4 })}
        </div>

        <fieldset>
          <legend className={legend}>Colour</legend>
          <div className="flex flex-wrap gap-2.5">
            {(Object.keys(PALETTES) as Palette[]).map((name) => (
              <label
                key={name}
                title={name}
                className="relative size-11 overflow-hidden rounded-full border-2 border-white ring-1 ring-line transition-transform has-checked:ring-2 has-checked:ring-ink has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent hover:scale-105"
                style={{
                  background: `linear-gradient(135deg, ${PALETTES[name].ground} 62%, ${PALETTES[name].a} 62%)`,
                }}
              >
                <input
                  type="radio"
                  name="palette"
                  value={name}
                  aria-label={name}
                  checked={values.palette === name}
                  onChange={() => set('palette', name)}
                  className="absolute inset-0 opacity-0"
                />
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className={legend}>Pattern</legend>
          <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-8">
            {PATTERNS.map((name) => (
              <label
                key={name}
                title={name}
                className="relative aspect-square overflow-hidden rounded-md transition has-checked:ring-2 has-checked:ring-ink has-checked:ring-offset-2 has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-accent hover:scale-105"
                style={{ background: ground }}
              >
                <CoverArt pattern={name} palette={values.palette} />
                <input
                  type="radio"
                  name="pattern"
                  value={name}
                  aria-label={name}
                  checked={values.pattern === name}
                  onChange={() => set('pattern', name)}
                  className="absolute inset-0 opacity-0"
                />
              </label>
            ))}
          </div>
        </fieldset>

        {(['genre', 'condition'] as const).map((name) => (
          <fieldset key={name}>
            <legend className={legend}>{name === 'genre' ? 'Genre' : 'Condition'}</legend>
            <div className="flex flex-wrap gap-2">
              {(name === 'genre' ? GENRES : CONDITIONS).map((option) => (
                <label
                  key={option}
                  className="relative flex h-11 items-center rounded-full border border-line px-4 text-[15px] transition-colors has-checked:border-ink has-checked:bg-ink has-checked:text-white has-focus-visible:outline-2 has-focus-visible:outline-offset-3 has-focus-visible:outline-accent hover:border-muted"
                >
                  <input
                    type="radio"
                    name={name}
                    value={option}
                    checked={values[name] === option}
                    onChange={() => setValues((v) => ({ ...v, [name]: option }))}
                    className="absolute inset-0 opacity-0"
                  />
                  {option}
                </label>
              ))}
            </div>
          </fieldset>
        ))}

        <fieldset>
          <legend className={legend}>Rating</legend>
          <div className="-ml-2 flex items-center">
            {[1, 2, 3, 4, 5].map((n) => (
              <label
                key={n}
                className={`relative grid size-11 place-items-center rounded-full transition-transform hover:scale-110 has-focus-visible:outline-2 has-focus-visible:outline-accent ${n <= values.rating ? 'text-ink' : 'text-[#c9cbd0]'}`}
              >
                <input
                  type="radio"
                  name="rating"
                  value={n}
                  aria-label={`${n} ${n === 1 ? 'star' : 'stars'}`}
                  checked={values.rating === n}
                  onChange={() => set('rating', n)}
                  className="absolute inset-0 opacity-0"
                />
                <svg
                  width="28"
                  height="28"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <path d={STAR} />
                </svg>
              </label>
            ))}
            {values.rating > 0 && (
              <button
                type="button"
                onClick={() => set('rating', 0)}
                className="ml-2 h-11 px-2 text-[15px] text-muted underline underline-offset-4 hover:text-ink"
              >
                Clear
              </button>
            )}
          </div>
        </fieldset>

        <div>
          <label htmlFor="notes" className="mb-2 block text-[15px] font-medium">
            Notes <span className="font-normal text-muted">(optional)</span>
          </label>
          <textarea
            id="notes"
            name="notes"
            rows={4}
            maxLength={1000}
            value={values.notes}
            onChange={(event) => set('notes', event.target.value)}
            aria-invalid={!!state.errors?.notes}
            className={`${FIELD} py-3 leading-relaxed`}
          />
          {state.errors?.notes && <p className="mt-2 text-sm text-danger">{state.errors.notes}</p>}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={pending}
            className="h-12 rounded-full bg-ink px-7 font-medium text-white transition-colors hover:bg-accent disabled:opacity-60"
          >
            {pending ? 'Saving…' : record ? 'Save changes' : 'Add to crate'}
          </button>
          <Link
            href={cancel}
            className="flex h-12 items-center rounded-full px-5 font-medium hover:bg-field"
          >
            Cancel
          </Link>
          <p role="alert" className="text-[15px] text-danger">
            {!pending && state.message}
          </p>
        </div>
      </form>
    </div>
  )
}
