import { describe, expect, it } from 'vitest'
import type { DatabaseSync } from 'node:sqlite'
import type { CaseInput } from '../src/shared/cases'
import { cleanPlaceName, placeKey, type PlaceInput } from '../src/shared/places'
import { openDatabase } from '../src/main/db'
import { createCase, listCases, updateCase } from '../src/main/db/cases'
import { listPlaces } from '../src/main/db/places'

const NOWHERE: PlaceInput = { country: '', region: null, settlement: null }

function input(code: string, detPlace: PlaceInput, locPlace = NOWHERE): CaseInput {
  return {
    code,
    ua: `Особа ${code}`,
    ru: '',
    lat: '',
    dob: '1990-01-01',
    sex: 'male',
    profBefore: '',
    date: '',
    detPlace,
    placeOld: '',
    circ: '',
    loc: '',
    locPlace,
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
    docKSh: false,
    docPD: false,
    upd: '2026-12-01',
    notes: ''
  }
}

function regionId(db: DatabaseSync, name: string): number {
  const region = listPlaces(db).regions.find((r) => r.name === name)
  if (!region) throw new Error(`No region ${name}`)
  return region.id
}

describe('place names', () => {
  it('drop the settlement kind prefix and extra spaces', () => {
    expect(cleanPlaceName('  м.  Бахмут ')).toBe('Бахмут')
    expect(cleanPlaceName('смт Ворзель')).toBe('Ворзель')
    expect(cleanPlaceName('с. Мала Рогань')).toBe('Мала Рогань')
    // Only a whole prefix is removed.
    expect(cleanPlaceName('Сєвєродонецьк')).toBe('Сєвєродонецьк')
  })

  it('compare ignoring case, prefix and apostrophe style', () => {
    expect(placeKey('м. Бахмут')).toBe(placeKey('бахмут'))
    expect(placeKey("Кам'янське")).toBe(placeKey('Кам’янське'))
  })
})

describe('places', () => {
  it('adds a new settlement when a case is saved and reuses it afterwards', () => {
    const { db } = openDatabase(':memory:')
    const donetsk = regionId(db, 'Донецька область')

    const first = createCase(
      db,
      input('A', { country: 'UA', region: donetsk, settlement: { name: 'Бахмут', kind: 'city' } })
    )
    expect(first).toMatchObject({
      ok: true,
      case: {
        detPlace: {
          country: 'UA',
          region: { id: donetsk, code: 'UA-14' },
          settlement: { name: 'Бахмут', kind: 'city', regionId: donetsk }
        }
      }
    })

    // Typed differently: still the same settlement.
    createCase(
      db,
      input('B', { country: 'UA', region: donetsk, settlement: { name: 'м. бахмут', kind: '' } })
    )
    const { settlements } = listPlaces(db)
    expect(settlements).toHaveLength(1)
    const [a, b] = listCases(db).sort((x, y) => x.code.localeCompare(y.code))
    expect(a.detPlace.settlement?.id).toBe(settlements[0].id)
    expect(b.detPlace.settlement?.id).toBe(settlements[0].id)
    db.close()
  })

  it('adds a new region in another country', () => {
    const { db } = openDatabase(':memory:')
    const result = createCase(
      db,
      input('A', NOWHERE, {
        country: 'RU',
        region: { name: 'Ростовська область' },
        settlement: { name: 'Таганрог', kind: 'city' }
      })
    )
    expect(result).toMatchObject({
      ok: true,
      case: {
        locPlace: {
          country: 'RU',
          region: { country: 'RU', code: null, name: 'Ростовська область' },
          settlement: { name: 'Таганрог' }
        }
      }
    })
    db.close()
  })

  it('keeps places with only a country or a region', () => {
    const { db } = openDatabase(':memory:')
    const kyiv = regionId(db, 'Київська область')
    createCase(db, input('A', { country: 'UA', region: kyiv, settlement: null }))
    createCase(db, input('B', { country: 'UA', region: null, settlement: null }))
    const [a, b] = listCases(db).sort((x, y) => x.code.localeCompare(y.code))
    expect(a.detPlace).toMatchObject({ country: 'UA', region: { id: kyiv }, settlement: null })
    expect(b.detPlace).toEqual({ country: 'UA', region: null, settlement: null })
    db.close()
  })

  it('rejects levels that do not belong together and saves nothing', () => {
    const { db } = openDatabase(':memory:')
    const kyiv = regionId(db, 'Київська область')
    const donetsk = regionId(db, 'Донецька область')
    createCase(
      db,
      input('A', { country: 'UA', region: kyiv, settlement: { name: 'Буча', kind: 'city' } })
    )
    const bucha = listPlaces(db).settlements[0].id

    // A Ukrainian region given as a Russian one.
    expect(createCase(db, input('B', { country: 'RU', region: kyiv, settlement: null }))).toEqual({
      ok: false,
      error: 'invalid',
      field: 'detPlace'
    })
    // A Kyiv-region settlement given in the Donetsk region.
    expect(
      createCase(db, input('C', { country: 'UA', region: donetsk, settlement: bucha }))
    ).toMatchObject({ ok: false, field: 'detPlace' })
    // A settlement without a region, a region without a country, an unknown country.
    expect(
      createCase(db, input('D', { country: 'UA', region: null, settlement: bucha }))
    ).toMatchObject({ ok: false, field: 'detPlace' })
    expect(
      createCase(db, input('E', NOWHERE, { country: '', region: kyiv, settlement: null }))
    ).toMatchObject({ ok: false, field: 'locPlace' })
    expect(createCase(db, input('F', { ...NOWHERE, country: 'XX' }))).toMatchObject({
      ok: false,
      field: 'detPlace'
    })

    // The place of detention facility is wrong, so the new settlement must not stay.
    expect(
      createCase(
        db,
        input(
          'G',
          { country: 'UA', region: kyiv, settlement: { name: 'Ірпінь', kind: 'city' } },
          { country: 'RU', region: donetsk, settlement: null }
        )
      )
    ).toMatchObject({ ok: false, field: 'locPlace' })
    expect(listPlaces(db).settlements.map((s) => s.name)).toEqual(['Буча'])
    expect(listCases(db).map((p) => p.code)).toEqual(['A'])
    db.close()
  })

  it('clears the old typed settlement once one is chosen', () => {
    const { db } = openDatabase(':memory:')
    const kyiv = regionId(db, 'Київська область')
    createCase(db, { ...input('A', NOWHERE), placeOld: 'Буча' })
    expect(listCases(db)[0].placeOld).toBe('Буча')

    // Only the region is chosen: the text still says more, keep it.
    updateCase(db, 'A', {
      ...input('A', { country: 'UA', region: kyiv, settlement: null }),
      placeOld: 'Буча'
    })
    expect(listCases(db)[0].placeOld).toBe('Буча')

    updateCase(db, 'A', {
      ...input('A', { country: 'UA', region: kyiv, settlement: { name: 'Буча', kind: 'city' } }),
      placeOld: 'Буча'
    })
    expect(listCases(db)[0]).toMatchObject({
      placeOld: '',
      detPlace: { settlement: { name: 'Буча' } }
    })
    db.close()
  })
})
