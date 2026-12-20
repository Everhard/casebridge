/** ISO 3166-1 alpha-2 codes. Country names come from `Intl.DisplayNames`. */
export const COUNTRY_CODES = (
  'AD AE AF AG AI AL AM AO AQ AR AS AT AU AW AX AZ BA BB BD BE BF BG BH BI BJ BL BM BN BO BQ ' +
  'BR BS BT BV BW BY BZ CA CC CD CF CG CH CI CK CL CM CN CO CR CU CV CW CX CY CZ DE DJ DK DM ' +
  'DO DZ EC EE EG EH ER ES ET FI FJ FK FM FO FR GA GB GD GE GF GG GH GI GL GM GN GP GQ GR GS ' +
  'GT GU GW GY HK HM HN HR HT HU ID IE IL IM IN IO IQ IR IS IT JE JM JO JP KE KG KH KI KM KN ' +
  'KP KR KW KY KZ LA LB LC LI LK LR LS LT LU LV LY MA MC MD ME MF MG MH MK ML MM MN MO MP MQ ' +
  'MR MS MT MU MV MW MX MY MZ NA NC NE NF NG NI NL NO NP NR NU NZ OM PA PE PF PG PH PK PL PM ' +
  'PN PR PS PT PW PY QA RE RO RS RU RW SA SB SC SD SE SG SH SI SJ SK SL SM SN SO SR SS ST SV ' +
  'SX SY SZ TC TD TF TG TH TJ TK TL TM TN TO TR TT TV TW TZ UA UG UM US UY UZ VA VC VE VG VI ' +
  'VN VU WF WS YE YT ZA ZM ZW'
).split(' ')

export const SETTLEMENT_KINDS = ['city', 'town', 'village'] as const
/** City, town (селище) or village; empty when not known. */
export type SettlementKind = (typeof SETTLEMENT_KINDS)[number] | ''

/** Region of a country: an oblast in Ukraine, an oblast, krai or republic in Russia… */
export interface Region {
  id: number
  /** ISO 3166-1 alpha-2 code of the country. */
  country: string
  /** ISO 3166-2 code of a built-in region (its name is translated); null if added by users. */
  code: string | null
  name: string
}

export interface Settlement {
  id: number
  regionId: number
  name: string
  kind: SettlementKind
}

/** All regions and settlements known so far. */
export interface PlaceDirectory {
  regions: Region[]
  settlements: Settlement[]
}

/** Where something happened, as precisely as known. */
export interface CasePlace {
  /** Country code; empty when not known. */
  country: string
  region: Region | null
  settlement: Settlement | null
}

/**
 * A place as the form sends it. Each level is an existing id, a new name to add to the
 * directory, or null when not known.
 */
export interface PlaceInput {
  country: string
  region: number | { name: string } | null
  settlement: number | { name: string; kind: SettlementKind } | null
}

export const NO_PLACE: CasePlace = { country: '', region: null, settlement: null }

/** The input that keeps a stored place as it is. */
export function placeToInput(place: CasePlace): PlaceInput {
  return {
    country: place.country,
    region: place.region?.id ?? null,
    settlement: place.settlement?.id ?? null
  }
}

// «м. Бахмут», «с. Іванівка», «смт Ворзель»: the kind is stored separately.
const KIND_PREFIX = /^(м\.|місто|с\.|село|смт\.?|сел\.|селище)\s*/iu

/** Name as stored: trimmed, single spaces, no «м.» / «с.» prefix. */
export function cleanPlaceName(name: string): string {
  return name.trim().replace(/\s+/g, ' ').replace(KIND_PREFIX, '')
}

/** Comparison key: names that differ only in case, spaces, apostrophes or prefix match. */
export function placeKey(name: string): string {
  return cleanPlaceName(name)
    .toLocaleLowerCase('uk')
    .replace(/[’ʼ`']/g, "'")
}
