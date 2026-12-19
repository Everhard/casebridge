/// <reference types="vite/types/importMeta.d.ts" />
import type { DatabaseSync } from 'node:sqlite'

/**
 * A schema migration. Files live in ./migrations and are named `NNNN_description.sql`
 * or `NNNN_description.ts`; NNNN is the schema version the migration produces.
 *
 * Rules:
 * - Never edit or delete a migration that has been released; add a new one instead.
 * - Versions must be consecutive, starting at 1.
 * - A .sql file whose first line is `-- foreign_keys: off` runs with foreign key
 *   enforcement disabled (needed when rebuilding a table). A .ts migration exports
 *   `foreignKeysOff = true` for the same.
 * - A .ts migration exports `up(db)`; use it for data changes that need code.
 */
export interface Migration {
  version: number
  name: string
  foreignKeysOff: boolean
  up: (db: DatabaseSync) => void
}

interface TsMigrationModule {
  up: (db: DatabaseSync) => void
  foreignKeysOff?: boolean
}

const sqlFiles = import.meta.glob<string>('./migrations/*.sql', {
  eager: true,
  query: '?raw',
  import: 'default'
})

const tsFiles = import.meta.glob<TsMigrationModule>('./migrations/*.ts', { eager: true })

const FILE_NAME = /\/(\d{4})_([a-z0-9_]+)\.(sql|ts)$/

function parsePath(path: string): { version: number; name: string } {
  const match = FILE_NAME.exec(path)
  if (!match) throw new Error(`Bad migration file name: ${path} (expected NNNN_name.sql|ts)`)
  return { version: Number(match[1]), name: match[2] }
}

/** Checks that versions are 1, 2, 3… with no gaps or duplicates, and sorts them. */
export function validateMigrations(migrations: Migration[]): Migration[] {
  const sorted = [...migrations].sort((a, b) => a.version - b.version)
  sorted.forEach((m, i) => {
    if (m.version !== i + 1) {
      throw new Error(
        `Migration versions must be consecutive from 1: expected ${i + 1}, got ${m.version} (${m.name})`
      )
    }
  })
  return sorted
}

export function loadMigrations(): Migration[] {
  const migrations: Migration[] = []

  for (const [path, sql] of Object.entries(sqlFiles)) {
    const { version, name } = parsePath(path)
    migrations.push({
      version,
      name,
      foreignKeysOff: /^--\s*foreign_keys:\s*off\b/i.test(sql.trimStart()),
      up: (db) => db.exec(sql)
    })
  }

  for (const [path, mod] of Object.entries(tsFiles)) {
    const { version, name } = parsePath(path)
    migrations.push({ version, name, foreignKeysOff: mod.foreignKeysOff === true, up: mod.up })
  }

  return validateMigrations(migrations)
}
