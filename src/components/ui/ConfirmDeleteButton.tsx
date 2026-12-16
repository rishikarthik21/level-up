import { Trash2 } from 'lucide-react'

interface ConfirmDeleteButtonProps {
  itemLabel: string
  isConfirming: boolean
  onStartConfirm: () => void
  onConfirmDelete: () => void
  onCancelConfirm: () => void
}

export function ConfirmDeleteButton({
  itemLabel,
  isConfirming,
  onStartConfirm,
  onConfirmDelete,
  onCancelConfirm,
}: ConfirmDeleteButtonProps) {
  if (isConfirming) {
    return (
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={onConfirmDelete}
          className="min-h-[34px] rounded-lg border border-rose-500/30 bg-rose-500/15 px-2.5 text-[11px] font-medium text-rose-300 transition-colors hover:bg-rose-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
        >
          Delete
        </button>
        <button
          type="button"
          onClick={onCancelConfirm}
          className="min-h-[34px] rounded-lg border border-white/[0.08] bg-[#171A26] px-2.5 text-[11px] font-medium text-zinc-300 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          Cancel
        </button>
      </div>
    )
  }

  return (
    <button
      type="button"
      onClick={onStartConfirm}
      aria-label={`Delete ${itemLabel}`}
      className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-400 transition-colors hover:bg-rose-500/10 hover:text-rose-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
    >
      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
    </button>
  )
}
