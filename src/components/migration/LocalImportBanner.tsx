import { CheckCircle2, Database, Loader2, RefreshCw, Trash2, X } from 'lucide-react'
import type { LocalDataSummary } from '../../utils/localMigration'

interface LocalImportBannerProps {
  summary: LocalDataSummary
  isImporting: boolean
  importError: string | null
  importSuccessCount: number | null
  onImport: () => void
  onDismiss: () => void
  onClearLocalBackup: () => void
}

export function LocalImportBanner({
  summary,
  isImporting,
  importError,
  importSuccessCount,
  onImport,
  onDismiss,
  onClearLocalBackup,
}: LocalImportBannerProps) {
  if (importSuccessCount !== null) {
    return (
      <div
        role="status"
        className="mb-6 flex flex-col justify-between gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/[0.08] p-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2
            className="mt-0.5 h-4 w-4 shrink-0 text-emerald-300"
            aria-hidden="true"
          />
          <div>
            <p className="text-sm font-medium text-emerald-100">
              Local data imported to your account ({importSuccessCount}{' '}
              {importSuccessCount === 1 ? 'record' : 'records'} synced)
            </p>
            <p className="mt-0.5 text-xs text-emerald-200/75">
              Your original browser storage backup is still intact. You can
              remove it now or keep it.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onClearLocalBackup}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-emerald-300/25 bg-emerald-500/15 px-3 py-1.5 text-xs font-medium text-emerald-100 transition-colors hover:bg-emerald-500/25 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
            Clear local backup
          </button>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Dismiss import notice"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-emerald-200/70 transition-colors hover:bg-white/[0.06] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-emerald-300"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    )
  }

  const parts: string[] = []
  if (summary.habitsCount > 0) parts.push(`${summary.habitsCount} habits`)
  if (summary.completionsCount > 0) {
    parts.push(`${summary.completionsCount} completions`)
  }
  if (summary.subjectsCount > 0) parts.push(`${summary.subjectsCount} subjects`)
  if (summary.studySessionsCount > 0) {
    parts.push(`${summary.studySessionsCount} study sessions`)
  }
  if (summary.weightsCount > 0) parts.push(`${summary.weightsCount} weight entries`)
  if (summary.workoutsCount > 0) parts.push(`${summary.workoutsCount} workouts`)
  if (summary.footballCount > 0) parts.push(`${summary.footballCount} football`)
  if (summary.journalCount > 0) parts.push(`${summary.journalCount} journal entries`)

  return (
    <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-indigo-400/25 bg-[#131624] p-4 sm:flex-row sm:items-center">
      <div className="flex items-start gap-3">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-indigo-400/25 bg-indigo-500/15 text-indigo-300">
          <Database className="h-4 w-4" aria-hidden="true" />
        </div>
        <div>
          <p className="text-sm font-semibold text-zinc-100">
            Existing local data found in this browser
          </p>
          <p className="mt-0.5 text-xs text-zinc-400">
            Found {parts.join(', ')}. Import them into your PostgreSQL account
            without losing anything.
          </p>
          {importError && (
            <p role="alert" className="mt-1.5 text-xs text-rose-400">
              {importError} (Already-synced items were checkpointed and will not
              be duplicated on retry.)
            </p>
          )}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2 self-end sm:self-auto">
        <button
          type="button"
          onClick={onDismiss}
          disabled={isImporting}
          className="min-h-[38px] rounded-xl border border-white/[0.08] bg-[#171A26] px-3 py-1.5 text-xs font-medium text-zinc-300 transition-colors hover:text-white disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-400"
        >
          Later
        </button>
        <button
          type="button"
          onClick={onImport}
          disabled={isImporting}
          className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-indigo-500 px-3.5 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-400 disabled:cursor-not-allowed disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-indigo-300"
        >
          {isImporting ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              Importing...
            </>
          ) : importError ? (
            <>
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              Retry Import
            </>
          ) : (
            'Import Local Data'
          )}
        </button>
      </div>
    </div>
  )
}
