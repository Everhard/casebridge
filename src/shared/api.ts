import type { CreateCaseResult, PersonCase } from './cases'
import type { Language } from './language'

/** API exposed by the preload script as `window.api`. */
export interface Api {
  settings: {
    /** Saved interface language, or null on first launch. */
    getLanguage(): Promise<Language | null>
    setLanguage(language: Language): Promise<void>
  }
  cases: {
    list(): Promise<PersonCase[]>
    create(person: PersonCase): Promise<CreateCaseResult>
  }
}
