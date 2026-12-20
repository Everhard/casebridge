export const CASE_STATUSES = ['held', 'missing', 'check', 'free'] as const
export type CaseStatus = (typeof CASE_STATUSES)[number]

export const SEXES = ['male', 'female'] as const
export type Sex = (typeof SEXES)[number]

export const CRIMINAL_CASE_VALUES = ['yes', 'no', 'unknown'] as const
export type CriminalCase = (typeof CRIMINAL_CASE_VALUES)[number]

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

/** A case of a detained or missing person. Dates are ISO strings (YYYY-MM-DD). */
export interface PersonCase {
  code: string
  /** Full name in Ukrainian */
  ua: string
  /** Full name in Russian */
  ru: string
  /** Name in Latin transliteration */
  lat: string
  dob: string
  sex: Sex
  profBefore: string
  /** Date of detention / disappearance; empty when unknown */
  date: string
  /** Settlement; empty when unknown */
  place: string
  /** Circumstances of detention / disappearance */
  circ: string
  /** Probable place of detention */
  loc: string
  locAsOf: string
  locSrc: string
  court: string
  org: string
  status: CaseStatus
  crim: CriminalCase
  cit: string
  /** Second citizenship */
  cit2: string
  health: string
  /** Contact person's full name; may be empty */
  contact: string
  rel: Relation
  phone: string
  freeDate: string
  freeCirc: string
  /** Captivity document (Coordination HQ extract) is on file */
  docKSh: boolean
  /** Consent to personal data processing is on file */
  docPD: boolean
  /** Date the data was last updated */
  upd: string
  notes: string
}

/** Fields that must not be empty. */
export const REQUIRED_CASE_FIELDS = ['code', 'ua', 'dob'] as const

export type CreateCaseResult =
  | { ok: true; case: PersonCase }
  | { ok: false; error: 'duplicate' }
  | { ok: false; error: 'invalid'; field: string }

/** `notFound`: no case has the original code (e.g. it was changed elsewhere). */
export type UpdateCaseResult = CreateCaseResult | { ok: false; error: 'notFound' }

export type DeleteCaseResult = { ok: true } | { ok: false; error: 'notFound' }
