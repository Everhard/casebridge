import { useState, type ReactNode } from 'react'
import { useTranslation } from 'react-i18next'
import type { Translation } from '../i18n/locales/en'
import { ageFrom, todayIso } from '../lib/format'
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
  { name: 'ua', field: 'nameUa', step: 0 },
  { name: 'date', field: 'detentionDate', step: 1 },
  { name: 'place', field: 'place', step: 1 },
  { name: 'contact', field: 'contactFullName', step: 3 }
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

function FileDrop({
  name,
  accept,
  hint,
  action
}: {
  name: string
  accept: string
  hint: string
  action: string
}): React.JSX.Element {
  const [fileName, setFileName] = useState('')
  return (
    <label className="block cursor-pointer rounded-xl border-2 border-dashed border-[#cfd7e6] bg-[#fbfcfd] p-5 text-center text-[12.5px] text-ink-3 transition hover:border-accent [&_b]:text-accent">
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

interface NewCaseModalProps {
  open: boolean
  existingCodes: string[]
  onCancel: () => void
  onSave: (person: PersonCase) => Promise<boolean>
  onError: (message: string) => void
}

export function NewCaseModal({
  open,
  existingCodes,
  onCancel,
  onSave,
  onError
}: NewCaseModalProps): React.JSX.Element {
  const { t } = useTranslation()
  const [step, setStep] = useState(0)
  const [dob, setDob] = useState('')
  const age = ageFrom(dob)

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
      prof: str('prof'),
      profBefore: str('profBefore'),
      date: str('date'),
      place: str('place'),
      circ: str('circ'),
      loc: str('loc'),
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
      docKSh: hasFile(data, 'docKSh'),
      docPD: hasFile(data, 'docPD'),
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
          'flex max-h-[90vh] w-[min(880px,94vw)] flex-col rounded-[20px] bg-white shadow-[0_30px_80px_rgb(0_0_0/0.3)] transition-transform duration-200',
          open ? 'pointer-events-auto scale-100' : 'scale-[0.97]'
        )}
        onSubmit={handleSubmit}
        noValidate
      >
        <div className="flex items-center border-b border-line px-[26px] py-[22px]">
          <div>
            <h2 className="text-[19px] font-extrabold">{t('form.title')}</h2>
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
                'cursor-pointer rounded-full border-0 px-[13px] py-[7px] text-xs font-bold whitespace-nowrap',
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
                placeholder={t('form.placeholders.code')}
              />
            </In>
            <In label={`${t('fields.dob')} *`}>
              <input
                className={formControl}
                name="dob"
                type="date"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </In>
            <In label={`${t('fields.nameUa')} *`} full>
              <input
                className={formControl}
                name="ua"
                placeholder={t('form.placeholders.nameUa')}
              />
            </In>
            <In label={t('fields.nameRu')}>
              <input className={formControl} name="ru" />
            </In>
            <In label={t('fields.nameLat')}>
              <input className={formControl} name="lat" />
            </In>
            <In label={t('fields.sex')}>
              <select className={formControl} name="sex">
                <option value="male">{t('sex.male')}</option>
                <option value="female">{t('sex.female')}</option>
              </select>
            </In>
            <In label={t('fields.age')}>
              <input
                className={formControl}
                readOnly
                value={age ?? ''}
                placeholder={t('form.placeholders.age')}
                tabIndex={-1}
              />
            </In>
            <In label={t('fields.profession')}>
              <input className={formControl} name="prof" />
            </In>
            <In label={t('fields.professionBefore')}>
              <input className={formControl} name="profBefore" />
            </In>
            <In label={t('fields.citizenship')}>
              <input
                className={formControl}
                name="cit"
                placeholder={t('form.placeholders.citizenship')}
              />
            </In>
            <In label={t('fields.citizenship2')}>
              <input className={formControl} name="cit2" />
            </In>
            <In label={t('fields.health')} full>
              <textarea className={textArea} name="health" />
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
            <In label={`${t('fields.detentionDate')} *`}>
              <input className={formControl} name="date" type="date" />
            </In>
            <In label={`${t('fields.place')} *`}>
              <input className={formControl} name="place" />
            </In>
            <In label={t('fields.circumstances')} full>
              <textarea className={textArea} name="circ" />
            </In>
          </div>

          <div className={stepPanel(step, 2)}>
            <In label={t('fields.location')} full>
              <input className={formControl} name="loc" />
            </In>
            <In label={t('fields.asOf')}>
              <input className={formControl} name="locAsOf" type="date" />
            </In>
            <In label={t('fields.source')}>
              <input className={formControl} name="locSrc" />
            </In>
            <In label={t('fields.status')}>
              <select className={formControl} name="status">
                {STATUSES.map((value) => (
                  <option key={value} value={value}>
                    {value === 'missing' ? t('statusLong.missing') : t(`status.${value}`)}
                  </option>
                ))}
              </select>
            </In>
            <In label={t('fields.crim')}>
              <select className={formControl} name="crim">
                <option value="yes">{t('crim.yes')}</option>
                <option value="no">{t('crim.no')}</option>
                <option value="unknown">{t('crim.unknown')}</option>
              </select>
            </In>
            <In label={t('fields.court')} full>
              <textarea className={textArea} name="court" />
            </In>
            <In label={t('fields.org')} full>
              <textarea className={textArea} name="org" placeholder={t('form.placeholders.org')} />
            </In>
          </div>

          <div className={stepPanel(step, 3)}>
            <In label={`${t('fields.contactFullName')} *`} full>
              <input className={formControl} name="contact" />
            </In>
            <In label={t('fields.relation')}>
              <select className={formControl} name="rel">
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
                type="tel"
                placeholder={t('form.placeholders.phone')}
              />
            </In>
          </div>

          <div className={stepPanel(step, 4)}>
            <In label={t('fields.releaseDate')}>
              <input className={formControl} name="freeDate" type="date" />
            </In>
            <In label={t('fields.updated')}>
              <input className={formControl} name="upd" type="date" defaultValue={todayIso()} />
            </In>
            <In label={t('fields.releaseCircumstances')} full>
              <textarea className={textArea} name="freeCirc" />
            </In>
          </div>

          <div className={stepPanel(step, 5)}>
            <In label={t('fields.docKSh')} full>
              <FileDrop
                name="docKSh"
                accept="application/pdf,image/*"
                hint={t('form.upload.docHint')}
                action={t('form.upload.action')}
              />
            </In>
            <In label={t('fields.docPD')} full>
              <FileDrop
                name="docPD"
                accept="application/pdf,image/*"
                hint={t('form.upload.consentHint')}
                action={t('form.upload.action')}
              />
            </In>
            <In label={t('fields.notes')} full>
              <textarea className={textArea} name="notes" />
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
            {t('form.save')}
          </button>
        </div>
      </form>
    </div>
  )
}
