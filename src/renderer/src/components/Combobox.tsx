import { useId, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { placeKey } from '../../../shared/places'
import { cx, formControl } from '../lib/ui'

export interface ComboOption<K> {
  key: K
  label: string
  /** Extra words that match the search, e.g. the name in another language. */
  search?: string
}

interface ComboboxProps<K> {
  /** Text of the chosen value; empty when nothing is chosen. */
  value: string
  options: ComboOption<K>[]
  onSelect: (key: K) => void
  onClear: () => void
  /** Offers to add the typed text when it matches no option. */
  onCreate?: (name: string) => void
  disabled?: boolean
  placeholder?: string
  /** Read by screen readers instead of a visible label. */
  label: string
}

const MAX_SHOWN = 60

/** Text field with a filtered list: choose an entry or add a new one. */
export function Combobox<K extends string | number>({
  value,
  options,
  onSelect,
  onClear,
  onCreate,
  disabled,
  placeholder,
  label
}: ComboboxProps<K>): React.JSX.Element {
  const { t } = useTranslation()
  const listId = useId()
  const [open, setOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)

  // While the text is the chosen value, show the whole list.
  const filtering = query !== value
  const shown = useMemo(() => {
    const q = placeKey(query)
    const matching =
      filtering && q
        ? options.filter((o) => placeKey(`${o.label} ${o.search ?? ''}`).includes(q))
        : options
    return matching.slice(0, MAX_SHOWN)
  }, [options, query, filtering])

  const typed = query.trim()
  const canCreate =
    onCreate !== undefined &&
    filtering &&
    typed !== '' &&
    !options.some(
      (o) => placeKey(o.label) === placeKey(typed) || placeKey(o.search ?? '') === placeKey(typed)
    )
  const count = shown.length + (canCreate ? 1 : 0)

  const choose = (index: number): void => {
    if (index < shown.length) {
      onSelect(shown[index].key)
      setQuery(shown[index].label)
    } else if (canCreate) {
      onCreate(typed)
      setQuery(typed)
    }
    setOpen(false)
  }

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>): void => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault()
      if (!open) setOpen(true)
      const step = e.key === 'ArrowDown' ? 1 : -1
      setActive((a) => (count === 0 ? 0 : (a + step + count) % count))
    } else if (e.key === 'Enter') {
      // Never submit the form from here.
      e.preventDefault()
      if (open && count > 0) choose(Math.min(active, count - 1))
    } else if (e.key === 'Escape' && open) {
      // Close the list only, not the whole form.
      e.stopPropagation()
      setOpen(false)
      setQuery(value)
    }
  }

  return (
    <div className="relative">
      <input
        className={cx(formControl, value && 'pr-9', disabled && 'cursor-not-allowed opacity-60')}
        role="combobox"
        aria-label={label}
        aria-expanded={open}
        aria-controls={listId}
        autoComplete="off"
        disabled={disabled}
        placeholder={placeholder}
        value={open ? query : value}
        onFocus={(e) => {
          setQuery(value)
          setActive(0)
          setOpen(true)
          e.currentTarget.select()
        }}
        onBlur={() => {
          setOpen(false)
          // Erasing the text clears the value.
          if (query.trim() === '' && value) onClear()
        }}
        onChange={(e) => {
          setQuery(e.target.value)
          setActive(0)
          setOpen(true)
        }}
        onKeyDown={onKeyDown}
      />
      {value && !disabled && (
        <button
          type="button"
          tabIndex={-1}
          className="absolute top-1/2 right-2 grid size-6 -translate-y-1/2 cursor-pointer place-items-center rounded-full border-0 bg-transparent text-base text-ink-3 hover:bg-mist hover:text-ink"
          aria-label={t('places.clear')}
          title={t('places.clear')}
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => {
            setQuery('')
            onClear()
          }}
        >
          ×
        </button>
      )}
      {open && (
        <ul
          id={listId}
          role="listbox"
          className="absolute inset-x-0 top-full z-20 mt-1 max-h-64 overflow-auto rounded-control border border-line bg-white p-1 shadow-card"
        >
          {shown.map((o, i) => (
            <li
              key={o.key}
              role="option"
              aria-selected={i === active}
              className={cx(
                'cursor-pointer rounded-[8px] px-2.5 py-2 text-[13px]',
                i === active && 'bg-accent-soft text-accent'
              )}
              // Keep focus in the input so blur does not close the list first.
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              {o.label}
            </li>
          ))}
          {canCreate && (
            <li
              role="option"
              aria-selected={active === shown.length}
              className={cx(
                'cursor-pointer rounded-[8px] px-2.5 py-2 text-[13px] font-bold text-accent',
                active === shown.length && 'bg-accent-soft'
              )}
              onMouseDown={(e) => e.preventDefault()}
              onMouseEnter={() => setActive(shown.length)}
              onClick={() => choose(shown.length)}
            >
              + {t('places.add', { name: typed })}
            </li>
          )}
          {count === 0 && (
            <li className="px-2.5 py-2 text-[13px] text-ink-3">{t('places.noMatches')}</li>
          )}
        </ul>
      )}
    </div>
  )
}
