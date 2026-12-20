import { describe, expect, it } from 'vitest'
import type { PersonCase } from '../src/shared/cases'
import type { CasePlace, Region, Settlement } from '../src/shared/places'
import { buildOverview, freshnessOf, percent } from '../src/renderer/src/lib/overview'

const NOW = new Date('2026-12-20T12:00:00Z')

const KYIV_OBLAST: Region = { id: 1, country: 'UA', code: 'UA-32', name: 'Київська область' }
const KHARKIV_OBLAST: Region = { id: 2, country: 'UA', code: 'UA-63', name: 'Харківська область' }
const BUCHA: Settlement = { id: 10, regionId: 1, name: 'Буча', kind: 'city' }
const IRPIN: Settlement = { id: 11, regionId: 1, name: 'Ірпінь', kind: 'city' }
// Same name as in the Kyiv region: must be counted apart.
const BUCHA_KHARKIV: Settlement = { id: 12, regionId: 2, name: 'Буча', kind: 'village' }

const at = (region: Region, settlement: Settlement | null = null): CasePlace => ({
  country: 'UA',
  region,
  settlement
})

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
    detPlace: { country: '', region: null, settlement: null },
    placeOld: '',
    circ: '',
    loc: '',
    locPlace: { country: '', region: null, settlement: null },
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

  it('counts statuses, documents, years and places of disappearance', () => {
    const o = buildOverview(
      [
        person('A', { status: 'held', date: '2022-03-10', detPlace: at(KYIV_OBLAST, BUCHA) }),
        person('B', {
          status: 'missing',
          date: '2022-05-01',
          detPlace: at(KYIV_OBLAST, BUCHA),
          docKSh: false
        }),
        person('C', {
          status: 'free',
          date: '2023-01-01',
          detPlace: at(KYIV_OBLAST, IRPIN),
          docPD: false
        }),
        person('D', { status: 'check', detPlace: at(KHARKIV_OBLAST, BUCHA_KHARKIV) }),
        person('E', { status: 'check', detPlace: at(KHARKIV_OBLAST) })
      ],
      NOW
    )
    expect(o.total).toBe(5)
    expect(o.byStatus).toEqual({ held: 1, missing: 1, check: 2, free: 1 })
    expect(o.withExtract).toBe(4)
    expect(o.withConsent).toBe(4)
    expect(o.byYear).toEqual([
      { year: '2022', count: 2 },
      { year: '2023', count: 1 }
    ])
    expect(o.withoutDate).toBe(2)
    expect(o.topRegions).toEqual([
      { region: KYIV_OBLAST, count: 3 },
      { region: KHARKIV_OBLAST, count: 2 }
    ])
    expect(o.topSettlements).toEqual([
      { settlement: BUCHA, region: KYIV_OBLAST, count: 2 },
      { settlement: BUCHA_KHARKIV, region: KHARKIV_OBLAST, count: 1 },
      { settlement: IRPIN, region: KYIV_OBLAST, count: 1 }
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
