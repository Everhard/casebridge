import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import { ageFrom, formatDate } from '../lib/format'
import { usePlaceNames } from '../lib/places'
import { badge, closeBtn, cx, panel } from '../lib/ui'
import type { PersonCase } from '../types'
import { Avatar } from './common'
import { IconEdit, IconTrash } from './Icons'

type Tab = 'card' | 'docs' | 'history'

// Tab labels: `drawer.tabs.<tab>`.
const TABS: Tab[] = ['card', 'docs', 'history']

function Field({
  label,
  value,
  full
}: {
  label: string
  value: ReactNode
  full?: boolean
}): React.JSX.Element {
  return (
    <div className={cx(full && 'col-span-full')}>
      <label className="mb-[3px] block text-[11.5px] font-semibold text-ink-3">{label}</label>
      <div
        className={cx(
          'text-[13.5px] leading-[1.45]',
          full ? 'font-medium text-ink-2' : 'font-semibold'
        )}
      >
        {value || '—'}
      </div>
    </div>
  )
}

function Fields({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <div className="grid grid-cols-2 gap-x-[22px] gap-y-3.5 max-md:grid-cols-1">{children}</div>
  )
}

function Section({
  title,
  icon,
  tone,
  children
}: {
  title: string
  icon: string
  /** Класи фону та кольору іконки секції. */
  tone: string
  children: ReactNode
}): React.JSX.Element {
  return (
    <div className={cx(panel, 'mb-3.5 px-5 py-[18px]')}>
      <h3 className="mb-3.5 flex items-center gap-2 text-xs tracking-[1px] text-ink-3 uppercase">
        <i
          className={cx(
            'grid size-[22px] place-items-center rounded-[7px] text-xs not-italic',
            tone
          )}
        >
          {icon}
        </i>
        {title}
      </h3>
      {children}
    </div>
  )
}

function DocRow({ name, ok, sub }: { name: string; ok: boolean; sub: string }): React.JSX.Element {
  const { t } = useTranslation()
  return (
    <div className="flex items-center gap-3 rounded-control border border-line px-3.5 py-3">
      <div className="grid size-[38px] place-items-center rounded-[10px] bg-danger-soft text-[10.5px] font-extrabold text-danger">
        PDF
      </div>
      <div>
        <b className="block text-[13px]">{name}</b>
        <small className="text-[11.5px] text-ink-3">{sub}</small>
      </div>
      <span
        className={cx(
          badge,
          'ml-auto',
          ok ? 'bg-success-soft text-success' : 'bg-danger-soft text-danger'
        )}
      >
        {ok ? t('drawer.docs.uploaded') : t('drawer.docs.missing')}
      </span>
    </div>
  )
}

function CardTab({ p }: { p: PersonCase }): React.JSX.Element {
  const { t } = useTranslation()
  const names = usePlaceNames()
  const age = ageFrom(p.dob)
  return (
    <>
      <Section title={t('drawer.sections.person')} icon="👤" tone="bg-accent-soft text-accent">
        <Fields>
          <Field label={t('fields.dob')} value={formatDate(p.dob)} />
          <Field label={t('fields.age')} value={age === null ? '—' : t('common.age', { age })} />
          <Field label={t('fields.sex')} value={t(`sex.${p.sex}`)} />
          <Field label={t('fields.citizenship')} value={p.cit} />
          {p.cit2 && <Field label={t('fields.citizenship2')} value={p.cit2} />}
          <Field label={t('fields.professionBefore')} value={p.profBefore} />
          <Field label={t('fields.health')} value={p.health} full />
        </Fields>
      </Section>

      <Section title={t('drawer.sections.detention')} icon="⚑" tone="bg-danger-soft text-danger">
        <Fields>
          <Field label={t('fields.detentionDate')} value={formatDate(p.date)} />
          <Field label={t('places.detention')} value={names.full(p.detPlace) || p.placeOld} full />
          <Field label={t('fields.circumstances')} value={p.circ} full />
        </Fields>
      </Section>

      <Section title={t('drawer.sections.custody')} icon="⌂" tone="bg-iris-soft text-iris">
        <Fields>
          <Field label={t('fields.location')} value={p.loc} full />
          <Field label={t('fields.locationPlace')} value={names.full(p.locPlace)} full />
          <Field label={t('fields.asOf')} value={formatDate(p.locAsOf)} />
          <Field label={t('fields.source')} value={p.locSrc} />
          <Field label={t('fields.status')} value={t(`status.${p.status}`)} />
          <Field label={t('fields.crim')} value={t(`crim.${p.crim}`)} />
          <Field label={t('fields.court')} value={p.court} full />
          <Field label={t('fields.org')} value={p.org} full />
        </Fields>
      </Section>

      <Section title={t('drawer.sections.contact')} icon="☎" tone="bg-gold-soft text-gold-ink">
        <Fields>
          <Field label={t('fields.contactName')} value={p.contact} />
          <Field label={t('fields.relation')} value={t(`relation.${p.rel}`)} />
          <Field
            label={t('fields.phone')}
            value={p.phone && <span className="font-mono text-xs">{p.phone}</span>}
          />
        </Fields>
      </Section>

      <Section title={t('drawer.sections.release')} icon="✓" tone="bg-success-soft text-success">
        <Fields>
          <Field label={t('fields.releaseDate')} value={formatDate(p.freeDate)} />
          <Field label={t('fields.releaseCircumstances')} value={p.freeCirc} />
        </Fields>
      </Section>
    </>
  )
}

