import { CASE_STATUSES, type CaseStatus, type PersonCase } from '../../../shared/cases'
import type { Region, Settlement } from '../../../shared/places'

/** Data younger than this many days is fresh. */
export const FRESH_DAYS = 30
/** Data older than this many days is stale and needs checking. */
export const STALE_DAYS = 120

const DAY_MS = 86_400_000

export function daysSince(iso: string, now: Date): number {
  return Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS)
}

export type Freshness = 'fresh' | 'aging' | 'stale'

export function freshnessOf(iso: string, now: Date): Freshness {
  const days = daysSince(iso, now)
  if (days < FRESH_DAYS) return 'fresh'
  if (days < STALE_DAYS) return 'aging'
  return 'stale'
}

/** Why a case shows up in "Needs attention", most important first. */
export type AttentionReason = 'stale' | 'review' | 'noExtract' | 'noConsent'

export interface AttentionItem {
  person: PersonCase
  reasons: AttentionReason[]
  /** Days since the data was last updated. */
  days: number
}

export interface Overview {
  total: number
  byStatus: Record<CaseStatus, number>
  withExtract: number
  withConsent: number
  freshness: Record<Freshness, number>
  /** Detentions per year, oldest first; cases without a date are counted apart. */
  byYear: { year: string; count: number }[]
  withoutDate: number
  /** Regions of disappearance with the most cases, largest first. */
  topRegions: { region: Region; count: number }[]
  /** Settlements of disappearance with the most cases, with their region, largest first. */
  topSettlements: { settlement: Settlement; region: Region | null; count: number }[]
  attention: AttentionItem[]
  recent: PersonCase[]
}

function reasonsFor(p: PersonCase, days: number): AttentionReason[] {
  // A released person's case is closed: nothing to chase.
  if (p.status === 'free') return []
  const reasons: AttentionReason[] = []
  if (days >= STALE_DAYS) reasons.push('stale')
  if (p.status === 'check') reasons.push('review')
  if (!p.docKSh) reasons.push('noExtract')
  if (!p.docPD) reasons.push('noConsent')
  return reasons
}

const REASON_WEIGHT: Record<AttentionReason, number> = {
  stale: 8,
  review: 4,
  noExtract: 2,
  noConsent: 1
}

const weight = (reasons: AttentionReason[]): number =>
  reasons.reduce((sum, r) => sum + REASON_WEIGHT[r], 0)

export function buildOverview(cases: PersonCase[], now = new Date(), limit = 5): Overview {
  const byStatus = Object.fromEntries(CASE_STATUSES.map((s) => [s, 0])) as Record<
    CaseStatus,
    number
  >
  const freshness: Record<Freshness, number> = { fresh: 0, aging: 0, stale: 0 }
  const years = new Map<string, number>()
  // Counted by id: same-named settlements in different regions stay apart.
  const regions = new Map<number, { region: Region; count: number }>()
  const settlements = new Map<
    number,
    { settlement: Settlement; region: Region | null; count: number }
  >()
  const attention: AttentionItem[] = []
  let withoutDate = 0

  for (const p of cases) {
    byStatus[p.status]++
    freshness[freshnessOf(p.upd, now)]++

    if (p.date) years.set(p.date.slice(0, 4), (years.get(p.date.slice(0, 4)) ?? 0) + 1)
    else withoutDate++

    const { region, settlement } = p.detPlace
    if (region) {
      const entry = regions.get(region.id) ?? { region, count: 0 }
      entry.count++
      regions.set(region.id, entry)
    }
    if (settlement) {
      const entry = settlements.get(settlement.id) ?? { settlement, region, count: 0 }
      entry.count++
      settlements.set(settlement.id, entry)
    }

    const days = daysSince(p.upd, now)
    const reasons = reasonsFor(p, days)
    if (reasons.length > 0) attention.push({ person: p, reasons, days })
  }

  attention.sort((a, b) => weight(b.reasons) - weight(a.reasons) || b.days - a.days)

  return {
    total: cases.length,
    byStatus,
    withExtract: cases.filter((p) => p.docKSh).length,
    withConsent: cases.filter((p) => p.docPD).length,
    freshness,
    byYear: [...years]
      .map(([year, count]) => ({ year, count }))
      .sort((a, b) => a.year.localeCompare(b.year)),
    withoutDate,
    topRegions: [...regions.values()]
      .sort((a, b) => b.count - a.count || a.region.name.localeCompare(b.region.name))
      .slice(0, limit),
    topSettlements: [...settlements.values()]
      .sort((a, b) => b.count - a.count || a.settlement.name.localeCompare(b.settlement.name))
      .slice(0, limit),
    attention,
    recent: [...cases].sort((a, b) => b.upd.localeCompare(a.upd)).slice(0, limit)
  }
}

/** Share as a whole percent; 0 when there is nothing to divide. */
export function percent(part: number, total: number): number {
  return total === 0 ? 0 : Math.round((part / total) * 100)
}
