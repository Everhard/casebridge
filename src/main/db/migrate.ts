import { existsSync, mkdirSync, readdirSync, renameSync, rmSync, statSync } from 'fs'
import { basename, dirname, extname, join } from 'path'
import type { DatabaseSync } from 'node:sqlite'
import type { Migration } from './migrations'

/** The database was created by a newer version of the app. */
export class DatabaseTooNewError extends Error {
  constructor(
    readonly databaseVersion: number,
    readonly supportedVersion: number
  ) {
    super(
      `Database schema version ${databaseVersion} is newer than this app supports (${supportedVersion})`
    )
    this.name = 'DatabaseTooNewError'
  }
}

/** A migration failed; the database was left at the last successful version. */
export class MigrationError extends Error {
  constructor(
    readonly migration: Migration,
    readonly backupPath: string | null,
    options: { cause: unknown }
  ) {
    super(
      `Migration ${migration.version} (${migration.name}) failed: ${String(options.cause)}`,
      options
    )
    this.name = 'MigrationError'
  }
}

export interface MigrateOptions {
  migrations: Migration[]
  /** Database file path; backups go to `backups/` next to it. Null disables backups. */
  file: string | null
  /** How many backups to keep. */
  keepBackups?: number
  now?: Date
}

export interface MigrateResult {
  from: number
  to: number
  backupPath: string | null
}

export function getSchemaVersion(db: DatabaseSync): number {
  const row = db.prepare('PRAGMA user_version').get() as { user_version: number }
  return row.user_version
}

/** Folder for backups: `backups/` next to the database, so its folder stays tidy. */
export function backupDir(file: string): string {
  return join(dirname(file), 'backups')
}

function backupPrefix(file: string): string {
  return `${basename(file, extname(file))}.backup-v`
}

/** Names of this database's backups in `dir`. */
function backupNames(file: string, dir: string): string[] {
  if (!existsSync(dir)) return []
  const prefix = backupPrefix(file)
  return readdirSync(dir).filter(
    (name) => name.startsWith(prefix) && /^v\d+-[\dTZ-]+\.db$/.test(name.slice(prefix.length - 1))
  )
}

/** Copies the database to `backups/<name>.backup-v<version>-<timestamp>.db`. */
export function backupDatabase(db: DatabaseSync, file: string, version: number, now: Date): string {
  const stamp = now.toISOString().replace(/[:.]/g, '-')
  mkdirSync(backupDir(file), { recursive: true })
  const path = join(backupDir(file), `${backupPrefix(file)}${version}-${stamp}.db`)
  db.prepare('VACUUM INTO ?').run(path)
  return path
}

/**
 * Moves backups made by version 0.3.0 and earlier, which were kept next to the database,
 * into `backups/`.
 */
export function moveOldBackups(file: string): void {
  const names = backupNames(file, dirname(file))
  if (names.length === 0) return
  mkdirSync(backupDir(file), { recursive: true })
  for (const name of names) {
    const target = join(backupDir(file), name)
    if (!existsSync(target)) renameSync(join(dirname(file), name), target)
  }
}

/** Deletes all but the newest `keep` backups of this database. */
export function pruneBackups(file: string, keep: number): void {
  const dir = backupDir(file)
  const backups = backupNames(file, dir)
    .map((name) => ({ path: join(dir, name), mtime: statSync(join(dir, name)).mtimeMs }))
    .sort((a, b) => b.mtime - a.mtime)
  for (const old of backups.slice(keep)) rmSync(old.path, { force: true })
}

function applyMigration(db: DatabaseSync, migration: Migration): void {
  // foreign_keys cannot be changed inside a transaction, so toggle it around it.
  if (migration.foreignKeysOff) db.exec('PRAGMA foreign_keys = OFF')
  try {
    db.exec('BEGIN')
    try {
      migration.up(db)
      if (migration.foreignKeysOff) {
        const violations = db.prepare('PRAGMA foreign_key_check').all()
        if (violations.length > 0) {
          throw new Error(`${violations.length} foreign key violation(s) after migration`)
        }
      }
      db.exec(`PRAGMA user_version = ${migration.version}`)
      db.exec('COMMIT')
    } catch (error) {
      if (db.isTransaction) db.exec('ROLLBACK')
      throw error
    }
  } finally {
    if (migration.foreignKeysOff) db.exec('PRAGMA foreign_keys = ON')
  }
}

/**
 * Brings the schema up to the latest migration. An existing database is backed up
 * first. Each migration runs in its own transaction.
 */
export function migrate(db: DatabaseSync, options: MigrateOptions): MigrateResult {
  const { migrations, file, keepBackups = 5, now = new Date() } = options
  const from = getSchemaVersion(db)
  const latest = migrations.length

  if (from > latest) throw new DatabaseTooNewError(from, latest)
  if (from === latest) return { from, to: from, backupPath: null }

  let backupPath: string | null = null
  if (file && from > 0) {
    backupPath = backupDatabase(db, file, from, now)
    pruneBackups(file, keepBackups)
  }

  for (const migration of migrations.slice(from)) {
    try {
      applyMigration(db, migration)
    } catch (cause) {
      throw new MigrationError(migration, backupPath, { cause })
    }
  }

  return { from, to: latest, backupPath }
}
