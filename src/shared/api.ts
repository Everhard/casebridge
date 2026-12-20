import type {
  CaseInput,
  CreateCaseResult,
  DeleteCaseResult,
  PersonCase,
  UpdateCaseResult
} from './cases'
import type { PlaceDirectory } from './places'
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
    create(person: CaseInput): Promise<CreateCaseResult>
    /** Saves changes to the case currently stored under `code`. */
    update(code: string, person: CaseInput): Promise<UpdateCaseResult>
    /** Permanently deletes the case with this code. */
    delete(code: string): Promise<DeleteCaseResult>
  }
  places: {
    /** All regions and settlements in the directory. */
    list(): Promise<PlaceDirectory>
  }
  app: {
    /** Folder with the database and its backups. */
    getDataFolder(): Promise<string>
    /** Opens that folder in the system file manager; false if it could not be opened. */
    openDataFolder(): Promise<boolean>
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
