import { useState } from 'react'
import { btn, btnDanger, cx } from '../lib/ui'

interface ConfirmDialogProps {
  open: boolean
  title: string
  text: string
  confirmLabel: string
  cancelLabel: string
  onConfirm: () => Promise<void>
  onCancel: () => void
}

/** Asks before a destructive action; the confirm button is red. */
export function ConfirmDialog({
  open,
  title,
  text,
  confirmLabel,
  cancelLabel,
  onConfirm,
  onCancel
}: ConfirmDialogProps): React.JSX.Element {
  const [busy, setBusy] = useState(false)

  const confirm = async (): Promise<void> => {
    setBusy(true)
    try {
      await onConfirm()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div
      aria-hidden={!open}
      className={cx(
        'pointer-events-none fixed inset-0 z-12 grid place-items-center bg-side/30 transition-all duration-200',
        open ? 'visible opacity-100' : 'invisible opacity-0'
      )}
    >
      <div
        role="alertdialog"
        aria-modal="true"
        className={cx(
          'w-[min(440px,94vw)] rounded-card bg-white p-6 shadow-[0_30px_80px_rgb(0_0_0/0.3)] transition-transform duration-200',
          open ? 'pointer-events-auto scale-100' : 'scale-[0.97]'
        )}
      >
        <h2 className="text-[17px] font-extrabold">{title}</h2>
        <p className="mt-2 text-[13.5px] leading-snug text-ink-2">{text}</p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button type="button" className={btn} onClick={onCancel} disabled={busy}>
            {cancelLabel}
          </button>
          <button
            type="button"
            className={btnDanger}
            onClick={() => void confirm()}
            disabled={busy}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}