function DocsTab({ p }: { p: PersonCase }): React.JSX.Element {
  const { t } = useTranslation()
  return (
    <Section title={t('drawer.tabs.docs')} icon="📎" tone="bg-mist">
      <div className="grid gap-2.5">
        <DocRow name={t('fields.docKSh')} ok={p.docKSh} sub={t('drawer.docs.kshSource')} />
        <DocRow name={t('fields.docPD')} ok={p.docPD} sub={t('drawer.docs.pdSource')} />
      </div>
    </Section>
  )
}

function HistoryTab({ p }: { p: PersonCase }): React.JSX.Element {
  const { t } = useTranslation()
  const events = [
    {
      title: t('drawer.history.updated'),
      text: t('drawer.history.updatedText'),
      date: p.upd
    },
    {
      title: t('drawer.history.created'),
      text: t('drawer.history.createdTextWithRelation', {
        relation: t(`relation.${p.rel}`).toLowerCase()
      }),
      date: p.date
    }
  ].filter((e) => e.date !== '')
  return (
    <Section title={t('drawer.tabs.history')} icon="✎" tone="bg-mist">
      {p.notes && <p className="mb-4 text-ink-2">{p.notes}</p>}
      <div className="relative pl-[22px] before:absolute before:top-1 before:bottom-1 before:left-1.5 before:w-0.5 before:bg-line before:content-['']">
        {events.map((e) => (
          <div
            key={e.title}
            className="relative pb-4 before:absolute before:top-1 before:-left-[21px] before:size-3 before:rounded-full before:border-[3px] before:border-accent before:bg-white before:content-['']"
          >
            <b className="block text-[13px]">{e.title}</b>
            <p className="mt-0.5 text-[12.5px] text-ink-2">{e.text}</p>
            <small className="text-[11.5px] text-ink-3">{formatDate(e.date)}</small>
          </div>
        ))}
      </div>
    </Section>
  )
}

interface CaseDrawerProps {
  person: PersonCase | null
  open: boolean
  onClose: () => void
  onEdit: () => void
  onDelete: () => void
}

export function CaseDrawer({
  person,
  open,
  onClose,
  onEdit,
  onDelete
}: CaseDrawerProps): React.JSX.Element {
  const { t } = useTranslation()
  const [tab, setTab] = useState<Tab>('card')
  const [shownCode, setShownCode] = useState(person?.code)

  // Відкрито іншу справу — повертаємось на першу вкладку.
  if (person?.code !== shownCode) {
    setShownCode(person?.code)
    setTab('card')
  }

  const age = person ? ageFrom(person.dob) : null

  return (
    <aside
      aria-hidden={!open}
      className={cx(
        'fixed top-0 right-0 z-11 flex h-screen w-[min(720px,94vw)] flex-col bg-canvas transition-all duration-300 ease-[cubic-bezier(0.2,0.8,0.2,1)]',
        open ? 'visible translate-x-0' : 'invisible translate-x-full'
      )}
    >
      {person && (
        <>
          <div className="relative bg-linear-135 from-side to-[#1b2f5a] px-7 py-6 text-white">
            <div className="absolute top-[18px] right-[18px] flex gap-2">
              <button
                type="button"
                className="inline-flex cursor-pointer items-center gap-2 rounded-control border-0 bg-white/10 px-3.5 text-[13px] font-bold text-white transition hover:bg-white/20 [&_svg]:size-4"
                onClick={onEdit}
              >
                <IconEdit />
                {t('drawer.edit')}
              </button>
              <button
                type="button"
                className={cx(
                  closeBtn,
                  'bg-white/10 text-white transition hover:bg-danger [&_svg]:size-4'
                )}
                onClick={onDelete}
                title={t('drawer.delete')}
                aria-label={t('drawer.delete')}
              >
                <IconTrash />
              </button>
              <button
                type="button"
                className={cx(closeBtn, 'bg-white/10 text-white')}
                onClick={onClose}
                aria-label={t('common.close')}
              >
                ×
              </button>
            </div>
            <div className="flex items-center gap-[18px] pr-[210px]">
              <Avatar
                code={person.code}
                name={person.ua}
                className="size-[88px] rounded-[20px] border-[3px] border-white/15 text-[28px]"
              />
              <div>
                <h2 className="text-[21px] font-extrabold tracking-[-0.3px]">{person.ua}</h2>
                <div className="mt-[3px] text-[12.5px] text-[#9fb0cf]">
                  {[person.ru, person.lat].filter(Boolean).join(' · ')}
                </div>
                <div className="mt-2.5 flex flex-wrap gap-2 [&>span]:rounded-full [&>span]:bg-white/10 [&>span]:px-2.5 [&>span]:py-1 [&>span]:text-[11.5px] [&>span]:font-semibold">
                  <span className="font-mono">{person.code}</span>
                  <span>
                    {t(`sex.${person.sex}`)}
                    {age !== null && `, ${t('common.age', { age })}`}
                  </span>
                  <span>{t(`status.${person.status}`)}</span>
                  {person.cit && <span>{person.cit}</span>}
                </div>
              </div>
            </div>
          </div>
          <div className="flex gap-1 border-b border-line bg-white px-7">
            {TABS.map((item) => (
              <button
                key={item}
                type="button"
                className={cx(
                  'cursor-pointer border-0 border-b-2 bg-transparent px-3 py-3.5 text-[13px] font-bold',
                  tab === item ? 'border-accent text-accent' : 'border-transparent text-ink-3'
                )}
                onClick={() => setTab(item)}
              >
                {t(`drawer.tabs.${item}`)}
              </button>
            ))}
          </div>
          <div className="flex-1 overflow-auto px-7 pt-[22px] pb-10">
            {tab === 'card' && <CardTab p={person} />}
            {tab === 'docs' && <DocsTab p={person} />}
            {tab === 'history' && <HistoryTab p={person} />}
          </div>
        </>
      )}
    </aside>
  )
}
