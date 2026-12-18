import { mkdirSync } from 'fs'
import { dirname } from 'path'
import { DatabaseSync } from 'node:sqlite'

/**
 * Schema migrations, applied in order. The index + 1 is stored in PRAGMA user_version.
 * Never edit an existing entry; append a new one.
 */
const MIGRATIONS: string[] = [
  `CREATE TABLE settings (
     key   TEXT PRIMARY KEY,
     value TEXT NOT NULL
   ) STRICT;`
]

let db: DatabaseSync | null = null

function migrate(database: DatabaseSync): void {
  const { user_version: current } = database.prepare('PRAGMA user_version').get() as {
    user_version: number
  }
  for (let version = current; version < MIGRATIONS.length; version++) {
    database.exec('BEGIN')
    try {
      database.exec(MIGRATIONS[version])
      database.exec(`PRAGMA user_version = ${version + 1}`)
      database.exec('COMMIT')
    } catch (error) {
      database.exec('ROLLBACK')
      throw error
    }
  }
}

export function openDatabase(file: string): DatabaseSync {
  mkdirSync(dirname(file), { recursive: true })
  const database = new DatabaseSync(file)
  database.exec('PRAGMA foreign_keys = ON')
  migrate(database)
  db = database
  return database
}

export function closeDatabase(): void {
  db?.close()
  db = null
}

function database(): DatabaseSync {
  if (!db) throw new Error('Database is not open')
  return db
}

export function getSetting(key: string): string | null {
  const row = database().prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    { value: string } | undefined
  return row?.value ?? null
}

export function setSetting(key: string, value: string): void {
  database()
    .prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )
    .run(key, value)
}
