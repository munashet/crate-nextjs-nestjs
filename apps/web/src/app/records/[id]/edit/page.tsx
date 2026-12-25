import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { saveRecord } from '@/app/actions'
import { FormHeader } from '@/components/form-header'
import { RecordForm } from '@/components/record-form'
import { api } from '@/lib/api'

export const metadata: Metadata = { title: 'Edit record' }

export default async function EditRecord({ params }: PageProps<'/records/[id]/edit'>) {
  const record = await api.get((await params).id)
  if (!record) notFound()
  const page = `/records/${record.id}`
  return (
    <main className="relative">
      <FormHeader back={page} label={record.title} />
      <RecordForm record={record} cancel={page} action={saveRecord.bind(null, record.id)} />
    </main>
  )
}
