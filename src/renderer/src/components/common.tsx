import { useTranslation } from 'react-i18next'
import { avatarGradient, formatDate, freshnessClass, initials, STATUS_CLASS } from '../lib/format'
import { badge, cx } from '../lib/ui'
import type { CaseStatus } from '../types'

export function StatusBadge({ status }: { status: CaseStatus }): React.JSX.Element {
  const { t } = useTranslation()
  return <span className={cx(badge, STATUS_CLASS[status])}>{t(`status.${status}`)}</span>
}

export function Avatar({
  code,
  name,
  className = 'size-10 rounded-xl text-sm'
}: {
  code: string
  name: string
  className?: string
}): React.JSX.Element {
  return (
    <div
      className={cx(
        'grid shrink-0 place-items-center font-extrabold text-white',
        avatarGradient(code),
        className
      )}
    >
      {initials(name)}
    </div>
  )
}

export function Freshness({ date, muted }: { date: string; muted?: boolean }): React.JSX.Element {
  return (
    <span className={cx('flex items-center gap-1.5', muted && 'text-[12.5px] text-ink-3')}>
      <i className={cx('size-2 rounded-full', freshnessClass(date))} />
      {formatDate(date)}
    </span>
  )
}
