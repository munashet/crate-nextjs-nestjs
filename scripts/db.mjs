// PostgreSQL for development, with nothing to install: PGlite is PostgreSQL compiled to run in Node.
// The hosted app uses a normal PostgreSQL server. Data lives in .data/.
import { mkdirSync } from 'node:fs'
import { PGlite } from '@electric-sql/pglite'
import { PGLiteSocketServer } from '@electric-sql/pglite-socket'

export async function startDatabase({ port, folder }) {
  const db = await PGlite.create(folder)
  const server = new PGLiteSocketServer({ db, port, host: '127.0.0.1', maxConnections: 20 })
  await server.start()
  return async () => {
    await server.stop()
    await db.close()
  }
}

if (process.argv[1]?.endsWith('db.mjs')) {
  mkdirSync('.data', { recursive: true })
  const stop = await startDatabase({ port: 54329, folder: '.data/postgres' })
  console.log('PostgreSQL is ready on port 54329')
  for (const signal of ['SIGINT', 'SIGTERM'])
    process.on(signal, () => stop().then(() => process.exit(0)))
}
