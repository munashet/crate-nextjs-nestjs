import 'reflect-metadata'
import assert from 'node:assert/strict'
import { after, before, beforeEach, test } from 'node:test'
import { NestFactory } from '@nestjs/core'
import { DataSource } from 'typeorm'
import { startDatabase } from '../../../scripts/db.mjs'

let app, base, stopDatabase

const call = async (method, path, body) => {
  const response = await fetch(`${base}/api/records${path}`, {
    method,
    headers: { 'content-type': 'application/json' },
    body: body && JSON.stringify(body),
  })
  const text = await response.text()
  return { status: response.status, body: text ? JSON.parse(text) : undefined }
}
const record = (changes) => ({
  title: 'Paper Suns',
  artist: 'Odile Marchetti',
  year: 1974,
  genre: 'Folk',
  condition: 'Mint',
  rating: 4,
  notes: '',
  pattern: 'sun',
  palette: 'butter',
  ...changes,
})
const add = async (changes) => (await call('POST', '', record(changes))).body

before(async () => {
  // Uses the PostgreSQL server in TEST_DATABASE_URL, or brings its own in memory.
  if (process.env.TEST_DATABASE_URL) process.env.DATABASE_URL = process.env.TEST_DATABASE_URL
  else stopDatabase = await startDatabase({ port: Number((process.env.DB_PORT = '54330')) })
  process.env.SAMPLE_RECORDS = 'off'
  const { AppModule } = await import('../dist/app.module.js')
  const { configureApp } = await import('../dist/configure-app.js')
  app = configureApp(await NestFactory.create(AppModule, { logger: ['error'] }))
  await app.listen(0)
  base = `http://localhost:${app.getHttpServer().address().port}`
})
after(async () => {
  await app?.close()
  await stopDatabase?.()
})
beforeEach(() => app.get(DataSource).query('TRUNCATE records'))

test('a record can be added, read and changed', async () => {
  const created = await call('POST', '', record({ title: '  Paper Suns  ' }))
  assert.equal(created.status, 201)
  assert.equal(created.body.title, 'Paper Suns')
  assert.equal('deletedAt' in created.body, false)

  const changed = await call('PATCH', `/${created.body.id}`, { rating: 5 })
  assert.equal(changed.body.rating, 5)
  assert.deepEqual((await call('GET', `/${created.body.id}`)).body, changed.body)
})

test('a deleted record is gone everywhere until it is restored', async () => {
  const { id } = await add()
  assert.equal((await call('DELETE', `/${id}`)).status, 204)
  assert.equal((await call('GET', `/${id}`)).status, 404)
  assert.equal((await call('GET', '')).body.total, 0)
  assert.equal((await call('GET', '/summary')).body.total, 0)
  assert.equal((await call('PATCH', `/${id}`, { rating: 1 })).status, 404)
  assert.equal((await call('DELETE', `/${id}`)).status, 404)

  assert.equal((await call('POST', `/${id}/restore`)).status, 200)
  assert.equal((await call('GET', '')).body.total, 1)
})

test('each wrong field gets its own message', async () => {
  const { status, body } = await call(
    'POST',
    '',
    record({ title: ' ', year: 1200, genre: 'Polka', rating: 9 }),
  )
  assert.equal(status, 422)
  assert.deepEqual(Object.keys(body.errors).sort(), ['genre', 'rating', 'title', 'year'])
  assert.equal(body.errors.title, 'Enter a title.')
})

test('a change cannot blank a field or set an unknown one', async () => {
  const { id } = await add()
  assert.equal((await call('PATCH', `/${id}`, { title: null })).status, 422)
  assert.equal((await call('PATCH', `/${id}`, { id: 'x' })).status, 422)
})

test('search looks in title and artist, and treats % as a plain character', async () => {
  await add({ title: 'Glass Tide', artist: 'Harbour Ghost', genre: 'Ambient' })
  await add({ title: '100% Loud', artist: 'Glasswork', genre: 'Rock' })
  await add()
  const titles = async (query) => (await call('GET', query)).body.items.map((r) => r.title)

  assert.deepEqual(await titles('?search=GLASS&sort=title'), ['100% Loud', 'Glass Tide'])
  assert.deepEqual(await titles('?search=glass&genre=Rock'), ['100% Loud'])
  assert.deepEqual(await titles('?search=%25'), ['100% Loud'])
})

test('sorting, limits and genre counts', async () => {
  await add({ title: 'B', year: 1990, rating: 2 })
  await add({ title: 'A', year: 1960, rating: 5, genre: 'Jazz' })
  await add({ title: 'C', year: 1975, rating: 3 })
  const titles = async (sort) =>
    (await call('GET', `?sort=${sort}`)).body.items.map((r) => r.title).join('')
  assert.equal(await titles('newest'), 'CAB')
  assert.equal(await titles('title'), 'ABC')
  assert.equal(await titles('year'), 'ACB')
  assert.equal(await titles('rating'), 'ACB')

  const limited = (await call('GET', '?limit=1')).body
  assert.equal(limited.items.length, 1)
  assert.equal(limited.total, 3)
  assert.deepEqual((await call('GET', '/summary')).body, {
    total: 3,
    genres: [
      { genre: 'Folk', count: 2, from: 1975, to: 1990 },
      { genre: 'Jazz', count: 1, from: 1960, to: 1960 },
    ],
  })
})

test('an unknown or malformed address is not found', async () => {
  assert.equal((await call('GET', '/8b0f7b0e-7a57-4c0c-9a55-0d6d9c5f3c11')).status, 404)
  assert.equal((await call('GET', '/nonsense')).status, 404)
})

test('the crate has a ceiling, and a reset puts the samples back', async () => {
  await app.get(DataSource).query(`
    INSERT INTO records (title, artist, year, genre, condition, pattern, palette)
    SELECT 'Copy', 'Someone', 2000, 'Rock', 'Good', 'sun', 'sky' FROM generate_series(1, 500)`)
  const refused = await call('POST', '', record())
  assert.equal(refused.status, 409)
  assert.match(refused.body.message, /full/)

  const { SampleRecords } = await import('../dist/records/sample-records.js')
  await app.get(SampleRecords, { strict: false }).reset()
  const { items, total } = (await call('GET', '?sort=newest')).body
  assert.equal(total, 24)
  assert.equal(items[0].title, 'Blue Hour Traffic')
})
