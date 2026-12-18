import { currentLanguage, LOCALE } from '../i18n'
import type { CaseStatus } from '../types'

/** Badge colours per status; labels come from the `status.*` translations. */
export const STATUS_CLASS: Record<CaseStatus, string> = {
  held: 'bg-danger-soft text-danger',
  missing: 'bg-gold-soft text-gold-ink',
  check: 'bg-iris-soft text-iris',
  free: 'bg-success-soft text-success'
}

// Повні рядки класів, щоб Tailwind їх знайшов під час збірки.
const GRADIENTS = [
  'bg-linear-135 from-[#2f6bff] to-[#6d8dff]',
  'bg-linear-135 from-[#7c5cff] to-[#b39cff]',
  'bg-linear-135 from-[#e5484d] to-[#ff8a7a]',
  'bg-linear-135 from-[#1f9d6b] to-[#5fd3a3]',
  'bg-linear-135 from-[#f5a524] to-[#ffcf5c]',
  'bg-linear-135 from-[#0ea5e9] to-[#67d4ff]',
  'bg-linear-135 from-[#db2777] to-[#f472b6]',
  'bg-linear-135 from-[#475569] to-[#94a3b8]'
]

const DAY_MS = 86_400_000

/** ISO date (YYYY-MM-DD) → numeric date in the interface language (10.03.2022 / 10/03/2022). */
export function formatDate(iso: string): string {
  if (!iso) return '—'
  const date = new Date(`${iso}T00:00:00`)
  if (Number.isNaN(date.getTime())) return iso
  return date.toLocaleDateString(LOCALE[currentLanguage()], {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  })
}

export function ageFrom(dob: string, now = new Date()): number | null {
  if (!dob) return null
  const birth = new Date(dob)
  if (Number.isNaN(birth.getTime())) return null
  let age = now.getFullYear() - birth.getFullYear()
  const birthdayThisYear = new Date(now.getFullYear(), birth.getMonth(), birth.getDate())
  if (now < birthdayThisYear) age--
  return age
}

export function initials(fullName: string): string {
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
}

/** Класи градієнта аватара, стабільні для коду справи. */
export function avatarGradient(code: string): string {
  let hash = 0
  for (const ch of code) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0
  return GRADIENTS[hash % GRADIENTS.length]
}

export function daysSince(iso: string, now = new Date()): number {
  return Math.floor((now.getTime() - new Date(iso).getTime()) / DAY_MS)
}

/** Клас індикатора свіжості даних: зелений < 30 днів, жовтий < 120, інакше червоний. */
export function freshnessClass(iso: string): string {
  const d = daysSince(iso)
  if (d < 30) return 'bg-success'
  if (d < 120) return 'bg-gold'
  return 'bg-danger'
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
