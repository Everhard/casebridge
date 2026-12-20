import { useMemo, useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { CASE_STATUSES, type CaseStatus } from '../../../shared/cases'
import { formatDate, todayIso } from '../lib/format'
import {
  buildOverview,
  percent,
  type AttentionReason,
  type Freshness,
  type Overview
} from '../lib/overview'
import { usePlaceNames } from '../lib/places'
import { btn, btnPrimary, cx, panel } from '../lib/ui'
import type { PersonCase } from '../types'
import { Avatar, Freshness as FreshnessDate } from './common'
import { IconPlus } from './Icons'

/** Chart colours per status; the amber is darkened from the badge gold to read on white. */
const STATUS_FILL: Record<CaseStatus, string> = {
  held: 'bg-danger',
  missing: 'bg-amber',
  check: 'bg-iris',
  free: 'bg-success'
}

const FRESHNESS: { key: Freshness; fill: string }[] = [
  { key: 'fresh', fill: 'bg-success' },
  { key: 'aging', fill: 'bg-amber' },
  { key: 'stale', fill: 'bg-danger' }
]

const REASON_CLASS: Record<AttentionReason, string> = {
  stale: 'bg-danger-soft text-danger',
  review: 'bg-iris-soft text-iris',
  noExtract: 'bg-mist text-ink-2',
  noConsent: 'bg-mist text-ink-2'
}

const ATTENTION_LIMIT = 6

/** Hover label above a mark. */
function Tip({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <span className="pointer-events-none absolute bottom-full left-1/2 z-10 mb-2 -translate-x-1/2 rounded-control bg-ink px-2.5 py-1.5 text-[12px] font-semibold whitespace-nowrap text-white opacity-0 shadow-card transition group-hover:opacity-100">
      {children}
    </span>
  )
}

function Card({
  title,
  subtitle,
  className,
  children
}: {
  title: string
  subtitle?: string
  className?: string
  children: ReactNode
}): React.JSX.Element {
  return (
    <section className={cx(panel, 'flex flex-col p-6', className)}>
      <h2 className="text-[15px] font-extrabold">{title}</h2>
      {subtitle && <p className="mt-0.5 text-[12.5px] text-ink-3">{subtitle}</p>}
      <div className="mt-5 flex flex-1 flex-col">{children}</div>
    </section>
  )
}

function Meter({
  label,
  count,
  total
}: {
  label: string
  count: number
  total: number
}): React.JSX.Element {
  const { t } = useTranslation()
  const share = percent(count, total)
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-[13px] font-semibold">{label}</span>
        <span className="text-[12.5px] text-ink-3">
          {t('overview.docs.ofTotal', { count, total })}
        </span>
      </div>
      <div className="mt-2 flex items-center gap-3">
        <div className="h-2 flex-1 overflow-hidden rounded-[4px] bg-mist">
          <div className="h-full rounded-[4px] bg-accent" style={{ width: `${share}%` }} />
        </div>
        <b className="w-10 text-right text-[15px]">{share}%</b>
      </div>
    </div>
  )
}

type PlaceLevel = 'region' | 'settlement'

