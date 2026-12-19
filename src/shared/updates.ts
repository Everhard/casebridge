/** Auto-update status, sent from the main process to the renderer. */
export type UpdateStatus =
  /** Development build or unpackaged app: updates are not checked. */
  | { kind: 'unsupported' }
  | { kind: 'idle' }
  | { kind: 'checking' }
  | { kind: 'upToDate' }
  | { kind: 'downloading'; version: string; percent: number }
  /** The update is downloaded and installs on restart. */
  | { kind: 'ready'; version: string }
  | { kind: 'error' }

export interface UpdateState {
  /** Version of the running app. */
  currentVersion: string
  status: UpdateStatus
}
