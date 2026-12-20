import { useState, type ReactNode } from 'react'
import { PlacePicker } from './PlacePicker'
import { useTranslation } from 'react-i18next'
import type { Translation } from '../i18n/locales/en'
import type { CaseInput } from '../../../shared/cases'
import { placeToInput, type PlaceDirectory, type PlaceInput } from '../../../shared/places'
import { todayIso } from '../lib/format'
import { btn, btnPrimary, closeBtn, cx, formControl } from '../lib/ui'
import {
  RELATIONS,
  type CaseStatus,
  type CriminalCase,
  type PersonCase,
  type Relation,
  type Sex
} from '../types'

// Step labels: `form.steps.<step>`.
const STEPS = ['person', 'detention', 'custody', 'contact', 'release', 'documents'] as const

type FieldKey = keyof Translation['fields']

/** Обов'язкові поля та крок форми, на якому вони знаходяться. */
const REQUIRED: { name: string; field: FieldKey; step: number }[] = [
  { name: 'code', field: 'code', step: 0 },
  { name: 'dob', field: 'dob', step: 0 },
  { name: 'ua', field: 'nameUa', step: 0 }
]

const STATUSES: CaseStatus[] = ['held', 'missing', 'check', 'free']

const textArea = cx(formControl, 'min-h-20 resize-y')

function stepPanel(current: number, index: number): string {
  return cx('grid grid-cols-2 gap-4 max-md:grid-cols-1', current !== index && 'hidden')
}

function In({
  label,
  full,
  children
}: {
  label: string
  full?: boolean
  children: ReactNode
}): React.JSX.Element {
  return (
    <div className={cx(full && 'col-span-full')}>
      <label className="mb-1.5 block text-xs font-bold text-ink-2">{label}</label>
      {children}
    </div>
  )
}

function SubHeading({ children }: { children: ReactNode }): React.JSX.Element {
  return (
    <h3 className="col-span-full -mb-1 border-t border-line pt-4 text-[13px] font-extrabold">
      {children}
    </h3>
  )
}

function FileDrop({
  name,
  accept,
  hint,
  action,
  onFile
}: {
  name: string
  accept: string
  hint: string
  action: string
  /** Shown when the case already has this document and no new file is chosen. */
  onFile?: string
}): React.JSX.Element {
  const [fileName, setFileName] = useState('')
  return (
    <label className="block cursor-pointer rounded-control border-2 border-dashed border-[#cfd7e6] bg-[#fbfcfd] p-5 text-center text-[12.5px] text-ink-3 transition hover:border-accent [&_b]:text-accent">
      <input
        type="file"
        name={name}
        accept={accept}
        hidden
        onChange={(e) => setFileName(e.target.files?.[0]?.name ?? '')}
      />
      {fileName ? (
        <>
          ✓ <b>{fileName}</b>
        </>
      ) : onFile ? (
        <>
          ✓ {onFile} · <b>{action}</b>
        </>
      ) : (
        <>
          {hint} · <b>{action}</b>
        </>
      )}
    </label>
  )
}

function hasFile(data: FormData, name: string): boolean {
  const v = data.get(name)
  return v instanceof File && v.size > 0
}

interface CaseFormModalProps {
  open: boolean
  /** Case being edited, or null for a new case. */
  initial: PersonCase | null
  /** Codes of the other cases, to catch duplicates before saving. */
  existingCodes: string[]
  /** Regions and settlements to choose from. */
  places: PlaceDirectory
  onCancel: () => void
  onSave: (person: CaseInput) => Promise<boolean>
  onError: (message: string) => void
}

