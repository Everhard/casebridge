import { mkdtempSync, rmSync } from 'fs'
import { tmpdir } from 'os'
import { join } from 'path'
import type { DatabaseSync } from 'node:sqlite'

/** Schema objects with whitespace-normalised SQL, for comparing databases. */
export function dumpSchema(db: DatabaseSync): { type: string; name: string; sql: string }[] {
  const rows = db
    .prepare(
      "SELECT type, name, sql FROM sqlite_schema WHERE name NOT LIKE 'sqlite_%' ORDER BY type, name"
    )
    .all() as { type: string; name: string; sql: string | null }[]
  return rows.map((r) => ({
    type: r.type,
    name: r.name,
    sql: (r.sql ?? '').replace(/\s+/g, ' ').trim()
  }))
}

/** Creates a temporary directory and returns it with a cleanup function. */
export function tempDir(): { dir: string; cleanup: () => void } {
  const dir = mkdtempSync(join(tmpdir(), 'casebridge-test-'))
  return { dir, cleanup: () => rmSync(dir, { recursive: true, force: true }) }
}
