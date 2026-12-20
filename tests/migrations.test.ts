import { mkdirSync, readdirSync, readFileSync, statSync, utimesSync, writeFileSync } from 'fs'
import { dirname, join } from 'path'
import { DatabaseSync } from 'node:sqlite'
import { afterEach, beforeEach, describe, expect, it } from 'vitest'
import { DatabaseTooNewError, MigrationError, openDatabase } from '../src/main/db'
import {
  backupDir,
  getSchemaVersion,
  migrate,
  moveOldBackups,
  pruneBackups
} from '../src/main/db/migrate'
import { loadMigrations, validateMigrations, type Migration } from '../src/main/db/migrations'
import { listCases } from '../src/main/db/cases'
import { listPlaces } from '../src/main/db/places'
import { dumpSchema, tempDir } from './helpers'

const migrations = loadMigrations()
const LATEST = migrations.length

let dir: string
let cleanup: () => void

beforeEach(() => {
  ;({ dir, cleanup } = tempDir())
})
afterEach(() => cleanup())

function freshSchema(): ReturnType<typeof dumpSchema> {
  const { db } = openDatabase(':memory:')
  const schema = dumpSchema(db)
  db.close()
  return schema
}

function migration(version: number, sql: string, foreignKeysOff = false): Migration {
  return { version, name: `m${version}`, foreignKeysOff, up: (db) => db.exec(sql) }
}

describe('migration files', () => {
  it('have consecutive versions starting at 1', () => {
    expect(migrations.map((m) => m.version)).toEqual(
      Array.from({ length: LATEST }, (_, i) => i + 1)
    )
  })

  it('rejects gaps and duplicates', () => {
    expect(() => validateMigrations([migration(1, ''), migration(3, '')])).toThrow(/consecutive/)
    expect(() => validateMigrations([migration(1, ''), migration(1, '')])).toThrow(/consecutive/)
  })
})

describe('fresh database', () => {
  it('is migrated to the latest version', () => {
    const file = join(dir, 'casebridge.db')
    const { db, migration: result } = openDatabase(file)
    expect(getSchemaVersion(db)).toBe(LATEST)
    expect(result).toEqual({ from: 0, to: LATEST, backupPath: null })
    db.close()
  })

  it('has the expected schema (update the snapshot only on purpose)', () => {
    expect(freshSchema()).toMatchSnapshot()
  })

  it('does nothing when already up to date', () => {
    const file = join(dir, 'casebridge.db')
    openDatabase(file).db.close()
    const { db, migration: result } = openDatabase(file)
    expect(result).toEqual({ from: LATEST, to: LATEST, backupPath: null })
    db.close()
    expect(readdirSync(dir).filter((f) => f.includes('backup'))).toEqual([])
  })
})

describe('upgrading released databases', () => {
  const fixtureDir = join(__dirname, 'fixtures')
  const fixtures = readdirSync(fixtureDir).filter((f) => /^v\d+\.sql$/.test(f))

  it('has a fixture for schema version 1', () => {
    expect(fixtures).toContain('v1.sql')
  })

  for (const fixture of fixtures) {
    it(`upgrades ${fixture} to the latest schema, keeping data and making a backup`, () => {
      const file = join(dir, 'casebridge.db')
      const old = new DatabaseSync(file)
      old.exec(readFileSync(join(fixtureDir, fixture), 'utf8'))
      const fromVersion = getSchemaVersion(old)
      const settingsBefore = old.prepare('SELECT * FROM settings ORDER BY key').all()
      old.close()

      const { db, migration: result } = openDatabase(file)
      expect(result.from).toBe(fromVersion)
      expect(result.to).toBe(LATEST)
      expect(dumpSchema(db)).toEqual(freshSchema())
      expect(db.prepare('SELECT * FROM settings ORDER BY key').all()).toEqual(settingsBefore)
      db.close()

      if (fromVersion < LATEST) {
        expect(result.backupPath).not.toBeNull()
        expect(dirname(result.backupPath!)).toBe(join(dir, 'backups'))
        // The data folder holds only the database and the backups folder.
        expect(readdirSync(dir).sort()).toEqual(['backups', 'casebridge.db'])
        const backup = new DatabaseSync(result.backupPath!, { readOnly: true })
        expect(getSchemaVersion(backup)).toBe(fromVersion)
        expect(backup.prepare('SELECT * FROM settings ORDER BY key').all()).toEqual(settingsBefore)
        backup.close()
      }
    })
  }
})

describe('version 3: optional detention fields, no profession', () => {
  it('keeps cases from a 0.1.0 database and drops only the profession', () => {
    const file = join(dir, 'casebridge.db')
    const old = new DatabaseSync(file)
    old.exec(readFileSync(join(__dirname, 'fixtures', 'v2.sql'), 'utf8'))
    const before = old.prepare('SELECT * FROM cases').all() as Record<string, unknown>[]
    old.close()

    const { db } = openDatabase(file)
    const after = db.prepare('SELECT * FROM cases').all() as Record<string, unknown>[]
    const { profession, ...kept } = before[0]
    expect(profession).toBe('Водій')
    // Later versions add columns; everything that was there is kept.
    expect(after).toEqual([expect.objectContaining(kept)])
    expect(after[0]).not.toHaveProperty('profession')
    expect(listCases(db)[0]).toMatchObject({
      code: 'CB-2026-0001',
      profBefore: 'Механік',
      date: '2022-03-10',
      placeOld: 'Гостомель',
      contact: 'Петренко Ольга'
    })
    db.close()
  })
})

