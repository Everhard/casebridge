import type { DatabaseSync } from 'node:sqlite'
import {
  CASE_STATUSES,
  CRIMINAL_CASE_VALUES,
  RELATIONS,
  REQUIRED_CASE_FIELDS,
  SEXES,
  type CreateCaseResult,
  type DeleteCaseResult,
  type PersonCase,
  type UpdateCaseResult
} from '../../shared/cases'

/** PersonCase field → column. Booleans are stored as 0/1. */
const COLUMNS = {
  code: 'code',
  ua: 'name_ua',
  ru: 'name_ru',
  lat: 'name_lat',
  dob: 'birth_date',
  sex: 'sex',
  profBefore: 'profession_before',
  cit: 'citizenship',
  cit2: 'citizenship2',
  health: 'health',
  date: 'detention_date',
  place: 'place',
  circ: 'circumstances',
  loc: 'location',
  locAsOf: 'location_as_of',
  locSrc: 'location_source',
  status: 'status',
  crim: 'criminal_case',
  court: 'court',
  org: 'organisations',
  contact: 'contact_name',
  rel: 'contact_relation',
  phone: 'contact_phone',
  freeDate: 'release_date',
  freeCirc: 'release_circumstances',
  docKSh: 'has_captivity_doc',
  docPD: 'has_consent_doc',
  upd: 'data_updated_on',
  notes: 'notes'
} as const satisfies Record<keyof PersonCase, string>

type Field = keyof typeof COLUMNS
type Row = Record<string, string | number>

const FIELDS = Object.keys(COLUMNS) as Field[]
const BOOLEAN_FIELDS: Field[] = ['docKSh', 'docPD']
const DATE_FIELDS: Field[] = ['dob', 'date', 'locAsOf', 'freeDate', 'upd']
const ENUMS: Partial<Record<Field, readonly string[]>> = {
  sex: SEXES,
  status: CASE_STATUSES,
  crim: CRIMINAL_CASE_VALUES,
  rel: RELATIONS
}
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function fromRow(row: Row): PersonCase {
  const result: Record<string, unknown> = {}
  for (const field of FIELDS) {
    const value = row[COLUMNS[field]]
    result[field] = BOOLEAN_FIELDS.includes(field) ? value === 1 : String(value)
  }
  return result as unknown as PersonCase
}

/** Checks untrusted input from the renderer. Returns the first invalid field, if any. */
export function validateCase(
  input: unknown
): { ok: true; value: PersonCase } | { ok: false; field: string } {
  if (typeof input !== 'object' || input === null) return { ok: false, field: '' }
  const data = input as Record<string, unknown>
  const value: Record<string, unknown> = {}

  for (const field of FIELDS) {
    const raw = data[field]
    if (BOOLEAN_FIELDS.includes(field)) {
      if (typeof raw !== 'boolean') return { ok: false, field }
      value[field] = raw
      continue
    }
    if (raw !== undefined && typeof raw !== 'string') return { ok: false, field }
    const text = (raw ?? '').trim()
    const allowed = ENUMS[field]
    if (allowed && !allowed.includes(text)) return { ok: false, field }
    if (DATE_FIELDS.includes(field) && text !== '' && !ISO_DATE.test(text)) {
      return { ok: false, field }
    }
    value[field] = text
  }

  for (const field of REQUIRED_CASE_FIELDS) {
    if (value[field] === '') return { ok: false, field }
  }
  if (value['upd'] === '') return { ok: false, field: 'upd' }

  return { ok: true, value: value as unknown as PersonCase }
}

export function listCases(db: DatabaseSync): PersonCase[] {
  const rows = db.prepare('SELECT * FROM cases ORDER BY data_updated_on DESC, id DESC').all()
  return (rows as Row[]).map(fromRow)
}

export function createCase(db: DatabaseSync, input: unknown): CreateCaseResult {
  const checked = validateCase(input)
  if (!checked.ok) return { ok: false, error: 'invalid', field: checked.field }
  const person = checked.value

  const exists = db.prepare('SELECT 1 FROM cases WHERE code = ?').get(person.code)
  if (exists) return { ok: false, error: 'duplicate' }

  const columns = FIELDS.map((f) => COLUMNS[f])
  const values = FIELDS.map((f) => {
    const v = person[f]
    return typeof v === 'boolean' ? (v ? 1 : 0) : v
  })
  db.prepare(
    `INSERT INTO cases (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`
  ).run(...values)

  return { ok: true, case: person }
}

/** Replaces the case stored under `code`; the code itself may change. */
export function updateCase(db: DatabaseSync, code: unknown, input: unknown): UpdateCaseResult {
  if (typeof code !== 'string') return { ok: false, error: 'notFound' }
  const checked = validateCase(input)
  if (!checked.ok) return { ok: false, error: 'invalid', field: checked.field }
  const person = checked.value

  const current = db.prepare('SELECT id FROM cases WHERE code = ?').get(code) as
    { id: number } | undefined
  if (!current) return { ok: false, error: 'notFound' }

  const taken = db
    .prepare('SELECT 1 FROM cases WHERE code = ? AND id <> ?')
    .get(person.code, current.id)
  if (taken) return { ok: false, error: 'duplicate' }

  const assignments = FIELDS.map((f) => `${COLUMNS[f]} = ?`).join(', ')
  const values = FIELDS.map((f) => {
    const v = person[f]
    return typeof v === 'boolean' ? (v ? 1 : 0) : v
  })
  db.prepare(`UPDATE cases SET ${assignments} WHERE id = ?`).run(...values, current.id)

  return { ok: true, case: person }
}

/** Permanently removes the case with this code. */
export function deleteCase(db: DatabaseSync, code: unknown): DeleteCaseResult {
  if (typeof code !== 'string') return { ok: false, error: 'notFound' }
  const { changes } = db.prepare('DELETE FROM cases WHERE code = ?').run(code)
  return changes > 0 ? { ok: true } : { ok: false, error: 'notFound' }
}
