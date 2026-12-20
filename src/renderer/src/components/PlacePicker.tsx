import { useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import {
  SETTLEMENT_KINDS,
  type PlaceDirectory,
  type PlaceInput,
  type SettlementKind
} from '../../../shared/places'
import { usePlaceNames } from '../lib/places'
import { formControl } from '../lib/ui'
import { Combobox, type ComboOption } from './Combobox'

interface PlacePickerProps {
  value: PlaceInput
  onChange: (value: PlaceInput) => void
  places: PlaceDirectory
  /** Shown under the fields, e.g. the free text typed before places became a list. */
  note?: string
}

const fieldLabel = 'mb-1.5 block text-xs font-bold text-ink-2'

/** Country → region → settlement. New regions and settlements are added on save. */
export function PlacePicker({
  value,
  onChange,
  places,
  note
}: PlacePickerProps): React.JSX.Element {
  const { t } = useTranslation()
  const names = usePlaceNames()
  const newMark = ` (${t('places.isNew')})`

  const countryOptions: ComboOption<string>[] = useMemo(
    () => names.countries.map((c) => ({ key: c.code, label: c.name, search: c.code })),
    [names]
  )

  const regionOptions: ComboOption<number>[] = useMemo(
    () =>
      places.regions
        .filter((r) => r.country === value.country)
        .map((r) => ({ key: r.id, label: names.region(r), search: r.name }))
        .sort((a, b) => a.label.localeCompare(b.label)),
    [places, value.country, names]
  )

  const settlementOptions: ComboOption<number>[] = useMemo(
    () =>
      typeof value.region === 'number'
        ? places.settlements
            .filter((s) => s.regionId === value.region)
            .map((s) => ({ key: s.id, label: names.settlement(s), search: s.name }))
        : [],
    [places, value.region, names]
  )

  const regionText =
    typeof value.region === 'number'
      ? (regionOptions.find((o) => o.key === value.region)?.label ?? '')
      : value.region
        ? value.region.name + newMark
        : ''
  const settlementText =
    typeof value.settlement === 'number'
      ? (settlementOptions.find((o) => o.key === value.settlement)?.label ?? '')
      : value.settlement
        ? value.settlement.name + newMark
        : ''
  const newSettlement =
    value.settlement !== null && typeof value.settlement === 'object' ? value.settlement : null

  return (
    <div className="col-span-full grid grid-cols-3 gap-4 max-md:grid-cols-1">
      <div>
        <label className={fieldLabel}>{t('places.country')}</label>
        <Combobox
          label={t('places.country')}
          value={names.country(value.country)}
          options={countryOptions}
          placeholder={t('places.search')}
          onSelect={(country) => {
            if (country !== value.country) onChange({ country, region: null, settlement: null })
          }}
          onClear={() => onChange({ country: '', region: null, settlement: null })}
        />
      </div>
      <div>
        <label className={fieldLabel}>{t('places.region')}</label>
        <Combobox
          label={t('places.region')}
          value={regionText}
          options={regionOptions}
          disabled={!value.country}
          placeholder={value.country ? t('places.search') : t('places.pickCountryFirst')}
          onSelect={(region) => {
            if (region !== value.region) onChange({ ...value, region, settlement: null })
          }}
          onCreate={(name) => onChange({ ...value, region: { name }, settlement: null })}
          onClear={() => onChange({ ...value, region: null, settlement: null })}
        />
      </div>
      <div>
        <label className={fieldLabel}>{t('places.settlement')}</label>
        <Combobox
          label={t('places.settlement')}
          value={settlementText}
          options={settlementOptions}
          disabled={value.region === null}
          placeholder={value.region !== null ? t('places.search') : t('places.pickRegionFirst')}
          onSelect={(settlement) => onChange({ ...value, settlement })}
          onCreate={(name) => onChange({ ...value, settlement: { name, kind: 'city' } })}
          onClear={() => onChange({ ...value, settlement: null })}
        />
      </div>
      {newSettlement && (
        <div className="col-start-3 max-md:col-start-1">
          <label className={fieldLabel}>{t('places.kind')}</label>
          <select
            className={formControl}
            value={newSettlement.kind}
            onChange={(e) =>
              onChange({
                ...value,
                settlement: { ...newSettlement, kind: e.target.value as SettlementKind }
              })
            }
          >
            {SETTLEMENT_KINDS.map((kind) => (
              <option key={kind} value={kind}>
                {t(`places.kinds.${kind}`)}
              </option>
            ))}
          </select>
        </div>
      )}
      {note && <p className="col-span-full -mt-1 text-[12.5px] text-gold-ink">{note}</p>}
    </div>
  )
}
