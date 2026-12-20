import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { COUNTRY_CODES, type CasePlace, type Region, type Settlement } from '../../../shared/places'
import { currentLanguage, LOCALE } from '../i18n'
import type { Translation } from '../i18n/locales/en'

type RegionCode = keyof Translation['places']['regions']

/** Countries shown first in pickers: where most cases happen. */
const PINNED_COUNTRIES = ['UA', 'RU', 'BY']

export interface PlaceNames {
  country: (code: string) => string
  region: (region: Region) => string
  /** «м. Бахмут» in Ukrainian; the kind is not abbreviated in English. */
  settlement: (settlement: Settlement) => string
  /** Most precise level only: «м. Бахмут», or the region, or the country. */
  short: (place: CasePlace) => string
  /** «м. Бахмут, Донецька область, Україна». */
  full: (place: CasePlace) => string
  /** Countries for a picker, the most used first, then alphabetically. */
  countries: { code: string; name: string }[]
}

/** Names of places in the interface language. */
export function usePlaceNames(): PlaceNames {
  const { t, i18n } = useTranslation()
  const language = currentLanguage()

  return useMemo(() => {
    const display = new Intl.DisplayNames([LOCALE[language]], { type: 'region' })
    const country = (code: string): string => (code ? (display.of(code) ?? code) : '')
    const region = (r: Region): string =>
      r.code ? t(`places.regions.${r.code as RegionCode}`, { defaultValue: r.name }) : r.name
    const settlement = (s: Settlement): string => {
      const prefix = s.kind ? t(`places.kindPrefix.${s.kind}`) : ''
      return prefix ? `${prefix} ${s.name}` : s.name
    }
    const collator = new Intl.Collator(LOCALE[language])
    const rank = (code: string): number => {
      const i = PINNED_COUNTRIES.indexOf(code)
      return i === -1 ? PINNED_COUNTRIES.length : i
    }
    const countries = COUNTRY_CODES.map((code) => ({ code, name: country(code) })).sort(
      (a, b) => rank(a.code) - rank(b.code) || collator.compare(a.name, b.name)
    )
    return {
      country,
      region,
      settlement,
      countries,
      short: (p) =>
        p.settlement ? settlement(p.settlement) : p.region ? region(p.region) : country(p.country),
      full: (p) =>
        [p.settlement && settlement(p.settlement), p.region && region(p.region), country(p.country)]
          .filter(Boolean)
          .join(', ')
    }
    // `i18n.language` re-creates the names when the language changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [t, language, i18n.language])
}
