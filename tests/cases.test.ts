import { describe, expect, it } from 'vitest'
import type { PersonCase } from '../src/shared/cases'
import { openDatabase } from '../src/main/db'
import { createCase, listCases, validateCase } from '../src/main/db/cases'

const sample: PersonCase = {
  code: 'T-0001',
  ua: 'Тестовий Іван Іванович',
  ru: '',
  lat: 'Testovyi Ivan',
  dob: '1990-01-01',
  sex: 'male',
  profBefore: '',
  date: '2022-03-01',
  place: 'Test',
  circ: '',
  loc: '',
  locAsOf: '',
  locSrc: '',
  court: '',
  org: '',
  status: 'check',
  crim: 'unknown',
  cit: 'Україна',
  cit2: '',
  health: '',
  contact: 'Тестова Марія',
  rel: 'mother',
  phone: '',
  freeDate: '',
  freeCirc: '',
  docKSh: false,
  docPD: true,
  upd: '2026-01-01',
  notes: ''
}

describe('cases', () => {
  it('saves and loads a case unchanged', () => {
    const { db } = openDatabase(':memory:')
    expect(createCase(db, sample)).toEqual({ ok: true, case: sample })
    expect(listCases(db)).toEqual([sample])
    db.close()
  })

  it('rejects a duplicate code', () => {
    const { db } = openDatabase(':memory:')
    createCase(db, sample)
    expect(createCase(db, sample)).toEqual({ ok: false, error: 'duplicate' })
    db.close()
  })

  it('accepts a case without detention date, settlement and contact name', () => {
    const { db } = openDatabase(':memory:')
    const partial = { ...sample, date: '', place: '', contact: '' }
    expect(createCase(db, partial)).toEqual({ ok: true, case: partial })
    expect(listCases(db)).toEqual([partial])
    db.close()
  })

  it('validates untrusted input', () => {
    expect(validateCase(null)).toEqual({ ok: false, field: '' })
    expect(validateCase({ ...sample, code: '  ' })).toEqual({ ok: false, field: 'code' })
    expect(validateCase({ ...sample, sex: 'other' })).toEqual({ ok: false, field: 'sex' })
    expect(validateCase({ ...sample, dob: '01.01.1990' })).toEqual({ ok: false, field: 'dob' })
    expect(validateCase({ ...sample, dob: '' })).toEqual({ ok: false, field: 'dob' })
    expect(validateCase({ ...sample, docPD: 'yes' })).toEqual({ ok: false, field: 'docPD' })
    expect(validateCase({ ...sample, ua: '  Тест  ' })).toMatchObject({
      ok: true,
      value: { ua: 'Тест' }
    })
  })
})