describe('version 4: places as directories', () => {
  it("keeps the typed settlement and adds Ukraine's regions", () => {
    const file = join(dir, 'casebridge.db')
    const old = new DatabaseSync(file)
    old.exec(readFileSync(join(__dirname, 'fixtures', 'v3.sql'), 'utf8'))
    old.close()

    const { db } = openDatabase(file)
    const [first, second] = listCases(db).sort((a, b) => a.code.localeCompare(b.code))
    expect(first).toMatchObject({
      code: 'CB-2026-0001',
      placeOld: 'Гостомель',
      loc: 'СІЗО-2',
      detPlace: { country: '', region: null, settlement: null },
      locPlace: { country: '', region: null, settlement: null }
    })
    expect(second.placeOld).toBe('')
    const regions = listPlaces(db).regions
    expect(regions).toHaveLength(27)
    expect(regions.every((r) => r.country === 'UA' && /^UA-\d\d$/.test(r.code ?? ''))).toBe(true)
    expect(regions.map((r) => r.name)).toContain('Донецька область')
    db.close()
  })
})

describe('safety', () => {
  it('refuses a database from a newer app version', () => {
    const file = join(dir, 'casebridge.db')
    const db = new DatabaseSync(file)
    db.exec(`PRAGMA user_version = ${LATEST + 1}`)
    db.close()
    expect(() => openDatabase(file)).toThrow(DatabaseTooNewError)
  })

  it('rolls back a failed migration and keeps the previous version', () => {
    const file = join(dir, 'casebridge.db')
    const steps = [
      migration(1, 'CREATE TABLE a (x INTEGER) STRICT;'),
      migration(2, 'CREATE TABLE b (x INTEGER) STRICT; SELECT * FROM missing_table;')
    ]
    openDatabase(file, steps.slice(0, 1)).db.close()

    let error: unknown
    try {
      openDatabase(file, steps)
    } catch (e) {
      error = e
    }
    expect(error).toBeInstanceOf(MigrationError)
    expect((error as MigrationError).backupPath).toMatch(/casebridge\.backup-v1-/)

    const db = new DatabaseSync(file, { readOnly: true })
    expect(getSchemaVersion(db)).toBe(1)
    expect(db.prepare("SELECT name FROM sqlite_schema WHERE name = 'b'").get()).toBeUndefined()
    db.close()
  })

  it('can rebuild a table with foreign keys disabled', () => {
    const db = new DatabaseSync(':memory:')
    db.exec('PRAGMA foreign_keys = ON')
    const steps = [
      migration(
        1,
        `CREATE TABLE parent (id INTEGER PRIMARY KEY, name TEXT NOT NULL) STRICT;
         CREATE TABLE child (id INTEGER PRIMARY KEY, parent_id INTEGER NOT NULL REFERENCES parent(id)) STRICT;
         INSERT INTO parent VALUES (1, 'a'); INSERT INTO child VALUES (1, 1);`
      ),
      migration(
        2,
        `CREATE TABLE parent_new (id INTEGER PRIMARY KEY, name TEXT NOT NULL, note TEXT NOT NULL DEFAULT '') STRICT;
         INSERT INTO parent_new (id, name) SELECT id, name FROM parent;
         DROP TABLE parent;
         ALTER TABLE parent_new RENAME TO parent;`,
        true
      )
    ]
    migrate(db, { migrations: steps, file: null })
    expect(db.prepare('SELECT COUNT(*) AS n FROM child').get()).toEqual({ n: 1 })
    expect(db.prepare('PRAGMA foreign_keys').get()).toEqual({ foreign_keys: 1 })
    db.close()
  })

  it('keeps only the newest backups', () => {
    const file = join(dir, 'casebridge.db')
    const backups = backupDir(file)
    mkdirSync(backups)
    writeFileSync(file, '')
    for (let i = 1; i <= 7; i++) {
      const backup = join(backups, `casebridge.backup-v${i}-2026-01-0${i}T00-00-00-000Z.db`)
      writeFileSync(backup, '')
      utimesSync(backup, i * 1000, i * 1000)
    }
    writeFileSync(join(backups, 'unrelated.db'), '')
    pruneBackups(file, 5)
    const left = readdirSync(backups).sort()
    expect(left.filter((f) => f.includes('backup'))).toHaveLength(5)
    expect(left).toContain('unrelated.db')
    expect(left).not.toContain('casebridge.backup-v1-2026-01-01T00-00-00-000Z.db')
    expect(statSync(file).isFile()).toBe(true)
  })

  it('moves backups kept next to the database into the backups folder', () => {
    const file = join(dir, 'casebridge.db')
    const old = 'casebridge.backup-v2-2026-12-20T13-59-16-447Z.db'
    writeFileSync(join(dir, old), 'old backup')
    writeFileSync(join(dir, 'notes.txt'), '')
    openDatabase(file).db.close()
    expect(readdirSync(dir).sort()).toEqual(['backups', 'casebridge.db', 'notes.txt'])
    expect(readFileSync(join(backupDir(file), old), 'utf8')).toBe('old backup')
    // Nothing to move: no empty backups folder appears.
    const clean = join(dir, 'clean')
    mkdirSync(clean)
    moveOldBackups(join(clean, 'casebridge.db'))
    expect(readdirSync(clean)).toEqual([])
  })
})