/** Form for a new case or for editing an existing one. */
export function CaseFormModal({
  open,
  initial: v,
  existingCodes,
  places,
  onCancel,
  onSave,
  onError
}: CaseFormModalProps): React.JSX.Element {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)
  // Most cases happen in Ukraine, so a new case starts there.
  const [detPlace, setDetPlace] = useState<PlaceInput>(() =>
    v ? placeToInput(v.detPlace) : { country: 'UA', region: null, settlement: null }
  )
  const [locPlace, setLocPlace] = useState<PlaceInput>(() =>
    v ? placeToInput(v.locPlace) : { country: '', region: null, settlement: null }
  )

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>): void => {
    e.preventDefault()
    const data = new FormData(e.currentTarget)
    const str = (name: string): string => String(data.get(name) ?? '').trim()

    const missing = REQUIRED.find((r) => !str(r.name))
    if (missing) {
      setStep(missing.step)
      onError(t('form.errors.required', { field: t(`fields.${missing.field}`) }))
      return
    }
    if (existingCodes.includes(str('code'))) {
      setStep(0)
      onError(t('form.errors.duplicate', { code: str('code') }))
      return
    }

    void onSave({
      code: str('code'),
      ua: str('ua'),
      ru: str('ru'),
      lat: str('lat'),
      dob: str('dob'),
      sex: str('sex') as Sex,
      profBefore: str('profBefore'),
      date: str('date'),
      detPlace,
      placeOld: v?.placeOld ?? '',
      circ: str('circ'),
      loc: str('loc'),
      locPlace,
      locAsOf: str('locAsOf'),
      locSrc: str('locSrc'),
      court: str('court'),
      org: str('org'),
      status: str('status') as CaseStatus,
      crim: str('crim') as CriminalCase,
      cit: str('cit') || t('form.defaultCitizenship'),
      cit2: str('cit2'),
      health: str('health'),
      contact: str('contact'),
      rel: str('rel') as Relation,
      phone: str('phone'),
      freeDate: str('freeDate'),
      freeCirc: str('freeCirc'),
      // Files are not stored yet: keep the mark unless a new file is chosen.
      docKSh: hasFile(data, 'docKSh') || (v?.docKSh ?? false),
      docPD: hasFile(data, 'docPD') || (v?.docPD ?? false),
      upd: str('upd') || todayIso(),
      notes: str('notes')
    })
  }

  return (
    <div
      aria-hidden={!open}
      className={cx(
        'pointer-events-none fixed inset-0 z-12 grid place-items-center transition-all duration-200',
        open ? 'visible opacity-100' : 'invisible opacity-0'
      )}
    >
      <form
        className={cx(
          'flex max-h-[90vh] w-[min(880px,94vw)] flex-col rounded-card bg-white shadow-[0_30px_80px_rgb(0_0_0/0.3)] transition-transform duration-200',
          open ? 'pointer-events-auto scale-100' : 'scale-[0.97]'
        )}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="flex items-center border-b border-line px-[26px] py-[22px]">
          <div>
            <h2 className="text-[19px] font-extrabold">
              {v ? t('form.editTitle') : t('form.title')}
            </h2>
            <p className="text-[12.5px] text-ink-3">{t('form.subtitle')}</p>
          </div>
          <button
            type="button"
            className={cx(closeBtn, 'ml-auto bg-canvas')}
            onClick={onCancel}
            aria-label={t('common.close')}
          >
            ×
          </button>
        </div>

        <div className="flex gap-1.5 overflow-auto border-b border-line px-[26px] py-3.5">
          {STEPS.map((stepKey, i) => (
            <button
              key={stepKey}
              type="button"
              className={cx(
                'cursor-pointer rounded-control border-0 px-3.5 py-2.5 text-xs font-bold whitespace-nowrap',
                step === i ? 'bg-accent text-white' : 'bg-canvas text-ink-2'
              )}
              onClick={() => setStep(i)}
            >
              {i + 1} · {t(`form.steps.${stepKey}`)}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-auto px-[26px] py-[22px]">
          <div className={stepPanel(step, 0)}>
            <In label={`${t('fields.code')} *`}>
              <input
                className={formControl}
                name="code"
                defaultValue={v?.code}
                placeholder={t('form.placeholders.code')}
              />
            </In>
            <In label={`${t('fields.dob')} *`}>
              <input className={formControl} name="dob" defaultValue={v?.dob} type="date" />
            </In>
            <In label={`${t('fields.nameUa')} *`} full>
              <input
                className={formControl}
                name="ua"
                defaultValue={v?.ua}
                placeholder={t('form.placeholders.nameUa')}
              />
            </In>
            <In label={t('fields.nameRu')}>
              <input className={formControl} name="ru" defaultValue={v?.ru} />
            </In>
            <In label={t('fields.nameLat')}>
              <input className={formControl} name="lat" defaultValue={v?.lat} />
            </In>
            <In label={t('fields.sex')}>
              <select className={formControl} name="sex" defaultValue={v?.sex}>
                <option value="male">{t('sex.male')}</option>
                <option value="female">{t('sex.female')}</option>
              </select>
            </In>
            <In label={t('fields.professionBefore')}>
              <input className={formControl} name="profBefore" defaultValue={v?.profBefore} />
            </In>
            <In label={t('fields.citizenship')}>
              <input
                className={formControl}
                name="cit"
                defaultValue={v?.cit}
                placeholder={t('form.placeholders.citizenship')}
              />
            </In>
            <In label={t('fields.citizenship2')}>
              <input className={formControl} name="cit2" defaultValue={v?.cit2} />
            </In>
            <In label={t('fields.health')} full>
              <textarea className={textArea} name="health" defaultValue={v?.health} />
            </In>
            <In label={t('fields.photo')} full>
              <FileDrop
                name="photo"
                accept="image/jpeg,image/png"
                hint={t('form.upload.photoHint')}
                action={t('form.upload.photoAction')}
              />
            </In>
          </div>

          <div className={stepPanel(step, 1)}>
            <In label={t('fields.detentionDate')}>
              <input className={formControl} name="date" defaultValue={v?.date} type="date" />
            </In>
            <SubHeading>{t('places.detention')}</SubHeading>
            <PlacePicker
              value={detPlace}
              onChange={setDetPlace}
              places={places}
              note={
                v?.placeOld && detPlace.settlement === null
                  ? t('places.previously', { text: v.placeOld })
                  : undefined
              }
            />
            <In label={t('fields.circumstances')} full>
              <textarea className={textArea} name="circ" defaultValue={v?.circ} />
            </In>
          </div>

          <div className={stepPanel(step, 2)}>
            <In label={t('fields.location')} full>
              <input className={formControl} name="loc" defaultValue={v?.loc} />
            </In>
            <SubHeading>{t('places.location')}</SubHeading>
            <PlacePicker value={locPlace} onChange={setLocPlace} places={places} />
            <In label={t('fields.asOf')}>
              <input className={formControl} name="locAsOf" defaultValue={v?.locAsOf} type="date" />
            </In>
            <In label={t('fields.source')}>
              <input className={formControl} name="locSrc" defaultValue={v?.locSrc} />
            </In>
            <In label={t('fields.status')}>
              <select className={formControl} name="status" defaultValue={v?.status}>
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {value === 'missing' ? t('statusLong.missing') : t(`status.${value}`)}
                  </option>
                ))}
              </select>
            </In>
            <In label={t('fields.crim')}>
              <select className={formControl} name="crim" defaultValue={v?.crim}>
                <option value="yes">{t('crim.yes')}</option>
                <option value="no">{t('crim.no')}</option>
                <option value="unknown">{t('crim.unknown')}</option>
              </select>
            </In>
            <In label={t('fields.court')} full>
              <textarea className={textArea} name="court" defaultValue={v?.court} />
            </In>
            <In label={t('fields.org')} full>
              <textarea
                className={textArea}
                name="org"
                defaultValue={v?.org}
                placeholder={t('form.placeholders.org')}
              />
            </In>
          </div>

          <div className={stepPanel(step, 3)}>
            <In label={t('fields.contactFullName')} full>
              <input className={formControl} name="contact" defaultValue={v?.contact} />
            </In>
            <In label={t('fields.relation')}>
              <select className={formControl} name="rel" defaultValue={v?.rel}>
                {RELATIONS.map((r) => (
                  <option key={r} value={r}>
                    {t(`relation.${r}`)}
                  </option>
                ))}
              </select>
            </In>
            <In label={t('fields.phone')}>
              <input
                className={formControl}
                name="phone"
                defaultValue={v?.phone}
                type="tel"
                placeholder={t('form.placeholders.phone')}
              />
            </In>
          </div>

          <div className={stepPanel(step, 4)}>
            <In label={t('fields.releaseDate')}>
              <input
                className={formControl}
                name="freeDate"
                defaultValue={v?.freeDate}
                type="date"
              />
            </In>
            <In label={t('fields.updated')}>
              <input className={formControl} name="upd" type="date" defaultValue={todayIso()} />
            </In>
            <In label={t('fields.releaseCircumstances')} full>
              <textarea className={textArea} name="freeCirc" defaultValue={v?.freeCirc} />
            </In>
          </div>

          <div className={stepPanel(step, 5)}>
            <In label={t('fields.docKSh')} full>
              <FileDrop
                name="docKSh"
                onFile={v?.docKSh ? t('form.upload.onFile') : undefined}
                accept="application/pdf,image/*"
                hint={t('form.upload.docHint')}
                action={t('form.upload.action')}
              />
            </In>
            <In label={t('fields.docPD')} full>
              <FileDrop
                name="docPD"
                onFile={v?.docPD ? t('form.upload.onFile') : undefined}
                accept="application/pdf,image/*"
                hint={t('form.upload.consentHint')}
                action={t('form.upload.action')}
              />
            </In>
            <In label={t('fields.notes')} full>
              <textarea className={textArea} name="notes" defaultValue={v?.notes} />
            </In>
          </div>
        </div>

        <div className="flex items-center justify-end gap-2.5 border-t border-line px-[26px] py-4">
          <button type="button" className={btn} onClick={onCancel}>
            {t('form.cancel')}
          </button>
          {step < STEPS.length - 1 && (
            <button type="button" className={btn} onClick={() => setStep((s) => s + 1)}>
              {t('form.next')}
            </button>
          )}
          <button type="submit" className={btnPrimary}>
            {v ? t('form.saveChanges') : t('form.save')}
          </button>
        </div>
      </form>
    </div>
  )
}
