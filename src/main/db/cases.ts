import type { DatabaseSync } from 'node:sqlite'
import {
  CASE_STATUSES,
  CRIMINAL_CASE_VALUES,
  RELATIONS,
  REQUIRED_CASE_FIELDS,
  SEXES,
  type CaseInput,
  type CreateCaseResult,
  type DeleteCaseResult,
  type PersonCase,
  type UpdateCaseResult
} from '../../shared/cases'
import type { PlaceInput } from '../../shared/places'
import { listPlaces, PlaceLookup, resolvePlace, validatePlaceInput } from './places'

type PlaceField = 'detPlace' | 'locPlace'
type Field = Exclude<keyof PersonCase, PlaceField>

/** PersonCase field → column. Booleans are stored as 0/1. Places are stored apart. */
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
  placeOld: 'place',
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
} as const satisfies Record<Field, string>

/** Place field → columns for country, region and settlement. */
const PLACE_COLUMNS = {
  detPlace: ['detention_country', 'detention_region_id', 'detention_settlement_id'],
  locPlace: ['location_country', 'location_region_id', 'location_settlement_id']
} as const satisfies Record<PlaceField, readonly [string, string, string]>

type Row = Record<string, string | number | null>

const FIELDS = Object.keys(COLUMNS) as Field[]
const PLACE_FIELDS = Object.keys(PLACE_COLUMNS) as PlaceField[]
const BOOLEAN_FIELDS: Field[] = ['docKSh', 'docPD']
const DATE_FIELDS: Field[] = ['dob', 'date', 'locAsOf', 'freeDate', 'upd']
const ENUMS: Partial<Record<Field, readonly string[]>> = {
  sex: SEXES,
  status: CASE_STATUSES,
  crim: CRIMINAL_CASE_VALUES,
  rel: RELATIONS
}
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

function fromRow(row: Row, places: PlaceLookup): PersonCase {
  const result: Record<string, unknown> = {}
  for (const field of FIELDS) {
    const value = row[COLUMNS[field]]
    result[field] = BOOLEAN_FIELDS.includes(field) ? value === 1 : String(value)
  }
  for (const field of PLACE_FIELDS) {
    const [country, region, settlement] = PLACE_COLUMNS[field]
    result[field] = places.place(
      String(row[country]),
      row[region] as number | null,
      row[settlement] as number | null
    )
  }
  return result as unknown as PersonCase
}

/** Checks untrusted input from the renderer. Returns the first invalid field, if any. */
export function validateCase(
  input: unknown
): { ok: true; value: CaseInput } | { ok: false; field: string } {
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

  for (const field of PLACE_FIELDS) {
    const place = validatePlaceInput(data[field])
    if (!place) return { ok: false, field }
    value[field] = place
  }

  for (const field of REQUIRED_CASE_FIELDS) {
    if (value[field] === '') return { ok: false, field }
  }
  if (value['upd'] === '') return { ok: false, field: 'upd' }

  return { ok: true, value: value as unknown as CaseInput }
}

export function listCases(db: DatabaseSync): PersonCase[] {
  const places = new PlaceLookup(listPlaces(db))
  const rows = db.prepare('SELECT * FROM cases ORDER BY data_updated_on DESC, id DESC').all()
  return (rows as Row[]).map((row) => fromRow(row, places))
}

function getCase(db: DatabaseSync, id: number): PersonCase {
  const row = db.prepare('SELECT * FROM cases WHERE id = ?').get(id) as Row
  return fromRow(row, new PlaceLookup(listPlaces(db)))
}

class InvalidPlace extends Error {
  constructor(readonly field: PlaceField) {
    super(`Place levels do not belong together: ${field}`)
  }
}

/**
 * Column values for a case. Adds new place names to the directory, so call it inside
 * the transaction that saves the case.
 */
function columnValues(db: DatabaseSync, person: CaseInput): Record<string, string | number | null> {
  const values: Record<string, string | number | null> = {}
  for (const field of FIELDS) {
    const v = person[field]
    values[COLUMNS[field]] = typeof v === 'boolean' ? (v ? 1 : 0) : v
  }
  for (const field of PLACE_FIELDS) {
    const resolved = resolvePlace(db, person[field] as PlaceInput)
    if (!resolved) throw new InvalidPlace(field)
    const [country, region, settlement] = PLACE_COLUMNS[field]
    values[country] = resolved.country
    values[region] = resolved.regionId
    values[settlement] = resolved.settlementId
  }
  // The old free text is no longer needed once a settlement is chosen.
  if (values['detention_settlement_id'] !== null) values['place'] = ''
  return values
}

/** Runs `save` in a transaction; a place error rolls it back and becomes `invalid`. */
function inTransaction<T>(
  db: DatabaseSync,
  save: () => T
): T | { ok: false; error: 'invalid'; field: string } {
  db.exec('BEGIN')
  try {
    const result = save()
    db.exec('COMMIT')
    return result
  } catch (error) {
    db.exec('ROLLBACK')
    if (error instanceof InvalidPlace) return { ok: false, error: 'invalid', field: error.field }
    throw error
  }
}

export function createCase(db: DatabaseSync, input: unknown): CreateCaseResult {
  const checked = validateCase(input)
  if (!checked.ok) return { ok: false, error: 'invalid', field: checked.field }
  const person = checked.value

  const exists = db.prepare('SELECT 1 FROM cases WHERE code = ?').get(person.code)
  if (exists) return { ok: false, error: 'duplicate' }

  return inTransaction(db, () => {
    const values = columnValues(db, person)
    const columns = Object.keys(values)
    const { lastInsertRowid } = db
      .prepare(
        `INSERT INTO cases (${columns.join(', ')}) VALUES (${columns.map(() => '?').join(', ')})`
      )
      .run(...Object.values(values))
    return { ok: true as const, case: getCase(db, Number(lastInsertRowid)) }
  })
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

  return inTransaction(db, () => {
    const values = columnValues(db, person)
    const assignments = Object.keys(values)
      .map((column) => `${column} = ?`)
      .join(', ')
    db.prepare(`UPDATE cases SET ${assignments} WHERE id = ?`).run(
      ...Object.values(values),
      current.id
    )
    return { ok: true as const, case: getCase(db, current.id) }
  })
}

/** Permanently removes the case with this code. */
export function deleteCase(db: DatabaseSync, code: unknown): DeleteCaseResult {
  if (typeof code !== 'string') return { ok: false, error: 'notFound' }
  const { changes } = db.prepare('DELETE FROM cases WHERE code = ?').run(code)
  return changes > 0 ? { ok: true } : { ok: false, error: 'notFound' }
}
