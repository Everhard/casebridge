import { describe, expect, it } from 'vitest'
import type { PersonCase } from '../src/shared/cases'
import { buildOverview, freshnessOf, percent } from '../src/renderer/src/lib/overview'

const NOW = new Date('2026-12-20T12:00:00Z')

function person(code: string, patch: Partial<PersonCase> = {}): PersonCase {
  return {
    code,
    ua: `Особа ${code}`,
    ru: '',
    lat: '',
    dob: '1990-01-01',
    sex: 'male',
    profBefore: '',
    date: '',
    place: '',
    circ: '',
    loc: '',
    locAsOf: '',
    locSrc: '',
    court: '',
    org: '',
    status: 'held',
    crim: 'unknown',
    cit: '',
    cit2: '',
    health: '',
    contact: '',
    rel: 'mother',
    phone: '',
    freeDate: '',
    freeCirc: '',
    docKSh: true,
    docPD: true,
    upd: '2026-12-15',
    notes: '',
    ...patch
  }
}

describe('overview', () => {
  it('sorts data into fresh, aging and stale', () => {
    expect(freshnessOf('2026-12-01', NOW)).toBe('fresh')
    expect(freshnessOf('2026-10-01', NOW)).toBe('aging')
    expect(freshnessOf('2026-01-01', NOW)).toBe('stale')
  })

  it('counts statuses, documents, years and settlements', () => {
    const o = buildOverview(
      [
        person('A', { status: 'held', date: '2022-03-10', place: 'Буча' }),
        person('B', { status: 'missing', date: '2022-05-01', place: 'Буча', docKSh: false }),
        person('C', { status: 'free', date: '2023-01-01', place: 'Ірпінь', docPD: false }),
        person('D', { status: 'check' })
      ],
      NOW
    )
    expect(o.total).toBe(4)
    expect(o.byStatus).toEqual({ held: 1, missing: 1, check: 1, free: 1 })
    expect(o.withExtract).toBe(3)
    expect(o.withConsent).toBe(3)
    expect(o.byYear).toEqual([
      { year: '2022', count: 2 },
      { year: '2023', count: 1 }
    ])
    expect(o.withoutDate).toBe(1)
    expect(o.topPlaces).toEqual([
      { place: 'Буча', count: 2 },
      { place: 'Ірпінь', count: 1 }
    ])
  })

  it('lists open cases that need attention, most urgent first', () => {
    const o = buildOverview(
      [
        person('OK'),
        person('NODOC', { docPD: false }),
        person('STALE', { upd: '2026-01-01' }),
        person('REVIEW', { status: 'check', docKSh: false }),
        person('FREE', { status: 'free', docKSh: false, upd: '2025-01-01' })
      ],
      NOW
    )
    expect(o.attention.map((a) => [a.person.code, a.reasons])).toEqual([
      ['STALE', ['stale']],
      ['REVIEW', ['review', 'noExtract']],
      ['NODOC', ['noConsent']]
    ])
  })

  it('shows the most recently updated cases first', () => {
    const o = buildOverview(
      [person('OLD', { upd: '2026-01-01' }), person('NEW', { upd: '2026-12-19' })],
      NOW
    )
    expect(o.recent.map((p) => p.code)).toEqual(['NEW', 'OLD'])
  })

  it('computes whole percents without dividing by zero', () => {
    expect(percent(1, 3)).toBe(33)
    expect(percent(0, 0)).toBe(0)
  })
})
