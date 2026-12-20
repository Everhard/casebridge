import type { DatabaseSync } from 'node:sqlite'
import {
  cleanPlaceName,
  COUNTRY_CODES,
  placeKey,
  SETTLEMENT_KINDS,
  type CasePlace,
  type PlaceDirectory,
  type PlaceInput,
  type Region,
  type Settlement,
  type SettlementKind
} from '../../shared/places'

interface RegionRow {
  id: number
  country: string
  code: string | null
  name: string
}

interface SettlementRow {
  id: number
  region_id: number
  name: string
  kind: SettlementKind
}

const toRegion = (r: RegionRow): Region => ({
  id: r.id,
  country: r.country,
  code: r.code,
  name: r.name
})

const toSettlement = (s: SettlementRow): Settlement => ({
  id: s.id,
  regionId: s.region_id,
  name: s.name,
  kind: s.kind
})

export function listPlaces(db: DatabaseSync): PlaceDirectory {
  const regions = db.prepare('SELECT id, country, code, name FROM regions ORDER BY name').all()
  const settlements = db
    .prepare('SELECT id, region_id, name, kind FROM settlements ORDER BY name')
    .all()
  return {
    regions: (regions as unknown as RegionRow[]).map(toRegion),
    settlements: (settlements as unknown as SettlementRow[]).map(toSettlement)
  }
}

/** Looks up stored ids, for turning case rows into `CasePlace`. */
export class PlaceLookup {
  private regions: Map<number, Region>
  private settlements: Map<number, Settlement>

  constructor(directory: PlaceDirectory) {
    this.regions = new Map(directory.regions.map((r) => [r.id, r]))
    this.settlements = new Map(directory.settlements.map((s) => [s.id, s]))
  }

  place(country: string, regionId: number | null, settlementId: number | null): CasePlace {
    return {
      country,
      region: regionId === null ? null : (this.regions.get(regionId) ?? null),
      settlement: settlementId === null ? null : (this.settlements.get(settlementId) ?? null)
    }
  }
}

const isId = (v: unknown): v is number => Number.isInteger(v) && (v as number) > 0

function isNewName(v: unknown): v is { name: string } {
  return (
    typeof v === 'object' &&
    v !== null &&
    typeof (v as { name: unknown }).name === 'string' &&
    cleanPlaceName((v as { name: string }).name) !== ''
  )
}

/** Checks the shape of untrusted place input from the renderer. */
export function validatePlaceInput(input: unknown): PlaceInput | null {
  if (typeof input !== 'object' || input === null) return null
  const { country, region, settlement } = input as Record<string, unknown>
  if (country !== '' && !(typeof country === 'string' && COUNTRY_CODES.includes(country))) {
    return null
  }
  if (region !== null && !isId(region) && !isNewName(region)) return null
  if (settlement !== null && !isId(settlement) && !isNewName(settlement)) return null
  if (isNewName(settlement)) {
    const kind = (settlement as { kind?: unknown }).kind
    if (kind !== '' && !SETTLEMENT_KINDS.includes(kind as never)) return null
  }
  // A lower level needs the one above it.
  if (region !== null && country === '') return null
  if (settlement !== null && region === null) return null

  const result: PlaceInput = { country: country as string, region: null, settlement: null }
  if (region !== null) {
    result.region = isId(region)
      ? region
      : { name: cleanPlaceName((region as { name: string }).name) }
  }
  if (settlement !== null) {
    result.settlement = isId(settlement)
      ? settlement
      : {
          name: cleanPlaceName((settlement as { name: string }).name),
          kind: (settlement as unknown as { kind: SettlementKind }).kind
        }
  }
  return result
}

export interface ResolvedPlace {
  country: string
  regionId: number | null
  settlementId: number | null
}

/**
 * Turns place input into ids, adding new names to the directory. A name that is already
 * there (ignoring case, spaces and a «м.» prefix) is reused. Returns null when the levels
 * do not belong together. Call it inside the transaction that saves the case.
 */
export function resolvePlace(db: DatabaseSync, input: PlaceInput): ResolvedPlace | null {
  const { country } = input
  let regionId: number | null = null
  let settlementId: number | null = null

  if (typeof input.region === 'number') {
    const row = db.prepare('SELECT country FROM regions WHERE id = ?').get(input.region) as
      { country: string } | undefined
    if (!row || row.country !== country) return null
    regionId = input.region
  } else if (input.region) {
    const { name } = input.region
    const found = db
      .prepare('SELECT id FROM regions WHERE country = ? AND name_key = ?')
      .get(country, placeKey(name)) as { id: number } | undefined
    regionId =
      found?.id ??
      Number(
        db
          .prepare('INSERT INTO regions (country, name, name_key) VALUES (?, ?, ?)')
          .run(country, name, placeKey(name)).lastInsertRowid
      )
  }

  if (typeof input.settlement === 'number') {
    const row = db
      .prepare('SELECT region_id FROM settlements WHERE id = ?')
      .get(input.settlement) as { region_id: number } | undefined
    if (!row || row.region_id !== regionId) return null
    settlementId = input.settlement
  } else if (input.settlement) {
    const { name, kind } = input.settlement
    const found = db
      .prepare('SELECT id FROM settlements WHERE region_id = ? AND name_key = ?')
      .get(regionId, placeKey(name)) as { id: number } | undefined
    settlementId =
      found?.id ??
      Number(
        db
          .prepare('INSERT INTO settlements (region_id, name, name_key, kind) VALUES (?, ?, ?, ?)')
          .run(regionId, name, placeKey(name), kind).lastInsertRowid
      )
  }

  return { country, regionId, settlementId }
}
