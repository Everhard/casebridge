import { useCallback, useEffect, useRef, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { CaseDrawer } from './components/CaseDrawer'
import { CaseFormModal } from './components/CaseFormModal'
import { ConfirmDialog } from './components/ConfirmDialog'
import { CaseRegistry } from './components/CaseRegistry'
import { IconDownload, IconPlus } from './components/Icons'
import { OverviewPage } from './components/OverviewPage'
import { SettingsPage } from './components/SettingsPage'
import { Sidebar } from './components/Sidebar'
import { StatsCards } from './components/StatsCards'
import { btn, btnPrimary, cx } from './lib/ui'
import type { CaseInput } from '../../shared/cases'
import type { PlaceDirectory } from '../../shared/places'
import type { Page, PersonCase } from './types'

type Overlay = 'none' | 'drawer' | 'form' | 'confirmDelete'

function App(): React.JSX.Element {
  const { t } = useTranslation()
  const [page, setPage] = useState<Page>('overview')
  const [cases, setCases] = useState<PersonCase[]>([])
  const [places, setPlaces] = useState<PlaceDirectory>({ regions: [], settlements: [] })
  const [overlay, setOverlay] = useState<Overlay>('none')
  const [openCode, setOpenCode] = useState<string | null>(null)
  // Case open in the form, or null when the form creates a new case.
  const [editing, setEditing] = useState<PersonCase | null>(null)
  // Новий ключ скидає стан форми після збереження.
  const [formKey, setFormKey] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const toastTimer = useRef<number | undefined>(undefined)

  const showToast = useCallback((message: string) => {
    setToast(message)
    window.clearTimeout(toastTimer.current)
    toastTimer.current = window.setTimeout(() => setToast(null), 2200)
  }, [])

  // Closing the delete confirmation returns to the case card; anything else closes all.
  const close = useCallback(
    () => setOverlay((current) => (current === 'confirmDelete' ? 'drawer' : 'none')),
    []
  )

  useEffect(() => {
    let cancelled = false
    window.api.cases.list().then((list) => {
      if (!cancelled) setCases(list)
    })
    window.api.places.list().then((directory) => {
      if (!cancelled) setPlaces(directory)
    })
    return () => {
      cancelled = true
    }
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent): void => {
      if (e.key === 'Escape') close()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [close])

  const openCase = (code: string): void => {
    setOpenCode(code)
    setOverlay('drawer')
  }

  const person = cases.find((p) => p.code === openCode) ?? null

  const openForm = (): void => {
    // A new case keeps its unsaved draft between openings; after an edit, start clean.
    if (editing) {
      setEditing(null)
      setFormKey((k) => k + 1)
    }
    setOverlay('form')
  }

  const editCase = (): void => {
    if (!person) return
    setEditing(person)
    setFormKey((k) => k + 1)
    setOverlay('form')
  }

  const deleteCase = async (): Promise<void> => {
    if (!person) return
    const result = await window.api.cases.delete(person.code)
    if (!result.ok) {
      showToast(t('form.notFound'))
      return
    }
    setCases((prev) => prev.filter((p) => p.code !== person.code))
    setOpenCode(null)
    setOverlay('none')
    showToast(t('drawer.deleted'))
  }

  // Cancelling an edit returns to the case card.
  const cancelForm = (): void => setOverlay(editing ? 'drawer' : 'none')

  /** Saves changes to the case being edited and returns to its card. */
  const saveChanges = async (original: PersonCase, changed: CaseInput): Promise<boolean> => {
    const result = await window.api.cases.update(original.code, changed)
    if (!result.ok) {
      showToast(
        result.error === 'duplicate'
          ? t('form.errors.duplicate', { code: changed.code })
          : result.error === 'notFound'
            ? t('form.notFound')
            : t('form.errors.saveFailed')
      )
      return false
    }
    setCases((prev) => prev.map((p) => (p.code === original.code ? result.case : p)))
    // The save may have added new regions or settlements.
    setPlaces(await window.api.places.list())
    setOpenCode(result.case.code)
    setEditing(null)
    setOverlay('drawer')
    showToast(t('form.updated'))
    return true
  }

  /** Saves to the database; resolves to true when the form can be closed. */
  const saveCase = async (person: CaseInput): Promise<boolean> => {
    if (editing) return saveChanges(editing, person)
    const result = await window.api.cases.create(person)
    if (!result.ok) {
      showToast(
        result.error === 'duplicate'
          ? t('form.errors.duplicate', { code: person.code })
          : t('form.errors.saveFailed')
      )
      return false
    }
    setCases((prev) => [result.case, ...prev])
    setPlaces(await window.api.places.list())
    setFormKey((k) => k + 1)
    setOverlay('none')
    showToast(t('form.saved'))
    return true
  }

  return (
    <>
      <Sidebar
        caseCount={cases.length}
        extractCount={cases.filter((p) => p.docKSh).length}
        onNewCase={openForm}
        page={page}
        onNavigate={setPage}
      />

      <main className="min-w-0 flex-1 px-[34px] pt-[26px] pb-10 max-md:p-[18px]">
        {page === 'overview' ? (
          <OverviewPage
            cases={cases}
            onOpen={openCase}
            onNewCase={openForm}
            onOpenRegistry={() => setPage('registry')}
          />
        ) : page === 'settings' ? (
          <SettingsPage onToast={showToast} />
        ) : (
          <>
            <div className="mb-6 flex items-center gap-4">
              <div>
                <h1 className="text-2xl font-extrabold tracking-[-0.5px]">{t('page.title')}</h1>
                <p className="mt-0.5 text-[13px] text-ink-3">{t('page.subtitle')}</p>
              </div>
              <div className="ml-auto flex gap-2.5">
                <button
                  type="button"
                  className={btn}
                  onClick={() => showToast(t('page.exportTodo'))}
                >
                  <IconDownload />
                  {t('page.export')}
                </button>
                <button type="button" className={btnPrimary} onClick={openForm}>
                  <IconPlus strokeWidth={2.5} />
                  {t('page.newCase')}
                </button>
              </div>
            </div>

            <StatsCards cases={cases} />
            <CaseRegistry cases={cases} onOpen={openCase} />
          </>
        )}
      </main>

      <div
        className={cx(
          'fixed inset-0 z-10 bg-side/45 backdrop-blur-[3px] transition-opacity duration-250',
          overlay !== 'none' ? 'opacity-100' : 'pointer-events-none opacity-0'
        )}
        onClick={close}
      />
      <CaseDrawer
        person={person}
        open={overlay === 'drawer' || overlay === 'confirmDelete'}
        onClose={() => setOverlay('none')}
        onEdit={editCase}
        onDelete={() => setOverlay('confirmDelete')}
      />
      <CaseFormModal
        key={formKey}
        open={overlay === 'form'}
        initial={editing}
        existingCodes={cases.map((p) => p.code).filter((code) => code !== editing?.code)}
        places={places}
        onCancel={cancelForm}
        onSave={saveCase}
        onError={showToast}
      />
      <ConfirmDialog
        open={overlay === 'confirmDelete'}
        title={t('drawer.deleteTitle')}
        text={t('drawer.deleteText', { name: person?.ua ?? '', code: person?.code ?? '' })}
        confirmLabel={t('drawer.deleteConfirm')}
        cancelLabel={t('form.cancel')}
        onConfirm={deleteCase}
        onCancel={close}
      />

      <div
        role="status"
        className={cx(
          'fixed bottom-6 left-1/2 z-20 flex -translate-x-1/2 items-center gap-2.5 rounded-card bg-ink px-[18px] py-3 font-semibold text-white transition duration-300',
          toast ? 'translate-y-0 opacity-100' : 'translate-y-20 opacity-0'
        )}
      >
        {toast}
      </div>
    </>
  )
}

export default App