/** Places of disappearance, counted by region or by settlement. */
function PlacesCard({ overview: o }: { overview: Overview }): React.JSX.Element {
  const { t } = useTranslation()
  const names = usePlaceNames()
  const [level, setLevel] = useState<PlaceLevel>('region')

  const rows =
    level === 'region'
      ? o.topRegions.map(({ region, count }) => ({
          key: region.id,
          label: names.region(region),
          hint: '',
          count
        }))
      : o.topSettlements.map(({ settlement, region, count }) => ({
          key: settlement.id,
          label: names.settlement(settlement),
          // Tells same-named settlements apart.
          hint: region ? names.region(region) : '',
          count
        }))
  const max = Math.max(1, ...rows.map((r) => r.count))

  return (
    <section className={cx(panel, 'flex flex-col p-6')}>
      <div className="flex items-center gap-3">
        <h2 className="text-[15px] font-extrabold">{t('overview.places.title')}</h2>
        <div className="ml-auto flex gap-1 rounded-control bg-canvas p-1" role="group">
          {(['region', 'settlement'] as const).map((value) => (
            <button
              key={value}
              type="button"
              aria-pressed={level === value}
              className={cx(
                'cursor-pointer rounded-[8px] border-0 px-2.5 py-1 text-xs font-bold',
                level === value ? 'bg-white text-ink shadow-card' : 'bg-transparent text-ink-3'
              )}
              onClick={() => setLevel(value)}
            >
              {value === 'region'
                ? t('overview.places.byRegion')
                : t('overview.places.bySettlement')}
            </button>
          ))}
        </div>
      </div>
      <div className="mt-5 flex flex-1 flex-col">
        {rows.length === 0 ? (
          <p className="flex flex-1 items-center justify-center text-[13px] text-ink-3">
            {t('overview.places.empty')}
          </p>
        ) : (
          <ul className="flex flex-col gap-3.5">
            {rows.map(({ key, label, hint, count }) => (
              <li key={key} className="grid grid-cols-[minmax(0,11rem)_1fr] items-center gap-3">
                <span className="min-w-0" title={hint ? `${label}, ${hint}` : label}>
                  <span className="block truncate text-[13px] font-semibold">{label}</span>
                  {hint && <span className="block truncate text-[11.5px] text-ink-3">{hint}</span>}
                </span>
                <span className="flex items-center gap-2">
                  <span
                    className="h-2.5 rounded-[4px] bg-accent"
                    style={{ width: `${(count / max) * 80}%` }}
                  />
                  <b className="text-[12.5px]">{count}</b>
                </span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  )
}

interface OverviewPageProps {
  cases: PersonCase[]
  onOpen: (code: string) => void
  onNewCase: () => void
  onOpenRegistry: () => void
}

export function OverviewPage({
  cases,
  onOpen,
  onNewCase,
  onOpenRegistry
}: OverviewPageProps): React.JSX.Element {
  const { t } = useTranslation()
  const o = useMemo(() => buildOverview(cases), [cases])
  const maxYear = Math.max(1, ...o.byYear.map((y) => y.count))
  // Values on every column only while they fit; otherwise the peak and the tooltip.
  const labelAllYears = o.byYear.length <= 10

  const header = (
    <div className="mb-6 flex items-center gap-4">
      <div>
        <h1 className="text-2xl font-extrabold tracking-[-0.5px]">{t('nav.overview')}</h1>
        <p className="mt-0.5 text-[13px] text-ink-3">
          {t('overview.subtitle', { date: formatDate(todayIso()) })}
        </p>
      </div>
      <div className="ml-auto flex gap-2.5">
        {o.total > 0 && (
          <button type="button" className={btn} onClick={onOpenRegistry}>
            {t('overview.openRegistry')}
          </button>
        )}
        <button type="button" className={btnPrimary} onClick={onNewCase}>
          <IconPlus strokeWidth={2.5} />
          {t('page.newCase')}
        </button>
      </div>
    </div>
  )

  if (o.total === 0) {
    return (
      <>
        {header}
        <section className={cx(panel, 'grid place-items-center px-6 py-16 text-center')}>
          <div className="max-w-[440px]">
            <div className="mx-auto grid size-14 place-items-center rounded-card bg-accent-soft text-accent [&_svg]:size-6">
              <IconPlus strokeWidth={2.5} />
            </div>
            <h2 className="mt-5 text-lg font-extrabold">{t('overview.empty.title')}</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-ink-3">
              {t('overview.empty.text')}
            </p>
            <button type="button" className={cx(btnPrimary, 'mt-6')} onClick={onNewCase}>
              {t('overview.empty.action')}
            </button>
          </div>
        </section>
      </>
    )
  }

  return (
    <>
      {header}

      <div className="grid grid-cols-3 gap-5 max-lg:grid-cols-1">
        <div className="col-span-2 flex flex-col gap-5 max-lg:col-span-1">
          <Card title={t('overview.statuses.title')}>
            <div className="flex items-baseline gap-2.5">
              <b className="text-[40px] leading-none font-extrabold tracking-[-1px]">{o.total}</b>
              <span className="text-[13px] text-ink-3">{t('overview.statuses.total')}</span>
            </div>
            <div className="mt-5 flex h-3 gap-[2px] rounded-[4px]">
              {CASE_STATUSES.filter((s) => o.byStatus[s] > 0).map((s, i, shown) => (
                <div
                  key={s}
                  className={cx(
                    'group relative h-full',
                    STATUS_FILL[s],
                    i === 0 && 'rounded-l-[4px]',
                    i === shown.length - 1 && 'rounded-r-[4px]'
                  )}
                  style={{ flexGrow: o.byStatus[s] }}
                >
                  <Tip>
                    {t(`overview.statuses.${s}`)}: {o.byStatus[s]} (
                    {percent(o.byStatus[s], o.total)}
                    %)
                  </Tip>
                </div>
              ))}
            </div>
            <div className="mt-5 grid grid-cols-4 gap-4 max-md:grid-cols-2">
              {CASE_STATUSES.map((s) => (
                <div key={s}>
                  <div className="flex items-center gap-2 text-[12.5px] text-ink-3">
                    <i className={cx('size-2.5 shrink-0 rounded-full', STATUS_FILL[s])} />
                    {t(`overview.statuses.${s}`)}
                  </div>
                  <div className="mt-1 flex items-baseline gap-1.5">
                    <b className="text-xl font-extrabold">{o.byStatus[s]}</b>
                    <span className="text-[12.5px] text-ink-3">
                      {percent(o.byStatus[s], o.total)}%
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card
            title={t('overview.attention.title')}
            className="flex-1"
            subtitle={t('overview.attention.subtitle')}
          >
            {o.attention.length === 0 ? (
              <p className="flex flex-1 items-center justify-center py-6 text-[13px] text-ink-3">
                ✓ {t('overview.attention.none')}
              </p>
            ) : (
              <>
                <ul className="-mx-2 flex flex-col">
                  {o.attention.slice(0, ATTENTION_LIMIT).map(({ person: p, reasons, days }) => (
                    <li key={p.code}>
                      <button
                        type="button"
                        className="flex w-full cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent px-2 py-2.5 text-left transition hover:bg-canvas"
                        onClick={() => onOpen(p.code)}
                      >
                        <Avatar
                          code={p.code}
                          name={p.ua}
                          className="size-9 rounded-control text-xs"
                        />
                        <span className="min-w-0 flex-1">
                          <b className="block truncate text-[13.5px]">{p.ua}</b>
                          <span className="font-mono text-[11.5px] text-ink-3">{p.code}</span>
                        </span>
                        <span className="flex flex-wrap justify-end gap-1.5">
                          {reasons.map((r) => (
                            <span
                              key={r}
                              className={cx(
                                'rounded-control px-2 py-1 text-[11.5px] font-semibold whitespace-nowrap',
                                REASON_CLASS[r]
                              )}
                            >
                              {t(`overview.attention.reasons.${r}`, { days })}
                            </span>
                          ))}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
                {o.attention.length > ATTENTION_LIMIT && (
                  <button
                    type="button"
                    className="mt-2 cursor-pointer self-start border-0 bg-transparent p-0 text-[12.5px] font-bold text-accent"
                    onClick={onOpenRegistry}
                  >
                    {t('overview.attention.more', { count: o.attention.length - ATTENTION_LIMIT })}{' '}
                    →
                  </button>
                )}
              </>
            )}
          </Card>
        </div>
        <div className="flex flex-col gap-5">
          <Card title={t('overview.docs.title')} subtitle={t('overview.docs.subtitle')}>
            <div className="flex flex-col gap-6">
              <Meter label={t('overview.docs.extract')} count={o.withExtract} total={o.total} />
              <Meter label={t('overview.docs.consent')} count={o.withConsent} total={o.total} />
            </div>
          </Card>
          <Card title={t('overview.freshness.title')} subtitle={t('overview.freshness.subtitle')}>
            <div className="flex flex-col gap-4">
              {FRESHNESS.map(({ key, fill }) => (
                <div key={key}>
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="flex items-center gap-2 font-semibold">
                      <i className={cx('size-2.5 rounded-full', fill)} />
                      {t(`overview.freshness.${key}`)}
                    </span>
                    <span className="text-ink-3">
                      <b className="text-ink">{o.freshness[key]}</b> ·{' '}
                      {percent(o.freshness[key], o.total)}%
                    </span>
                  </div>
                  <div className="mt-2 h-2 overflow-hidden rounded-[4px] bg-mist">
                    <div
                      className={cx('h-full rounded-[4px]', fill)}
                      style={{ width: `${percent(o.freshness[key], o.total)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </Card>
          <Card title={t('overview.recent.title')}>
            <ul className="-mx-2 flex flex-col">
              {o.recent.map((p) => (
                <li key={p.code}>
                  <button
                    type="button"
                    className="flex w-full cursor-pointer items-center gap-3 rounded-control border-0 bg-transparent px-2 py-2 text-left transition hover:bg-canvas"
                    onClick={() => onOpen(p.code)}
                  >
                    <Avatar
                      code={p.code}
                      name={p.ua}
                      className="size-8 rounded-control text-[11px]"
                    />
                    <b className="min-w-0 flex-1 truncate text-[13px]">{p.ua}</b>
                    <FreshnessDate date={p.upd} muted />
                  </button>
                </li>
              ))}
            </ul>
          </Card>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-5 max-lg:grid-cols-1">
        <Card
          title={t('overview.years.title')}
          subtitle={
            o.withoutDate > 0
              ? t('overview.years.withoutDate', { count: o.withoutDate })
              : undefined
          }
        >
          {o.byYear.length === 0 ? (
            <p className="flex flex-1 items-center justify-center text-[13px] text-ink-3">
              {t('overview.years.empty')}
            </p>
          ) : (
            <div className="mt-auto">
              <div className="flex h-[150px] items-end gap-[2px] border-b border-line">
                {o.byYear.map(({ year, count }) => (
                  <div
                    key={year}
                    className="group relative flex h-full flex-1 flex-col items-center justify-end"
                  >
                    {(labelAllYears || count === maxYear) && (
                      <span className="mb-1 text-[11.5px] font-bold text-ink-2">{count}</span>
                    )}
                    <div
                      className="w-full max-w-6 rounded-t-[4px] bg-accent"
                      style={{ height: `${(count / maxYear) * 78}%` }}
                    />
                    <Tip>
                      {year}: {count}
                    </Tip>
                  </div>
                ))}
              </div>
              <div className="mt-1.5 flex gap-[2px]">
                {o.byYear.map(({ year }) => (
                  <span key={year} className="flex-1 text-center text-[11px] text-ink-3">
                    {o.byYear.length > 8 ? `’${year.slice(2)}` : year}
                  </span>
                ))}
              </div>
            </div>
          )}
        </Card>
        <PlacesCard overview={o} />
      </div>
    </>
  )
}
