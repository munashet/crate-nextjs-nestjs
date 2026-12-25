import type { Metadata } from 'next'
import { saveRecord } from '@/app/actions'
import { FormHeader } from '@/components/form-header'
import { RecordForm } from '@/components/record-form'

export const metadata: Metadata = { title: 'Add a record' }

export default function NewRecord() {
  return (
    <main className="relative">
      <FormHeader back="/" label="All records" />
      <RecordForm cancel="/" action={saveRecord.bind(null, null)} />
    </main>
  )
}
