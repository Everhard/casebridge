import { describe, expect, it } from 'vitest'
import type { PersonCase } from '../src/shared/cases'
import { openDatabase } from '../src/main/db'
import { createCase, deleteCase, listCases, updateCase, validateCase } from '../src/main/db/cases'

const sample: PersonCase = {
  code: 'T-0001',
  ua: 'Тестовий Іван Іванович',
  ru: '',
  lat: 'Testovyi Ivan',
  dob: '1990-01-01',
  sex: 'male',
  profBefore: '',
  date: '2022-03-01',
  detPlace: { country: 'UA', region: null, settlement: null },
  placeOld: 'Test',
  circ: '',
  loc: '',
  locPlace: { country: '', region: null, settlement: null },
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
    const partial = {
      ...sample,
      date: '',
      detPlace: { country: '', region: null, settlement: null },
      placeOld: '',
      contact: ''
    }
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

  it('updates a case, including its code', () => {
    const { db } = openDatabase(':memory:')
    createCase(db, sample)
    const changed = { ...sample, code: 'T-0002', placeOld: 'Київ', docKSh: true }
    expect(updateCase(db, 'T-0001', changed)).toEqual({ ok: true, case: changed })
    expect(listCases(db)).toEqual([changed])
    db.close()
  })

  it("refuses to update into another case's code or a missing case", () => {
    const { db } = openDatabase(':memory:')
    createCase(db, sample)
    createCase(db, { ...sample, code: 'T-0002' })
    expect(updateCase(db, 'T-0001', { ...sample, code: 'T-0002' })).toEqual({
      ok: false,
      error: 'duplicate'
    })
    expect(updateCase(db, 'T-9999', sample)).toEqual({ ok: false, error: 'notFound' })
    expect(updateCase(db, 'T-0001', { ...sample, ua: '' })).toEqual({
      ok: false,
      error: 'invalid',
      field: 'ua'
    })
    expect(
      listCases(db)
        .map((p) => p.code)
        .sort()
    ).toEqual(['T-0001', 'T-0002'])
    db.close()
  })

  it('deletes a case by code', () => {
    const { db } = openDatabase(':memory:')
    createCase(db, sample)
    createCase(db, { ...sample, code: 'T-0002' })
    expect(deleteCase(db, 'T-0001')).toEqual({ ok: true })
    expect(listCases(db).map((p) => p.code)).toEqual(['T-0002'])
    expect(deleteCase(db, 'T-0001')).toEqual({ ok: false, error: 'notFound' })
    expect(deleteCase(db, 42)).toEqual({ ok: false, error: 'notFound' })
    db.close()
  })
})
