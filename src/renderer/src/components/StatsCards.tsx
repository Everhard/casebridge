import type { ComponentType, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { cx, panel } from '../lib/ui'
import type { PersonCase } from '../types'
import { IconBars, IconCheck, IconClock, IconPerson } from './Icons'

interface StatDef {
  label: string
  value: number
  icon: ComponentType<SVGProps<SVGSVGElement>>
  /** Класи фону та кольору іконки. */
  tone: string
}

export function StatsCards({ cases }: { cases: PersonCase[] }): React.JSX.Element {
  const { t } = useTranslation()
  const count = (pred: (p: PersonCase) => boolean): number => cases.filter(pred).length

  const stats: StatDef[] = [
    {
      label: t('stats.total'),
      value: cases.length,
      icon: IconPerson,
      tone: 'bg-accent-soft text-accent'
    },
    {
      label: t('stats.held'),
      value: count((p) => p.status === 'held'),
      icon: IconBars,
      tone: 'bg-danger-soft text-danger'
    },
    {
      label: t('stats.missing'),
      value: count((p) => p.status === 'missing' || p.status === 'check'),
      icon: IconClock,
      tone: 'bg-gold-soft text-gold-ink'
    },
    {
      label: t('stats.free'),
      value: count((p) => p.status === 'free'),
      icon: IconCheck,
      tone: 'bg-success-soft text-success'
    }
  ]

  return (
    <div className="mb-[22px] grid grid-cols-4 gap-4 max-lg:grid-cols-2">
      {stats.map(({ label, value, icon: StatIcon, tone }) => (
        <div className={cx(panel, 'px-5 py-[18px]')} key={label}>
          <div
            className={cx(
              'mb-3.5 grid size-[38px] place-items-center rounded-[11px] [&_svg]:size-[19px]',
              tone
            )}
          >
            <StatIcon />
          </div>
          <div className="text-[28px] font-extrabold tracking-[-1px]">{value}</div>
          <div className="mt-0.5 text-[12.5px] font-semibold text-ink-3">{label}</div>
        </div>
      ))}
    </div>
  )
}
