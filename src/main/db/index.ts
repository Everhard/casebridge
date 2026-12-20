import { mkdirSync } from 'fs'
import { dirname } from 'path'
import { DatabaseSync } from 'node:sqlite'
import { migrate, moveOldBackups, type MigrateResult } from './migrate'
import { loadMigrations, type Migration } from './migrations'

export { DatabaseTooNewError, MigrationError } from './migrate'

let db: DatabaseSync | null = null

/**
 * Opens (or creates) the database and migrates it to the latest schema.
 * Pass `':memory:'` for a throwaway database.
 */
export function openDatabase(
  file: string,
  migrations: Migration[] = loadMigrations()
): { db: DatabaseSync; migration: MigrateResult } {
  const inMemory = file === ':memory:'
  if (!inMemory) {
    mkdirSync(dirname(file), { recursive: true })
    moveOldBackups(file)
  }
  const database = new DatabaseSync(file)
  try {
    database.exec('PRAGMA foreign_keys = ON')
    const migration = migrate(database, { migrations, file: inMemory ? null : file })
    db = database
    return { db: database, migration }
  } catch (error) {
    database.close()
    throw error
  }
}

export function closeDatabase(): void {
  db?.close()
  db = null
}

export function getDatabase(): DatabaseSync {
  if (!db) throw new Error('Database is not open')
  return db
}

export function getSetting(key: string): string | null {
  const row = getDatabase().prepare('SELECT value FROM settings WHERE key = ?').get(key) as
    { value: string } | undefined
  return row?.value ?? null
}

export function setSetting(key: string, value: string): void {
  getDatabase()
    .prepare(
      'INSERT INTO settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value'
    )
    .run(key, value)
}
