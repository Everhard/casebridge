import { useEffect, useMemo, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { currentLanguage, LOCALE } from '../i18n'
import { ageFrom, formatDate } from '../lib/format'
import { usePlaceNames } from '../lib/places'
import { cx, panel } from '../lib/ui'
import type { PersonCase, Sex, SortKey, StatusFilter, ViewMode } from '../types'
import { Avatar, Freshness, StatusBadge } from './common'
import { IconGrid, IconList, IconSearch } from './Icons'

// Chip labels: `filters.<value>`.
const CHIPS: { value: StatusFilter; dot?: string }[] = [
  { value: 'all' },
  { value: 'held', dot: 'bg-danger' },
  { value: 'missing', dot: 'bg-gold' },
  { value: 'check', dot: 'bg-iris' },
  { value: 'free', dot: 'bg-success' }
]

const VIEWS = [
  { value: 'table', title: 'table', icon: IconList },
  { value: 'grid', title: 'cards', icon: IconGrid }
] as const satisfies { value: ViewMode; title: 'table' | 'cards'; icon: unknown }[]

// Header labels: `columns.<id>`.
const COLUMNS: {
  id: 'person' | 'detention' | 'place' | 'location' | 'status' | 'updated'
  key?: SortKey
  hideSm?: boolean
}[] = [
  { id: 'person', key: 'ua' },
  { id: 'detention', key: 'date' },
  { id: 'place', key: 'place' },
  { id: 'location', hideSm: true },
  { id: 'status', key: 'status' },
  { id: 'updated', key: 'upd' }
]

const SEARCH_FIELDS = ['code', 'ua', 'ru', 'lat', 'placeOld', 'loc', 'contact'] as const

interface CaseRegistryProps {
  cases: PersonCase[]
  onOpen: (code: string) => void
}

export function CaseRegistry({ cases, onOpen }: CaseRegistryProps): React.JSX.Element {
  const { t } = useTranslation()
  const names = usePlaceNames()
  // Shown in the place column; also what the column sorts by.
  const placeText = (p: PersonCase): string => names.short(p.detPlace) || p.placeOld
  const ageText = (dob: string): string => {
    const age = ageFrom(dob)
    return age === null ? '—' : t('common.age', { age })
  }
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<StatusFilter>('all')
  const [sex, setSex] = useState<Sex | ''>('')
  const [view, setView] = useState<ViewMode>('table')
  const [sortKey, setSortKey] = useState<SortKey>('upd')
  const [sortDir, setSortDir] = useState<1 | -1>(-1)
  const searchRef = useRef<HTMLInputElement>(null)

  // «/» фокусує пошук, якщо користувач не вводить текст в іншому полі.
  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      const tag = (document.activeElement as HTMLElement | null)?.tagName
      if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA' && tag !== 'SELECT') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [])

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return cases
      .filter(
        (p) =>
          (status === 'all' || p.status === status) &&
          (!sex || p.sex === sex) &&
          (!q ||
            [...SEARCH_FIELDS.map((f) => p[f]), names.full(p.detPlace), names.full(p.locPlace)]
              .join(' ')
              .toLowerCase()
              .includes(q))
      )
      .sort((a, b) => {
        const [x, y] = sortKey === 'place' ? [placeText(a), placeText(b)] : [a[sortKey], b[sortKey]]
        return x.localeCompare(y, LOCALE[currentLanguage()]) * sortDir
      })
    // eslint-disable-next-line react-hooks/exhaustive-deps -- placeText depends only on names
  }, [cases, query, status, sex, sortKey, sortDir, names])

  const toggleSort = (key: SortKey): void => {
    if (key === sortKey) {
      setSortDir((d) => (d === 1 ? -1 : 1))
    } else {
      setSortKey(key)
      setSortDir(1)
    }
  }

  const hideSm = 'max-md:hidden'

  return (
    <div className={panel}>
      <div className="flex flex-wrap items-center gap-3 border-b border-line px-[18px] py-4">
        <label className="flex min-w-[260px] flex-1 items-center gap-2.5 rounded-control border border-transparent bg-canvas px-3.5 transition focus-within:border-accent focus-within:bg-white focus-within:ring-4 focus-within:ring-accent-soft">
          <IconSearch className="size-[17px] shrink-0 text-ink-3" />
          <input
            ref={searchRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={t('filters.search')}
            className="w-full border-0 bg-transparent py-[11px] outline-0"
          />
          <kbd className="rounded-md border border-line bg-white px-1.5 py-px text-[11px] text-ink-3">
            /
          </kbd>
        </label>
        <div className="flex flex-wrap gap-1.5">
          {CHIPS.map((chip) => (
            <button
              key={chip.value}
              type="button"
              className={cx(
                'flex cursor-pointer items-center gap-[7px] rounded-control border px-[13px] py-[7px] text-[12.5px] font-bold',
                status === chip.value
                  ? 'border-ink bg-ink text-white'
                  : 'border-line bg-white text-ink-2'
              )}
              onClick={() => setStatus(chip.value)}
            >
              {chip.dot && <span className={cx('size-[7px] rounded-full', chip.dot)} />}
              {t(`filters.${chip.value}`)}
            </button>
          ))}
        </div>
        <select
          className="cursor-pointer rounded-control border border-line bg-white px-3 py-[9px] text-[13px] font-semibold"
          value={sex}
          onChange={(e) => setSex(e.target.value as Sex | '')}
        >
          <option value="">{t('filters.sexAll')}</option>
          <option value="male">{t('sex.male')}</option>
          <option value="female">{t('sex.female')}</option>
        </select>
        <div className="flex rounded-control bg-canvas p-[3px]">
          {VIEWS.map(({ value, title, icon: ViewIcon }) => (
            <button
              key={value}
              type="button"
              title={t(`filters.${title}`)}
              className={cx(
                'grid cursor-pointer place-items-center rounded-lg border-0 px-[9px] py-1.5',
                view === value ? 'bg-white text-ink shadow-sm' : 'bg-transparent text-ink-3'
              )}
              onClick={() => setView(value)}
            >
              <ViewIcon className="size-4" />
            </button>
          ))}
        </div>
      </div>

      {rows.length === 0 ? (
        <div className="p-[60px] text-center text-ink-3">
          {cases.length === 0 ? t('filters.noCases') : t('filters.empty')}
        </div>
      ) : view === 'table' ? (
        <div className="overflow-auto">
          <table className="w-full border-collapse">
            <thead>
              <tr>
                {COLUMNS.map((col) => (
                  <th
                    key={col.id}
                    className={cx(
                      'border-b border-line bg-[#fafbfc] px-[18px] py-3 text-left text-[11px] font-bold tracking-[0.8px] whitespace-nowrap text-ink-3 uppercase select-none',
                      col.hideSm && hideSm,
                      col.key && 'cursor-pointer hover:text-ink'
                    )}
                    onClick={col.key ? () => toggleSort(col.key!) : undefined}
                  >
                    {t(`columns.${col.id}`)}
                    {col.key === sortKey && (sortDir === 1 ? ' ↑' : ' ↓')}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="[&_td]:border-b [&_td]:border-line [&_td]:px-[18px] [&_td]:py-3.5 [&_td]:whitespace-nowrap [&_tr:last-child_td]:border-b-0">
              {rows.map((p) => (
                <tr
                  key={p.code}
                  className="cursor-pointer transition-colors hover:bg-[#f8faff]"
                  onClick={() => onOpen(p.code)}
                >
                  <td>
                    <div className="flex items-center gap-3">
                      <Avatar code={p.code} name={p.ua} />
                      <div>
                        <b className="block text-sm">{p.ua}</b>
                        <small className="text-xs text-ink-3">
                          {p.lat} · {t(`sex.${p.sex}Short`)}, {ageText(p.dob)}
                        </small>
                      </div>
                    </div>
                  </td>
                  <td>{formatDate(p.date)}</td>
                  <td>{placeText(p) || '—'}</td>
                  <td
                    className={cx(
                      hideSm,
                      'max-w-[220px] text-[12.5px] whitespace-normal! text-ink-3'
                    )}
                  >
                    {p.status === 'free'
                      ? t('common.releasedOn', { date: formatDate(p.freeDate) })
                      : p.loc || '—'}
                  </td>
                  <td>
                    <StatusBadge status={p.status} />
                  </td>
                  <td>
                    <Freshness date={p.upd} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(270px,1fr))] gap-4 p-[18px]">
          {rows.map((p) => (
            <div
              key={p.code}
              className="cursor-pointer rounded-card border border-line bg-white p-[18px] transition hover:-translate-y-0.5 hover:border-[#c9d6ff] hover:shadow-[0_10px_28px_rgb(47_107_255/0.1)]"
              onClick={() => onOpen(p.code)}
            >
              <div className="mb-3.5 flex items-center gap-3">
                <Avatar
                  code={p.code}
                  name={p.ua}
                  className="size-[52px] rounded-[14px] text-[17px]"
                />
                <div>
                  <b>{p.ua}</b>
                  <div className="font-mono text-xs text-ink-3">{p.code}</div>
                </div>
              </div>
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-[7px] text-[12.5px] [&_dd]:text-right [&_dd]:font-semibold [&_dt]:text-ink-3">
                <dt>{t('card.ageSex')}</dt>
                <dd>
                  {ageText(p.dob)} · {t(`sex.${p.sex}`)}
                </dd>
                <dt>{t('card.detention')}</dt>
                <dd>{formatDate(p.date)}</dd>
                <dt>{t('card.place')}</dt>
                <dd>{placeText(p) || '—'}</dd>
                <dt>{t('card.contact')}</dt>
                <dd>{t(`relation.${p.rel}`)}</dd>
              </dl>
              <div className="mt-3.5 flex items-center justify-between border-t border-dashed border-line pt-3">
                <StatusBadge status={p.status} />
                <Freshness date={p.upd} muted />
              </div>
            </div>
          ))}
        </div>
      )}

      <div className="flex items-center justify-between border-t border-line px-[18px] py-3.5 text-[12.5px] text-ink-3">
        <span>{t('filters.shown', { shown: rows.length, total: cases.length })}</span>
      </div>
    </div>
  )
}
