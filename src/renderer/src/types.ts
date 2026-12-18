export type CaseStatus = 'held' | 'missing' | 'check' | 'free'

export type Sex = 'male' | 'female'

export type CriminalCase = 'yes' | 'no' | 'unknown'

export const RELATIONS = [
  'mother',
  'father',
  'wife',
  'husband',
  'son',
  'daughter',
  'sibling',
  'other'
] as const

export type Relation = (typeof RELATIONS)[number]

export interface PersonCase {
  code: string
  /** ПІБ українською */
  ua: string
  /** ПІБ російською */
  ru: string
  /** ПІ латинською транслітерацією */
  lat: string
  dob: string
  sex: Sex
  prof: string
  profBefore: string
  /** Дата затримання / зникнення */
  date: string
  /** Населений пункт */
  place: string
  /** Обставини затримання / зникнення */
  circ: string
  /** Ймовірне місце утримання */
  loc: string
  locAsOf: string
  locSrc: string
  court: string
  org: string
  status: CaseStatus
  crim: CriminalCase
  cit: string
  health: string
  contact: string
  rel: Relation
  phone: string
  freeDate: string
  freeCirc: string
  /** Документ про полон (витяг з КШ) */
  docKSh: boolean
  /** Згода на обробку персональних даних */
  docPD: boolean
  /** Дата актуалізації даних */
  upd: string
  notes: string
}

export type StatusFilter = CaseStatus | 'all'

export type ViewMode = 'table' | 'grid'

export type SortKey = 'ua' | 'code' | 'date' | 'place' | 'status' | 'upd'
