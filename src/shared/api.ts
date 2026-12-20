import type { CreateCaseResult, PersonCase } from './cases'
import type { Language } from './language'
import type { UpdateState } from './updates'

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
  app: {
    /** Restarts the app, e.g. to apply the language to built-in date fields. */
    relaunch(): Promise<void>
  }
  updates: {
    getState(): Promise<UpdateState>
    /** Checks for a new version now; progress arrives through `onState`. */
    check(): Promise<void>
    /** Restarts the app into a downloaded update. */
    install(): Promise<void>
    /** Subscribes to state changes; returns the unsubscribe function. */
    onState(listener: (state: UpdateState) => void): () => void
  }
}
