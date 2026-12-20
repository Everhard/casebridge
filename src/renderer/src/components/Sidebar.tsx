import type { ComponentType, SVGProps } from 'react'
import { useTranslation } from 'react-i18next'
import { cx } from '../lib/ui'
import {
  IconChart,
  IconDoc,
  IconMessage,
  IconOverview,
  IconPeople,
  IconPhone,
  IconPlus,
  IconScales,
  IconSettings,
  IconShield
} from './Icons'
import logoMark from '../assets/logo-mark-light.png'
import type { Page } from '../types'
import { UpdatePanel } from './UpdatePanel'

interface NavItem {
  label: string
  icon: ComponentType<SVGProps<SVGSVGElement>>
  count?: number
  /** Page this item opens. */
  page?: Page
  onClick?: () => void
}

interface SidebarProps {
  caseCount: number
  extractCount: number
  onNewCase: () => void
  page: Page
  onNavigate: (page: Page) => void
}

export function Sidebar({
  caseCount,
  extractCount,
  onNewCase,
  page,
  onNavigate
}: SidebarProps): React.JSX.Element {
  const { t } = useTranslation()
  const groups: { label: string; items: NavItem[] }[] = [
    {
      label: t('nav.work'),
      items: [
        { label: t('nav.overview'), icon: IconOverview, page: 'overview' },
        { label: t('nav.registry'), icon: IconPeople, count: caseCount, page: 'registry' },
        { label: t('nav.newCase'), icon: IconPlus, onClick: onNewCase },
        { label: t('nav.contacts'), icon: IconPhone }
      ]
    },
    {
      label: t('nav.documents'),
      items: [
        { label: t('nav.extracts'), icon: IconDoc, count: extractCount },
        { label: t('nav.consents'), icon: IconShield },
        { label: t('nav.appeals'), icon: IconMessage },
        { label: t('nav.courts'), icon: IconScales }
      ]
    },
    {
      label: t('nav.analytics'),
      items: [
        { label: t('nav.reports'), icon: IconChart },
        { label: t('nav.settings'), icon: IconSettings, page: 'settings' }
      ]
    }
  ]

  return (
    <aside className="sticky top-0 flex h-screen w-[260px] shrink-0 flex-col overflow-y-auto bg-linear-180 from-side to-[#0e1a33] px-4 py-[22px] text-side-ink max-md:hidden">
      <div className="flex items-center gap-3 px-1.5 pt-1 pb-[26px]">
        <img
          src={logoMark}
          alt=""
          draggable={false}
          className="h-11 w-auto shrink-0 drop-shadow-[0_4px_14px_rgb(47_107_255/0.35)] select-none"
        />
        <div className="min-w-0">
          <div className="text-[19px] leading-tight font-extrabold tracking-[-0.3px] text-white">
            Case<span className="text-gold">Bridge</span>
          </div>
          <div className="mt-0.5 text-[11px] leading-snug text-side-mute">{t('app.tagline')}</div>
        </div>
      </div>

      <nav>
        {groups.map((group) => (
          <div key={group.label}>
            <div className="px-3 pt-4 pb-2 text-[10.5px] font-bold tracking-[1.2px] text-[#56627c] uppercase">
              {group.label}
            </div>
            {group.items.map(({ label, icon: ItemIcon, count, page: target, onClick }) => {
              const active = target !== undefined && target === page
              return (
                <button
                  key={label}
                  type="button"
                  className={cx(
                    'flex w-full cursor-pointer items-center gap-3 rounded-control border-0 px-3 py-2.5 text-left text-[13.5px] font-semibold transition hover:bg-side-2 hover:text-white [&_svg]:size-[18px] [&_svg]:shrink-0 [&_svg]:opacity-90',
                    active
                      ? 'bg-linear-90 from-accent/25 to-accent/5 text-white shadow-[inset_3px_0_0_var(--color-accent)]'
                      : 'bg-transparent text-side-ink'
                  )}
                  aria-current={active ? 'page' : undefined}
                  onClick={target ? () => onNavigate(target) : onClick}
                >
                  <ItemIcon />
                  {label}
                  {count !== undefined && (
                    <span
                      className={cx(
                        'ml-auto rounded-full px-2 py-0.5 text-[11px]',
                        active ? 'bg-accent text-white' : 'bg-side-2 text-[#cdd6e6]'
                      )}
                    >
                      {count}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </nav>

      <UpdatePanel />
    </aside>
  )
}
